"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Volume2,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Keyboard,
  AlertTriangle,
} from "lucide-react";
import { VocabItem } from "@/types/vocab.types";
import { speakJapaneseText } from "@/utils/speech";

interface QuizTabProps {
  items: VocabItem[];
  showKanji: boolean;
  onSpeak?: (item: VocabItem) => void;
}

interface QuizQuestion {
  item: VocabItem;
  options: VocabItem[];
}

type SessionMode = "all" | "wrong_only";

const OPTION_LETTERS = ["A", "B", "C", "D"];
const OPTION_BADGE_COLORS = [
  "bg-[#3C4BB4] text-white",
  "bg-[#CC3A6F] text-white",
  "bg-[#1F6FB5] text-white",
  "bg-[#A9540B] text-white",
];
const AUTO_NEXT_SECONDS = 5;

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getItemKey(item: VocabItem): string {
  return String(item.id ?? `${item.hiragana}-${item.meaning}`);
}

function buildQuizQuestions(
  targetItems: VocabItem[],
  distractorPool: VocabItem[] = targetItems,
): QuizQuestion[] {
  if (!targetItems || targetItems.length === 0) return [];
  const pool = distractorPool.length > 0 ? distractorPool : targetItems;
  const shuffledTargets = shuffleArray(targetItems);

  return shuffledTargets.map((target) => {
    const targetKey = getItemKey(target);
    const distractors = shuffleArray(
      pool.filter((candidate) => getItemKey(candidate) !== targetKey),
    ).slice(0, 3);
    return {
      item: target,
      options: shuffleArray([target, ...distractors]),
    };
  });
}

