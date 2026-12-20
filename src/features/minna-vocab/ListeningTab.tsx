"use client";

import { useState, useEffect, useCallback } from "react";
import { Volume2, RotateCcw, CheckCircle2, XCircle } from "lucide-react";
import { VocabItem } from "@/types/vocab.types";

interface ListeningTabProps {
  items: VocabItem[];
  onSpeak?: (item: VocabItem) => void;
}

interface ListeningQuestion {
  item: VocabItem;
  options: VocabItem[];
}

const OPTION_LETTERS = ["A", "B", "C", "D"];
const OPTION_BADGE_COLORS = [
  "bg-[#3C4BB4] text-white",
  "bg-[#CC3A6F] text-white",
  "bg-[#1F6FB5] text-white",
  "bg-[#A9540B] text-white",
];
const AUTO_NEXT_SECONDS = 3;

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function ListeningTab({ items, onSpeak }: ListeningTabProps) {
  const [roundSeed, setRoundSeed] = useState(0);
  const [questions, setQuestions] = useState<ListeningQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [draftId, setDraftId] = useState<number | null>(null);
  const [pickedId, setPickedId] = useState<number | null>(null);
  const [countdown, setCountdown] = useState(AUTO_NEXT_SECONDS);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const speakWord = useCallback(
    (item: VocabItem) => {
      if (onSpeak) {
        onSpeak(item);
        return;
      }
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        return;
      }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(item.hiragana);
      utter.lang = "ja-JP";
      window.speechSynthesis.speak(utter);
    },
    [onSpeak],
  );

  useEffect(() => {
    if (!items || items.length === 0) return;

    const shuffledItems = shuffleArray(items);
    const builtQuestions: ListeningQuestion[] = shuffledItems.map((target) => {
      const distractors = shuffleArray(
        items.filter((candidate) => candidate.id !== target.id),
      ).slice(0, 3);
      return {
        item: target,
        options: shuffleArray([target, ...distractors]),
      };
    });

    setQuestions(builtQuestions);
    setIndex(0);
    setDraftId(null);
    setPickedId(null);
    setCountdown(AUTO_NEXT_SECONDS);
    setCorrectCount(0);
    setWrongCount(0);
    setIsFinished(false);

    if (builtQuestions[0]) {
      speakWord(builtQuestions[0].item);
    }
  }, [items, roundSeed, speakWord]);

  const confirmOption = useCallback(
    (optionId: number) => {
      const currentQ = questions[index];
      if (!currentQ || pickedId !== null || isFinished) return;

      setCountdown(AUTO_NEXT_SECONDS);
      setDraftId(null);
      setPickedId(optionId);
      if (optionId === currentQ.item.id) {
        setCorrectCount((prev) => prev + 1);
      } else {
        setWrongCount((prev) => prev + 1);
      }
    },
    [questions, index, pickedId, isFinished],
  );

  const handleNext = useCallback(() => {
    setDraftId(null);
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

  const handleRestart = useCallback(() => {
    setRoundSeed((prev) => prev + 1);
  }, []);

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

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (isFinished) {
        if (e.key === "Enter") {
          e.preventDefault();
          handleRestart();
        }
        return;
      }

      const currentQ = questions[index];
      if (!currentQ) return;

      if (["1", "2", "3", "4"].includes(e.key)) {
        const optionIdx = Number(e.key) - 1;
        const chosen = currentQ.options[optionIdx];
        if (chosen && pickedId === null) {
          e.preventDefault();
          setDraftId(chosen.id);
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (pickedId !== null) {
          handleNext();
        } else if (draftId !== null) {
          confirmOption(draftId);
        } else {
          speakWord(currentQ.item);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isFinished,
    questions,
    index,
    draftId,
    pickedId,
    confirmOption,
    handleNext,
    handleRestart,
    speakWord,
  ]);

  if (questions.length === 0) return null;

  const total = questions.length;

  if (isFinished) {
    const accuracy = Math.round((correctCount / total) * 100);

    return (
      <div className="rounded-3xl bg-[#E4F1FB]/65 border border-[#B6D8F2] p-4 sm:p-7 shadow-2xs">
        <div className="max-w-xl mx-auto">
          <div className="bg-white rounded-3xl border border-[#B6D8F2] p-8 shadow-2xs text-center space-y-6">
            <div className="mx-auto w-14 h-14 rounded-2xl border-2 border-[#C93A25] text-[#C93A25] bg-[#FDEBE7] flex flex-col items-center justify-center -rotate-3 select-none">
              <span className="text-sm font-black leading-none">完了</span>
              <span className="text-[10px] font-bold mt-0.5 uppercase">
                {accuracy}%
              </span>
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-[#1F2233]">
                Hoàn thành bài luyện nghe
              </h3>
              <p className="text-xs font-medium text-[#506078]">
                Bạn đã hoàn thành toàn bộ {total} từ vựng của bài học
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

            <button
              type="button"
              onClick={handleRestart}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-[#3C4BB4] hover:bg-[#232C73] text-white text-sm font-bold shadow-2xs transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Ôn tập tiếp (Enter)</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[index];
  const current = currentQuestion.item;
  const progress = Math.round(((index + 1) / total) * 100);
  const isAnswerCorrect = pickedId !== null && pickedId === current.id;

  return (
    <div className="rounded-3xl bg-[#E4F1FB]/65 border border-[#B6D8F2] p-4 sm:p-7 shadow-2xs">
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex items-center gap-3">
          <span className="text-xs font-extrabold text-[#1F6FB5] whitespace-nowrap">
            Câu {index + 1} / {total}
          </span>
          <div className="flex-1 h-2 bg-white/85 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1F6FB5] rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          <div
            onClick={() => speakWord(current)}
            className={`md:col-span-5 relative overflow-hidden bg-white rounded-3xl border-2 p-7 flex flex-col items-center justify-center text-center shadow-2xs cursor-pointer transition group ${
              pickedId === null
                ? "border-[#B6D8F2] hover:border-[#1F6FB5]"
                : isAnswerCorrect
                  ? "border-[#2E7D5B]"
                  : "border-[#C93A25]"
            }`}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute -bottom-4 left-3 text-[115px] font-extrabold text-[#E4F1FB]/80 leading-none"
            >
              聴
            </div>

            {pickedId === null ? (
              <div className="relative z-10 flex flex-col items-center space-y-3">
                <div className="text-xs font-semibold text-[#506078]">
                  Nghe và chọn nghĩa đúng
                </div>
                <div className="w-28 h-28 rounded-full bg-[#E4F1FB]/70 flex items-center justify-center">
                  <div className="w-22 h-22 rounded-full bg-[#CBE4F7]/85 flex items-center justify-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakWord(current);
                      }}
                      className="w-15 h-15 rounded-full bg-[#1F6FB5] group-hover:bg-[#124F82] text-white flex items-center justify-center shadow-sm transition cursor-pointer"
                    >
                      <Volume2 className="w-7 h-7" />
                    </button>
                  </div>
                </div>
                <div className="text-xs text-[#506078]">
                  Nhấn loa để nghe lại từ
                </div>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speakWord(current);
                  }}
                  title="Nghe lại từ"
                  className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-[#E4F1FB] group-hover:bg-[#CBE4F7] text-[#1F6FB5] flex items-center justify-center transition cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                </button>

                <div className="relative z-10 flex flex-col items-center space-y-1.5 py-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold mb-1 ${
                      isAnswerCorrect
                        ? "bg-[#E6F4EC] text-[#1F5A41]"
                        : "bg-[#FDEBE7] text-[#8F2615]"
                    }`}
                  >
                    {isAnswerCorrect ? "Chính xác" : "Đáp án từ vựng"}
                  </span>

                  <div className="text-3xl sm:text-4xl font-extrabold text-[#232C73] leading-snug break-words">
                    {current.hiragana}
                  </div>

                  {current.kanji && (
                    <div className="text-xl sm:text-2xl font-extrabold text-[#C93A25]">
                      {current.kanji}
                    </div>
                  )}

                  {current.romaji && (
                    <div className="text-xs font-semibold text-[#506078]/85 pt-0.5">
                      {current.romaji}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          <div className="md:col-span-7 flex flex-col justify-center gap-2.5">
            {currentQuestion.options.map((opt, idx) => {
              const isDraft = pickedId === null && draftId === opt.id;
              const isPicked = pickedId === opt.id;
              const isCorrect = opt.id === current.id;

              let cardCls =
                "bg-white border-[#CBE4F7] hover:border-[#1F6FB5] text-[#1F2233]";
              let badgeCls = OPTION_BADGE_COLORS[idx];

              if (pickedId !== null) {
                if (isCorrect) {
                  cardCls = "bg-[#E6F4EC] border-[#2E7D5B] text-[#1F5A41]";
                  badgeCls = "bg-[#2E7D5B] text-white";
                } else if (isPicked) {
                  cardCls = "bg-[#FDEBE7] border-[#C93A25] text-[#8F2615]";
                  badgeCls = "bg-[#C93A25] text-white";
                }
              } else if (isDraft) {
                cardCls =
                  "bg-white border-[#1F6FB5] ring-2 ring-[#1F6FB5]/20 text-[#124F82]";
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => confirmOption(opt.id)}
                  className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border-2 text-left text-sm font-bold transition cursor-pointer shadow-2xs ${cardCls}`}
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-extrabold shrink-0 ${badgeCls}`}
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span>{opt.meaning}</span>
                  </div>
                  <span className="hidden sm:inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#FAF6EE] border border-[#E6DFD0] text-[11px] font-bold text-[#506078] shrink-0">
                    {idx + 1}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {pickedId !== null ? (
          <div className="text-center pt-1">
            <button
              type="button"
              onClick={handleNext}
              className="px-7 py-2.5 rounded-xl bg-[#3C4BB4] hover:bg-[#232C73] text-white text-sm font-bold shadow-2xs cursor-pointer transition"
            >
              {index + 1 >= total
                ? `Xem kết quả (${countdown}s)`
                : `Câu tiếp theo (${countdown}s)`}
            </button>
          </div>
        ) : draftId !== null ? (
          <div className="text-center pt-1">
            <button
              type="button"
              onClick={() => confirmOption(draftId)}
              className="px-7 py-2.5 rounded-xl bg-[#3C4BB4] hover:bg-[#232C73] text-white text-sm font-bold shadow-2xs cursor-pointer transition"
            >
              Xác nhận đáp án (Enter)
            </button>
          </div>
        ) : (
          <p className="text-center text-xs text-[#506078]">
            Phím tắt: nhấn{" "}
            <span className="px-1.5 py-0.5 rounded bg-white border border-[#B6D8F2] font-semibold text-[#1F2233]">
              1
            </span>
            –
            <span className="px-1.5 py-0.5 rounded bg-white border border-[#B6D8F2] font-semibold text-[#1F2233]">
              4
            </span>{" "}
            để chọn tạm,{" "}
            <span className="px-1.5 py-0.5 rounded bg-white border border-[#B6D8F2] font-semibold text-[#1F2233]">
              Enter
            </span>{" "}
            để xác nhận đáp án hoặc nghe lại
          </p>
        )}
      </div>
    </div>
  );
}
