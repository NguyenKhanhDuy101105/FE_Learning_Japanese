"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  Volume2,
  Trophy,
} from "lucide-react";
import { GrammarExercise } from "@/types/grammar.types";
import { stripFuriganaSyntax } from "./RubyText";

interface SentenceReorderTabProps {
  exercises: GrammarExercise[];
}

type ReorderAttempt = {
  exercise: GrammarExercise;
  userSentence: string;
  isCorrect: boolean;
};

function shuffleList<T>(list: T[]): T[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function normalizeJp(str: string) {
  return stripFuriganaSyntax(str)
    .replace(/[\s 。．.？?！!、,]/g, "")
    .trim();
}

export function SentenceReorderTab({ exercises }: SentenceReorderTabProps) {
  const [shuffledExercises, setShuffledExercises] = useState<GrammarExercise[]>(
    () => shuffleList(exercises),
  );
  const [index, setIndex] = useState(0);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [attempts, setAttempts] = useState<ReorderAttempt[]>([]);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    setShuffledExercises(shuffleList(exercises));
    setIndex(0);
    setSelectedIndices([]);
    setSubmitted(false);
    setAttempts([]);
    setIsFinished(false);
  }, [exercises]);

  const current = shuffledExercises[index];

  const tokens = useMemo(() => {
    if (!current) return [];
    const rawTokens =
      Array.isArray(current.tokens) && current.tokens.length > 0
        ? current.tokens
        : current.answer.split(/\s+/).filter(Boolean);
    return shuffleList(rawTokens);
  }, [current]);

  const userSentence = current
    ? selectedIndices.map((idx) => tokens[idx]).join("")
    : "";
  const isCorrect = current
    ? normalizeJp(userSentence) === normalizeJp(current.answer)
    : false;

  const speakAnswer = useCallback(() => {
    if (!current) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(
      stripFuriganaSyntax(current.answer),
    );
    utter.lang = "ja-JP";
    window.speechSynthesis.speak(utter);
  }, [current]);

  const handleSubmit = useCallback(() => {
    if (!current || selectedIndices.length === 0 || submitted) return;
    setSubmitted(true);
    setAttempts((prev) => [
      ...prev,
      {
        exercise: current,
        userSentence: selectedIndices
          .map((idx) => stripFuriganaSyntax(tokens[idx]))
          .join(""),
        isCorrect,
      },
    ]);
    speakAnswer();
  }, [current, selectedIndices, submitted, tokens, isCorrect, speakAnswer]);

  const handleNext = useCallback(() => {
    if (index + 1 >= shuffledExercises.length) {
      setIsFinished(true);
      return;
    }
    setSelectedIndices([]);
    setSubmitted(false);
    setIndex((prev) => prev + 1);
  }, [index, shuffledExercises.length]);

  useEffect(() => {
    if (isFinished || !current) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key !== "Enter" ||
        e.shiftKey ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey
      ) {
        return;
      }

      const activeTag = document.activeElement?.tagName;
      if (activeTag === "INPUT" || activeTag === "TEXTAREA") return;

      if (!submitted) {
        if (selectedIndices.length > 0) {
          e.preventDefault();
          handleSubmit();
        }
      } else {
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    isFinished,
    current,
    submitted,
    selectedIndices.length,
    handleSubmit,
    handleNext,
  ]);

  if (!current && !isFinished) {
    return (
      <div className="rounded-3xl bg-white border border-[#E6DFD0] p-10 text-center text-sm font-semibold text-[#506078]">
        Chưa có bài tập sắp xếp câu cho bài học này.
      </div>
    );
  }

  const handleRestart = (onlyWrong = false) => {
    const nextPool = onlyWrong
      ? shuffleList(attempts.filter((a) => !a.isCorrect).map((a) => a.exercise))
      : shuffleList(exercises);

    setShuffledExercises(nextPool);
    setIndex(0);
    setSelectedIndices([]);
    setSubmitted(false);
    setAttempts([]);
    setIsFinished(false);
  };

  if (isFinished) {
    const total = attempts.length;
    const correctCount = attempts.filter((a) => a.isCorrect).length;
    const wrongCount = total - correctCount;
    const percent = total > 0 ? Math.round((correctCount / total) * 100) : 0;

    return (
      <div className="rounded-3xl bg-[#FFF1D6]/55 border border-[#E8C98E] p-5 sm:p-8 shadow-2xs">
        <div className="max-w-3xl mx-auto rounded-3xl bg-white border border-[#E8C98E] p-6 sm:p-8 space-y-6 shadow-2xs">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-[#FFF1D6] text-[#A9540B] flex items-center justify-center mx-auto">
              <Trophy className="w-7 h-7" />
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#1F2233]">
              Hoàn thành phần sắp xếp câu!
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-[#506078]">
              Tổng kết kết quả luyện tập của bạn
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-[#E6F4EC] border border-[#B8DFCA] p-4 text-center">
              <div className="text-2xl font-extrabold text-[#2E7D5B]">
                {correctCount}
              </div>
              <div className="text-xs font-bold text-[#1F5A41] mt-0.5">
                Câu đúng
              </div>
            </div>
            <div className="rounded-2xl bg-[#FDEBE7] border border-[#F4C5BD] p-4 text-center">
              <div className="text-2xl font-extrabold text-[#C93A25]">
                {wrongCount}
              </div>
              <div className="text-xs font-bold text-[#8F2615] mt-0.5">
                Câu sai
              </div>
            </div>
            <div className="rounded-2xl bg-[#ECEEFB] border border-[#C7CEF5] p-4 text-center">
              <div className="text-2xl font-extrabold text-[#3C4BB4]">
                {percent}%
              </div>
              <div className="text-xs font-bold text-[#232C73] mt-0.5">
                Tỷ lệ đạt
              </div>
            </div>
          </div>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {attempts.map((item, idx) => (
              <div
                key={`${item.exercise.id}-${idx}`}
                className={`rounded-2xl border p-3.5 text-xs sm:text-sm space-y-1 ${
                  item.isCorrect
                    ? "bg-[#E6F4EC]/55 border-[#B8DFCA]"
                    : "bg-[#FDEBE7]/55 border-[#F4C5BD]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="font-extrabold text-[#1F2233]">
                    Câu {idx + 1}: {item.exercise.prompt}
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold shrink-0 ${
                      item.isCorrect
                        ? "bg-[#2E7D5B] text-white"
                        : "bg-[#C93A25] text-white"
                    }`}
                  >
                    {item.isCorrect ? "Đúng" : "Sai"}
                  </span>
                </div>
                <div className="text-xs font-semibold text-[#506078]">
                  Câu bạn xếp:{" "}
                  <span className="text-[#1F2233] font-bold">
                    {item.userSentence}
                  </span>
                </div>
                {!item.isCorrect && (
                  <div className="text-xs font-bold text-[#3C4BB4]">
                    Đáp án chuẩn: {stripFuriganaSyntax(item.exercise.answer)}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {wrongCount > 0 && (
              <button
                type="button"
                onClick={() => handleRestart(true)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-[#C93A25] hover:bg-[#8F2615] text-white text-xs sm:text-sm font-extrabold transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Ôn lại {wrongCount} câu sai</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => handleRestart(false)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-[#3C4BB4] hover:bg-[#232C73] text-white text-xs sm:text-sm font-extrabold transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Làm lại toàn bộ (xáo trộn)</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSelectToken = (tokenIdx: number) => {
    if (submitted || selectedIndices.includes(tokenIdx)) return;
    setSelectedIndices((prev) => [...prev, tokenIdx]);
  };

  const handleRemoveToken = (posInAnswer: number) => {
    if (submitted) return;
    setSelectedIndices((prev) => prev.filter((_, i) => i !== posInAnswer));
  };

  const correctSoFar = attempts.filter((a) => a.isCorrect).length;
  const wrongSoFar = attempts.length - correctSoFar;

  return (
    <div className="rounded-3xl bg-[#FFF1D6]/55 border border-[#E8C98E] p-5 sm:p-8 shadow-2xs">
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-extrabold text-[#6E3606]">
          <div className="flex items-center gap-2.5">
            <span>
              Câu {index + 1} / {shuffledExercises.length}
            </span>
            {attempts.length > 0 && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                <span className="px-2 py-0.5 rounded-md bg-[#E6F4EC] text-[#2E7D5B]">
                  Đúng: {correctSoFar}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-[#FDEBE7] text-[#C93A25]">
                  Sai: {wrongSoFar}
                </span>
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              if (!submitted) {
                setSelectedIndices([]);
              }
            }}
            disabled={submitted}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#A9540B] hover:underline disabled:opacity-45 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Xếp lại
          </button>
        </div>

        <div className="rounded-3xl bg-white border border-[#E8C98E] p-6 space-y-5 shadow-2xs">
          <div className="space-y-1">
            <span className="px-3 py-1 rounded-full bg-[#FFF1D6] text-[#A9540B] text-xs font-extrabold">
              Sắp xếp thành câu tiếng Nhật đúng nghĩa
            </span>
            <h3 className="text-lg sm:text-xl font-extrabold text-[#1F2233] pt-2">
              {current.prompt}
            </h3>
          </div>

          <div className="min-h-18 rounded-2xl bg-[#FAF6EE] border-2 border-dashed border-[#D5CEBE] p-3.5 flex flex-wrap items-center gap-2">
            {selectedIndices.length === 0 ? (
              <span className="text-xs font-medium text-[#506078]">
                Bấm chọn các mảnh từ bên dưới theo đúng trật tự câu...
              </span>
            ) : (
              selectedIndices.map((tokenIdx, pos) => (
                <button
                  key={`${tokenIdx}-${pos}`}
                  type="button"
                  onClick={() => handleRemoveToken(pos)}
                  className="px-3.5 py-2 rounded-xl bg-[#3C4BB4] text-white text-sm sm:text-base font-extrabold shadow-2xs hover:bg-[#232C73] transition cursor-pointer"
                >
                  {stripFuriganaSyntax(tokens[tokenIdx])}
                </button>
              ))
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {tokens.map((tok, tokenIdx) => {
              const used = selectedIndices.includes(tokenIdx);
              return (
                <button
                  key={tokenIdx}
                  type="button"
                  disabled={used || submitted}
                  onClick={() => handleSelectToken(tokenIdx)}
                  className={`px-4 py-2 rounded-xl border text-sm sm:text-base font-bold transition ${
                    used
                      ? "bg-[#FAF6EE] border-[#E6DFD0] text-transparent select-none cursor-default"
                      : "bg-white border-[#E8C98E] hover:border-[#A9540B] text-[#1F2233] shadow-2xs cursor-pointer"
                  }`}
                >
                  {stripFuriganaSyntax(tok)}
                </button>
              );
            })}
          </div>

          {!submitted ? (
            <div className="space-y-2 pt-2">
              <button
                type="button"
                disabled={selectedIndices.length === 0}
                onClick={handleSubmit}
                className="w-full py-3 rounded-2xl bg-[#3C4BB4] hover:bg-[#232C73] disabled:opacity-45 text-white text-sm font-extrabold transition cursor-pointer"
              >
                Kiểm tra đáp án
              </button>
              <div className="text-[11px] font-medium text-[#506078]">
                Nhấn{" "}
                <kbd className="px-1.5 py-0.5 rounded bg-[#FAF6EE] border">
                  Enter
                </kbd>{" "}
                để xác nhận câu trả lời
              </div>
            </div>
          ) : (
            <div
              className={`rounded-2xl border p-4 space-y-2 ${
                isCorrect
                  ? "bg-[#E6F4EC] border-[#B8DFCA] text-[#1F5A41]"
                  : "bg-[#FDEBE7] border-[#F4C5BD] text-[#8F2615]"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-extrabold text-sm">
                  {isCorrect ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-[#2E7D5B]" />
                      <span>Chính xác!</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-[#C93A25]" />
                      <span>Chưa chính xác</span>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={speakAnswer}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white/80 text-xs font-bold text-[#1F2233] cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Nghe mẫu
                </button>
              </div>

              <div className="text-sm font-extrabold">
                Đáp án chuẩn: {stripFuriganaSyntax(current.answer)}
              </div>

              {current.explanation && (
                <div className="text-xs font-medium opacity-90">
                  {current.explanation}
                </div>
              )}

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#3C4BB4] hover:bg-[#232C73] text-white text-xs sm:text-sm font-bold cursor-pointer"
                >
                  <span>
                    {index + 1 >= shuffledExercises.length
                      ? "Xem kết quả"
                      : "Câu tiếp theo"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
