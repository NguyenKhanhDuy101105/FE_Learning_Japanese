"use client";

import { useState, useEffect, useRef } from "react";
import { Shuffle, Eye, EyeOff, Check, RotateCcw } from "lucide-react";
import { VocabItem } from "@/types/vocab.types";
import { useJapaneseAudio } from "@/hooks/useJapaneseAudio";

interface MatchingTabProps {
  items: VocabItem[];
  showKanji: boolean;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function createBoardLists(items: VocabItem[]): {
  left: VocabItem[];
  right: VocabItem[];
} {
  if (!items || items.length === 0) return { left: [], right: [] };
  const picked = shuffleArray(items).slice(0, 8);
  return {
    left: shuffleArray(picked),
    right: shuffleArray(picked),
  };
}

export function MatchingTab({ items, showKanji }: MatchingTabProps) {
  const { play } = useJapaneseAudio();

  const [board, setBoard] = useState<{
    left: VocabItem[];
    right: VocabItem[];
  }>(() => createBoardLists(items));

  const [matchedIds, setMatchedIds] = useState<number[]>([]);
  const [justMatchedId, setJustMatchedId] = useState<number | null>(null);
  const [hoveredMatchedId, setHoveredMatchedId] = useState<number | null>(null);

  const [selectedJp, setSelectedJp] = useState<number | null>(null);
  const [selectedVi, setSelectedVi] = useState<number | null>(null);
  const [wrongPair, setWrongPair] = useState<{ jp: number; vi: number } | null>(
    null,
  );

  const [mistakes, setMistakes] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [showInlineHiragana, setShowInlineHiragana] = useState(false);

  const resultRef = useRef<HTMLDivElement | null>(null);

  const leftList = board.left;
  const rightList = board.right;
  const totalPairs = leftList.length;
  const isCompleted = totalPairs > 0 && matchedIds.length === totalPairs;
  const progressPercent =
    totalPairs > 0 ? Math.round((matchedIds.length / totalPairs) * 100) : 0;

  useEffect(() => {
    if (totalPairs === 0 || isCompleted) return;

    const timer = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [totalPairs, isCompleted]);

  const speakMatched = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    void play(clean, {
      rate: 1,
      allowFallbackSpeech: true,
    });
  };

  const evaluatePair = (jpId: number | null, viId: number | null) => {
    if (jpId === null || viId === null) return;

    if (jpId === viId) {
      const matchedItem = leftList.find((x) => x.id === jpId);
      if (matchedItem) speakMatched(matchedItem.hiragana);

      const nextMatched = [...matchedIds, jpId];
      setMatchedIds(nextMatched);

      if (nextMatched.length === leftList.length) {
        setTimeout(() => {
          resultRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
          });
        }, 150);
      }

      setJustMatchedId(jpId);
      setSelectedJp(null);
      setSelectedVi(null);
      setTimeout(() => setJustMatchedId(null), 550);
    } else {
      setMistakes((m) => m + 1);
      setWrongPair({ jp: jpId, vi: viId });
      setTimeout(() => {
        setWrongPair(null);
        setSelectedJp(null);
        setSelectedVi(null);
      }, 450);
    }
  };

  const handleNewRandomGame = () => {
    setBoard(createBoardLists(items));
    setMatchedIds([]);
    setJustMatchedId(null);
    setHoveredMatchedId(null);
    setSelectedJp(null);
    setSelectedVi(null);
    setWrongPair(null);
    setMistakes(0);
    setElapsedSec(0);
  };

  return (
    <div className="rounded-3xl bg-[#FFF1D6]/55 border border-[#E8C98E] p-3.5 sm:p-5 shadow-2xs">
      <div className="max-w-3xl mx-auto space-y-3">
        <style>{`
          @keyframes cardShake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-5px); }
            75% { transform: translateX(5px); }
          }
          .animate-card-shake {
            animation: cardShake 0.28s ease-in-out 2;
          }
        `}</style>

        <div className="flex flex-wrap items-center justify-between gap-3 bg-white/90 rounded-2xl border border-[#E8C98E] px-3.5 py-2.5 shadow-2xs">
          <div className="flex items-center gap-3 flex-1 min-w-44">
            <span className="text-xs sm:text-sm font-extrabold text-[#1F5A41] whitespace-nowrap">
              Đã ghép: {matchedIds.length} / {totalPairs} cặp
            </span>

            <div className="hidden sm:block flex-1 h-1.5 bg-[#E6F4EC] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#2E7D5B] rounded-full transition-all duration-300 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowInlineHiragana((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                showInlineHiragana
                  ? "bg-[#A9540B] border-[#A9540B] text-white shadow-2xs"
                  : "bg-white border-[#E6DFD0] text-[#1F2233] hover:border-[#A9540B]"
              }`}
            >
              {showInlineHiragana ? (
                <Eye className="w-3.5 h-3.5" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" />
              )}
              <span>Hiện Hiragana</span>
            </button>

            <button
              type="button"
              onClick={handleNewRandomGame}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#3C4BB4] hover:bg-[#232C73] text-xs font-bold text-white transition cursor-pointer shadow-2xs"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Làm mới</span>
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {leftList.map((jpItem, rowIdx) => {
            const viItem = rightList[rowIdx];
            if (!viItem) return null;

            const jpPairIndex = matchedIds.indexOf(jpItem.id);
            const jpDone = jpPairIndex !== -1;
            const jpSelected = selectedJp === jpItem.id;
            const jpWrong = wrongPair?.jp === jpItem.id;
            const jpPop = justMatchedId === jpItem.id;
            const jpHoverPair = hoveredMatchedId === jpItem.id;

            const viPairIndex = matchedIds.indexOf(viItem.id);
            const viDone = viPairIndex !== -1;
            const viSelected = selectedVi === viItem.id;
            const viWrong = wrongPair?.vi === viItem.id;
            const viPop = justMatchedId === viItem.id;
            const viHoverPair = hoveredMatchedId === viItem.id;

            const mainText =
              showKanji && jpItem.kanji ? jpItem.kanji : jpItem.hiragana;
            const hasSeparateHiragana =
              showKanji && jpItem.kanji && jpItem.kanji !== jpItem.hiragana;

            return (
              <div
                key={`row-${rowIdx}`}
                className="grid grid-cols-2 gap-3 sm:gap-4 items-stretch"
              >
                <button
                  type="button"
                  disabled={Boolean(wrongPair)}
                  onMouseEnter={() => jpDone && setHoveredMatchedId(jpItem.id)}
                  onMouseLeave={() => setHoveredMatchedId(null)}
                  onClick={() => {
                    if (jpDone) {
                      speakMatched(jpItem.hiragana);
                      return;
                    }
                    setSelectedJp(jpItem.id);
                    evaluatePair(jpItem.id, selectedVi);
                  }}
                  className={`relative min-h-12 h-full w-full px-3.5 py-2 rounded-2xl border transition-all duration-300 flex items-center justify-center gap-2 text-center cursor-pointer ${
                    jpDone
                      ? jpPop
                        ? "bg-[#E6F4EC] border-[#2E7D5B] text-[#1F5A41] scale-[1.02] shadow-md ring-2 ring-[#B8DFCA]"
                        : jpHoverPair
                          ? "bg-[#E6F4EC]/85 border-[#2E7D5B] text-[#1F5A41]"
                          : "bg-white/60 border-[#E8C98E]/70 text-[#506078]/60"
                      : jpWrong
                        ? "bg-[#FDEBE7] border-[#C93A25] text-[#8F2615] animate-card-shake"
                        : jpSelected
                          ? "bg-white border-2 border-[#A9540B] ring-2 ring-[#A9540B]/20 text-[#6E3606] -translate-y-0.5 shadow-sm"
                          : "bg-white border-[#E8C98E] hover:border-[#A9540B] hover:-translate-y-0.5 hover:shadow-xs text-[#1F2233]"
                  }`}
                >
                  {jpDone && (
                    <span
                      className={`absolute left-2.5 w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center transition-colors ${
                        jpPop || jpHoverPair
                          ? "bg-[#2E7D5B] text-white"
                          : "bg-[#E6F4EC] text-[#2E7D5B]"
                      }`}
                    >
                      {jpPairIndex + 1}
                    </span>
                  )}

                  <span className="text-sm sm:text-base font-extrabold">
                    {mainText}
                  </span>

                  {showInlineHiragana && hasSeparateHiragana && (
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition-colors ${
                        jpDone && !jpPop && !jpHoverPair
                          ? "bg-[#FAF6EE] text-[#506078]/60"
                          : "bg-[#FFF1D6] text-[#A9540B]"
                      }`}
                    >
                      {jpItem.hiragana}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  disabled={Boolean(wrongPair)}
                  onMouseEnter={() => viDone && setHoveredMatchedId(viItem.id)}
                  onMouseLeave={() => setHoveredMatchedId(null)}
                  onClick={() => {
                    if (viDone) {
                      speakMatched(viItem.hiragana);
                      return;
                    }
                    setSelectedVi(viItem.id);
                    evaluatePair(selectedJp, viItem.id);
                  }}
                  className={`relative min-h-12 h-full w-full px-3.5 py-2 rounded-2xl border transition-all duration-300 flex items-center justify-center gap-2 text-center cursor-pointer ${
                    viDone
                      ? viPop
                        ? "bg-[#E6F4EC] border-[#2E7D5B] text-[#1F5A41] scale-[1.02] shadow-md ring-2 ring-[#B8DFCA]"
                        : viHoverPair
                          ? "bg-[#E6F4EC]/85 border-[#2E7D5B] text-[#1F5A41]"
                          : "bg-white/60 border-[#E8C98E]/70 text-[#506078]/60"
                      : viWrong
                        ? "bg-[#FDEBE7] border-[#C93A25] text-[#8F2615] animate-card-shake"
                        : viSelected
                          ? "bg-white border-2 border-[#A9540B] ring-2 ring-[#A9540B]/20 text-[#6E3606] -translate-y-0.5 shadow-sm"
                          : "bg-white border-[#E8C98E] hover:border-[#A9540B] hover:-translate-y-0.5 hover:shadow-xs text-[#1F2233]"
                  }`}
                >
                  <span className="text-xs sm:text-[13px] font-bold leading-snug px-4">
                    {viItem.meaning}
                  </span>

                  {viDone && (
                    <span
                      className={`absolute right-2.5 w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center transition-colors ${
                        viPop || viHoverPair
                          ? "bg-[#2E7D5B] text-white"
                          : "bg-[#E6F4EC] text-[#2E7D5B]"
                      }`}
                    >
                      {viPairIndex + 1}
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {isCompleted ? (
          <div
            ref={resultRef}
            className="rounded-2xl bg-white border border-[#E8C98E] px-4 py-3.5 shadow-2xs flex flex-wrap items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl border-2 border-[#C93A25] text-[#C93A25] bg-[#FDEBE7]/60 flex flex-col items-center justify-center shrink-0 -rotate-3 select-none">
                <span className="text-xs font-black leading-none tracking-tighter">
                  完了
                </span>
                <span className="text-[9px] font-bold mt-0.5 uppercase">
                  PASS
                </span>
              </div>

              <div>
                <div className="text-sm sm:text-base font-extrabold text-[#1F2233] flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-[#2E7D5B]" />
                  <span>
                    Hoàn thành {totalPairs}/{totalPairs} cặp từ
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs font-medium text-[#506078] mt-0.5">
                  <span>
                    Thời gian:{" "}
                    <strong className="text-[#1F2233]">{elapsedSec}s</strong>
                  </span>
                  <span>•</span>
                  <span>
                    Nhầm:{" "}
                    <strong
                      className={
                        mistakes === 0 ? "text-[#2E7D5B]" : "text-[#C93A25]"
                      }
                    >
                      {mistakes} lần
                    </strong>
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNewRandomGame}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#3C4BB4] hover:bg-[#232C73] text-white text-xs sm:text-sm font-bold shadow-2xs transition cursor-pointer ml-auto sm:ml-0"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Ôn tập tiếp</span>
            </button>
          </div>
        ) : (
          <div className="text-center pt-0.5">
            <span className="inline-block px-3.5 py-1 rounded-full bg-white/90 border border-[#E8C98E] text-xs font-semibold text-[#6E3606] shadow-2xs">
              Chọn một từ tiếng Nhật bên trái, sau đó chọn nghĩa tương ứng bên
              phải
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
