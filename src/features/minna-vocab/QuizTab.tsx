"use client";

import { useState, useEffect, useCallback } from "react";
import { Volume2, RotateCcw, CheckCircle2, XCircle } from "lucide-react";
import { VocabItem } from "@/types/vocab.types";

interface QuizTabProps {
  items: VocabItem[];
  showKanji: boolean;
  onSpeak?: (item: VocabItem) => void;
}

interface QuizQuestion {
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
const AUTO_NEXT_SECONDS = 5;

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function QuizTab({ items, showKanji, onSpeak }: QuizTabProps) {
  const [roundSeed, setRoundSeed] = useState(0);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [index, setIndex] = useState(0);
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
    const builtQuestions: QuizQuestion[] = shuffledItems.map((target) => {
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
    setPickedId(null);
    setCountdown(AUTO_NEXT_SECONDS);
    setCorrectCount(0);
    setWrongCount(0);
    setIsFinished(false);

    if (builtQuestions[0]) {
      speakWord(builtQuestions[0].item);
    }
  }, [items, roundSeed, speakWord]);

  const handleNext = useCallback(() => {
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

  if (questions.length === 0) return null;

  const total = questions.length;
  const currentQuestion = questions[index];

  const handleSelectOption = (optionId: number) => {
    if (pickedId !== null) return;
    setCountdown(AUTO_NEXT_SECONDS);
    setPickedId(optionId);
    if (optionId === currentQuestion.item.id) {
      setCorrectCount((prev) => prev + 1);
    } else {
      setWrongCount((prev) => prev + 1);
    }
  };

  const handleRestart = () => {
    setRoundSeed((prev) => prev + 1);
  };

  if (isFinished) {
    const accuracy = Math.round((correctCount / total) * 100);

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
                Hoàn thành bài trắc nghiệm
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
              <span>Ôn tập tiếp</span>
            </button>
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
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectOption(opt.id)}
                  className={`flex items-center gap-3.5 p-3.5 rounded-2xl border-2 text-left text-sm font-bold transition cursor-pointer shadow-2xs ${cardCls}`}
                >
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-extrabold shrink-0 ${badgeCls}`}
                  >
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span>{opt.meaning}</span>
                </button>
              );
            })}
          </div>
        </div>

        {pickedId !== null && (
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
        )}
      </div>
    </div>
  );
}