export function QuizTab({ items, showKanji, onSpeak }: QuizTabProps) {
  const [sessionMode, setSessionMode] = useState<SessionMode>("all");
  const [questions, setQuestions] = useState<QuizQuestion[]>(() =>
    buildQuizQuestions(items),
  );
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<number | null>(null); // Chọn tạm bằng 1-4 / A-D
  const [pickedId, setPickedId] = useState<number | null>(null); // Đã xác nhận chấm điểm
  const [countdown, setCountdown] = useState(AUTO_NEXT_SECONDS);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [wrongItemsMap, setWrongItemsMap] = useState<Record<string, VocabItem>>(
    {},
  );
  const [isFinished, setIsFinished] = useState(false);

  const speakWord = useCallback(
    (item: VocabItem) => {
      if (onSpeak) {
        onSpeak(item);
        return;
      }
      speakJapaneseText(item.hiragana);
    },
    [onSpeak],
  );

  useEffect(() => {
    if (questions[0] && index === 0 && pickedId === null && !isFinished) {
      speakWord(questions[0].item);
    }
  }, [questions, index, pickedId, isFinished, speakWord]);

  const handleNext = useCallback(() => {
    setSelectedId(null);
    setPickedId(null);
    setCountdown(AUTO_NEXT_SECONDS);

    if (index + 1 >= questions.length) {
      setIsFinished(true);
      return;
    }

    const nextIdx = index + 1;
    setIndex(nextIdx);
    if (questions[nextIdx]) {
      speakWord(questions[nextIdx].item);
    }
  }, [index, questions, speakWord]);

  useEffect(() => {
    if (pickedId === null || isFinished) return;

    const interval = setInterval(() => {
      setCountdown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);

    const timer = setTimeout(() => {
      handleNext();
    }, AUTO_NEXT_SECONDS * 1000);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [pickedId, isFinished, handleNext]);

  const total = questions.length;
  const currentQuestion = questions[index];
  const wrongItems = Object.values(wrongItemsMap);

  const confirmOption = useCallback(
    (optionId: number) => {
      if (!currentQuestion || pickedId !== null || isFinished) return;
      const target = currentQuestion.item;
      const key = getItemKey(target);

      setSelectedId(optionId);
      setCountdown(AUTO_NEXT_SECONDS);
      setPickedId(optionId);

      if (optionId === target.id) {
        setCorrectCount((prev) => prev + 1);
        if (sessionMode === "wrong_only") {
          setWrongItemsMap((prev) => {
            const next = { ...prev };
            delete next[key];
            return next;
          });
        }
      } else {
        setWrongCount((prev) => prev + 1);
        setWrongItemsMap((prev) => ({
          ...prev,
          [key]: target,
        }));
      }
    },
    [currentQuestion, pickedId, isFinished, sessionMode],
  );

  useEffect(() => {
    if (isFinished || !currentQuestion) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "Enter") {
        if (pickedId !== null) {
          e.preventDefault();
          handleNext();
          return;
        }
        if (selectedId !== null) {
          e.preventDefault();
          confirmOption(selectedId);
        }
        return;
      }

      if (pickedId !== null) return;

      const key = e.key.toLowerCase();
      const optionIndexMap: Record<string, number> = {
        "1": 0,
        a: 0,
        "2": 1,
        b: 1,
        "3": 2,
        c: 2,
        "4": 3,
        d: 3,
      };

      const optIdx = optionIndexMap[key];
      if (optIdx !== undefined && currentQuestion.options[optIdx]) {
        e.preventDefault();
        setSelectedId(currentQuestion.options[optIdx].id);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isFinished,
    currentQuestion,
    selectedId,
    pickedId,
    handleNext,
    confirmOption,
  ]);

  if (total === 0 || !currentQuestion) return null;

  const startSession = (
    mode: SessionMode,
    targetItems: VocabItem[],
    resetWrongHistory: boolean,
  ) => {
    if (targetItems.length === 0) return;
    if (resetWrongHistory) {
      setWrongItemsMap({});
    }
    const nextQuestions = buildQuizQuestions(targetItems, items);
    setSessionMode(mode);
    setQuestions(nextQuestions);
    setIndex(0);
    setSelectedId(null);
    setPickedId(null);
    setCountdown(AUTO_NEXT_SECONDS);
    setCorrectCount(0);
    setWrongCount(0);
    setIsFinished(false);
  };

  const handleRestartAll = () => {
    startSession("all", items, true);
  };

  const handleRetryWrongOnly = () => {
    startSession("wrong_only", wrongItems, false);
  };

  if (isFinished) {
    const answeredTotal = correctCount + wrongCount;
    const accuracy =
      answeredTotal > 0
        ? Math.round((correctCount / answeredTotal) * 100)
        : 100;

    return (
      <div className="rounded-3xl bg-[#E6F4EC]/60 border border-[#B8DFCA] p-4 sm:p-7 shadow-2xs">
        <div className="max-w-xl mx-auto">
          <div className="bg-white rounded-3xl border border-[#B8DFCA] p-8 shadow-2xs text-center space-y-6">
            <div className="mx-auto w-14 h-14 rounded-2xl border-2 border-[#C93A25] text-[#C93A25] bg-[#FDEBE7] flex flex-col items-center justify-center -rotate-3 select-none">
              <span className="text-sm font-black leading-none">完了</span>
              <span className="text-[10px] font-bold mt-0.5 uppercase">
                {accuracy}%
              </span>
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-[#1F2233]">
                {sessionMode === "wrong_only"
                  ? "Hoàn thành ôn lại câu sai"
                  : "Hoàn thành bài trắc nghiệm"}
              </h3>
              <p className="text-xs font-medium text-[#506078]">
                Bạn đã hoàn thành {total} từ vựng của lượt trắc nghiệm này
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#E6F4EC] border border-[#B8DFCA] p-4 space-y-1">
                <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-[#1F5A41]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Số câu đúng</span>
                </div>
                <div className="text-3xl font-extrabold text-[#2E7D5B]">
                  {correctCount}
                </div>
              </div>

              <div className="rounded-2xl bg-[#FDEBE7] border border-[#F4C5BD] p-4 space-y-1">
                <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-[#8F2615]">
                  <XCircle className="w-4 h-4" />
                  <span>Số câu sai</span>
                </div>
                <div className="text-3xl font-extrabold text-[#C93A25]">
                  {wrongCount}
                </div>
              </div>
            </div>

            {wrongItems.length > 0 && (
              <div className="text-left rounded-2xl border border-[#F4C5BD] bg-[#FAF6EE]/70 p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#8F2615]">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Từ cần ôn lại ({wrongItems.length})</span>
                </div>
                <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
                  {wrongItems.map((item) => (
                    <div
                      key={getItemKey(item)}
                      className="flex items-center justify-between gap-2 rounded-xl bg-white border border-[#E6DFD0] px-3 py-2 text-xs"
                    >
                      <span className="font-bold text-[#1F2233] truncate">
                        {item.meaning}
                      </span>
                      <span className="font-extrabold text-[#2E7D5B] font-jp shrink-0">
                        {showKanji && item.kanji
                          ? `${item.kanji} (${item.hiragana})`
                          : item.hiragana}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
              {wrongItems.length > 0 && (
                <button
                  type="button"
                  onClick={handleRetryWrongOnly}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#C93A25] hover:bg-[#A62D1B] text-white text-sm font-bold shadow-2xs transition cursor-pointer"
                >
                  <AlertTriangle className="w-4 h-4" />
                  <span>Làm lại câu sai ({wrongItems.length})</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleRestartAll}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#3C4BB4] hover:bg-[#232C73] text-white text-sm font-bold shadow-2xs transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Làm lại tất cả</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const current = currentQuestion.item;
  const progress = Math.round(((index + 1) / total) * 100);

  return (
    <div className="rounded-3xl bg-[#E6F4EC]/60 border border-[#B8DFCA] p-4 sm:p-7 shadow-2xs">
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex items-center gap-3">
          <span className="text-xs font-extrabold text-[#2E7D5B] whitespace-nowrap">
            Câu {index + 1} / {total}
          </span>
          <div className="flex-1 h-2 bg-white/85 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#2E7D5B] rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          {sessionMode === "wrong_only" && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#C93A25] text-white text-[11px] font-bold whitespace-nowrap">
              Ôn câu sai
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          <button
            type="button"
            onClick={() => speakWord(current)}
            className="md:col-span-5 overflow-hidden bg-white rounded-3xl border-2 border-[#B8DFCA] hover:border-[#2E7D5B] p-8 flex flex-col items-center justify-center text-center shadow-2xs transition cursor-pointer group relative"
          >
            <span className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#E4F1FB] group-hover:bg-[#CBE4F7] text-[#1F6FB5] flex items-center justify-center transition">
              <Volume2 className="w-4 h-4" />
            </span>

            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute -bottom-4 left-3 text-[115px] font-extrabold text-[#E6F4EC] leading-none"
            >
              問
            </div>

            <div className="relative z-10 text-xs font-semibold text-[#506078] mb-3">
              Chọn nghĩa đúng của từ
            </div>
            <div className="relative z-10 text-4xl sm:text-5xl font-extrabold text-[#232C73]">
              {showKanji && current.kanji ? current.kanji : current.hiragana}
            </div>
            {showKanji && current.kanji && (
              <div className="relative z-10 text-base font-bold text-[#CC3A6F] mt-2">
                {current.hiragana}
              </div>
            )}
          </button>

          <div className="md:col-span-7 flex flex-col justify-center gap-2.5">
            {currentQuestion.options.map((opt, idx) => {
              const isSelected = selectedId === opt.id;
              const isPicked = pickedId === opt.id;
              const isCorrect = opt.id === current.id;

              let cardCls =
                "bg-white border-[#CBEAD9] hover:border-[#2E7D5B] text-[#1F2233]";
              let badgeCls = OPTION_BADGE_COLORS[idx];

              if (pickedId !== null) {
                if (isCorrect) {
                  cardCls =
                    "bg-white border-[#2E7D5B] ring-2 ring-[#2E7D5B]/25 text-[#1F5A41]";
                  badgeCls = "bg-[#2E7D5B] text-white";
                } else if (isPicked) {
                  cardCls = "bg-[#FDEBE7] border-[#C93A25] text-[#8F2615]";
                  badgeCls = "bg-[#C93A25] text-white";
                }
              } else if (isSelected) {
                cardCls =
                  "bg-[#ECEEFB] border-[#3C4BB4] ring-2 ring-[#3C4BB4]/25 text-[#232C73]";
                badgeCls = "bg-[#3C4BB4] text-white";
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => confirmOption(opt.id)}
                  className={`flex items-center gap-3.5 p-3.5 rounded-2xl border-2 text-left text-sm font-bold transition cursor-pointer shadow-2xs ${cardCls}`}
                >
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-extrabold shrink-0 ${badgeCls}`}
                  >
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span className="flex-1">{opt.meaning}</span>
                  <span className="hidden sm:inline-flex items-center justify-center px-1.5 py-0.5 rounded bg-[#FAF6EE] border border-[#E6DFD0] text-[10px] font-bold text-[#506078]">
                    {idx + 1}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          {pickedId === null && selectedId !== null && (
            <button
              type="button"
              onClick={() => confirmOption(selectedId)}
              className="px-7 py-2.5 rounded-xl bg-[#2E7D5B] hover:bg-[#236348] text-white text-sm font-bold shadow-2xs cursor-pointer transition"
            >
              Xác nhận đáp án — Enter
            </button>
          )}

          {pickedId !== null && (
            <button
              type="button"
              onClick={handleNext}
              className="px-7 py-2.5 rounded-xl bg-[#3C4BB4] hover:bg-[#232C73] text-white text-sm font-bold shadow-2xs cursor-pointer transition"
            >
              {index + 1 >= total
                ? `Xem kết quả (${countdown}s) — Enter`
                : `Câu tiếp theo (${countdown}s) — Enter`}
            </button>
          )}

          <div className="inline-flex items-center gap-1.5 text-[11px] text-[#506078]">
            <Keyboard className="w-3.5 h-3.5" />
            <span>
              Phím <strong className="text-[#1F2233]">1–4</strong> /{" "}
              <strong className="text-[#1F2233]">A–D</strong> chọn tạm •{" "}
              <strong className="text-[#2E7D5B]">Enter</strong> xác nhận &amp;
              qua câu
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
