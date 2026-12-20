"use client";

import { useEffect, useRef, useState } from "react";
import * as wanakana from "wanakana";
import {
  Send,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Sparkles,
  Volume2,
  Loader2,
  Keyboard,
  Trophy,
  RotateCcw,
} from "lucide-react";
import { GrammarExercise, GradeResult } from "@/types/grammar.types";
import { submitGrammarGrade } from "@/services/grammar.service";
import { RubyText, stripFuriganaSyntax } from "./RubyText";

interface GrammarFreeInputTabProps {
  mode: "CUE_WRITING" | "TRANSLATE_VI_JP" | "TRANSLATE_JP_VI";
  exercises: GrammarExercise[];
  showFurigana: boolean;
}

type InputScriptMode = "hiragana" | "katakana" | "off";

type AttemptRecord = {
  exercise: GrammarExercise;
  userAnswer: string;
  isCorrect: boolean;
  score: number;
  suggestedAnswer: string;
};

const MODE_OPTIONS: {
  id: InputScriptMode;
  label: string;
  shortcut: string;
}[] = [
  { id: "hiragana", label: "あ Hira", shortcut: "Alt+1" },
  { id: "katakana", label: "ア Kata", shortcut: "Alt+2" },
  { id: "off", label: "A Tắt", shortcut: "Alt+3" },
];

const MODE_META = {
  CUE_WRITING: {
    badge: "VIẾT CÂU TỪ TỪ GỢI Ý",
    placeholder: "Gõ Romaji (vd: watashi ha kaishain desu) hoặc Kanji...",
    wrapperBg: "bg-[#FDEAF1]/60 border-[#F5C2D5]",
    badgeCls: "bg-[#FDEAF1] text-[#CC3A6F]",
  },
  TRANSLATE_VI_JP: {
    badge: "DỊCH VIỆT → NHẬT",
    placeholder: "Gõ Romaji tự chuyển Hiragana/Katakana...",
    wrapperBg: "bg-[#E6F4EC]/60 border-[#B8DFCA]",
    badgeCls: "bg-[#E6F4EC] text-[#2E7D5B]",
  },
  TRANSLATE_JP_VI: {
    badge: "DỊCH NHẬT → VIỆT",
    placeholder: "Nhập câu dịch nghĩa tiếng Việt tự nhiên...",
    wrapperBg: "bg-[#E4F1FB]/60 border-[#B6D8F2]",
    badgeCls: "bg-[#E4F1FB] text-[#1F6FB5]",
  },
};

function shuffleList<T>(list: T[]): T[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function convertRomajiAtCursor(
  value: string,
  cursor: number,
  targetMode: "hiragana" | "katakana",
  imeMode: boolean,
): { nextValue: string; nextCursor: number } {
  const before = value.slice(0, cursor);
  const after = value.slice(cursor);

  const convertedBefore = before.replace(/([A-Za-z-]+)$/, (romaji) =>
    targetMode === "katakana"
      ? wanakana.toKatakana(romaji, { IMEMode: imeMode })
      : wanakana.toHiragana(romaji, { IMEMode: imeMode, upcaseKatakana: true }),
  );

  return {
    nextValue: convertedBefore + after,
    nextCursor: convertedBefore.length,
  };
}

export function GrammarFreeInputTab({
  mode,
  exercises,
  showFurigana,
}: GrammarFreeInputTabProps) {
  const [shuffledExercises, setShuffledExercises] = useState<GrammarExercise[]>(
    () => shuffleList(exercises),
  );
  const [index, setIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [isGrading, setIsGrading] = useState(false);
  const [gradeResult, setGradeResult] = useState<GradeResult | null>(null);
  const [inputMode, setInputMode] = useState<InputScriptMode>("hiragana");
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [isFinished, setIsFinished] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const isJapaneseInputMode = mode !== "TRANSLATE_JP_VI";

  useEffect(() => {
    setShuffledExercises(shuffleList(exercises));
    setIndex(0);
    setUserAnswer("");
    setGradeResult(null);
    setAttempts([]);
    setIsFinished(false);
  }, [mode, exercises]);

  const current = shuffledExercises[index];
  const meta = MODE_META[mode];

  if (!current && !isFinished) {
    return (
      <div className="rounded-3xl bg-white border border-[#E6DFD0] p-10 text-center text-sm font-semibold text-[#506078]">
        Chưa có dữ liệu bài tập cho phần này.
      </div>
    );
  }

  const speakJapanese = (rawText: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(stripFuriganaSyntax(rawText));
    utter.lang = "ja-JP";
    window.speechSynthesis.speak(utter);
  };

  const handleRestart = (onlyWrong = false) => {
    const nextPool = onlyWrong
      ? shuffleList(attempts.filter((a) => !a.isCorrect).map((a) => a.exercise))
      : shuffleList(exercises);

    setShuffledExercises(nextPool);
    setIndex(0);
    setUserAnswer("");
    setGradeResult(null);
    setAttempts([]);
    setIsFinished(false);
  };

  if (isFinished) {
    const total = attempts.length;
    const correctCount = attempts.filter((a) => a.isCorrect).length;
    const wrongCount = total - correctCount;
    const percent = total > 0 ? Math.round((correctCount / total) * 100) : 0;

    return (
      <div
        className={`rounded-3xl border p-5 sm:p-8 shadow-2xs ${meta.wrapperBg}`}
      >
        <div className="max-w-3xl mx-auto rounded-3xl bg-white border border-[#E6DFD0] p-6 sm:p-8 space-y-6 shadow-2xs">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-[#ECEEFB] text-[#3C4BB4] flex items-center justify-center mx-auto">
              <Trophy className="w-7 h-7" />
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#1F2233]">
              Hoàn thành phần luyện tập!
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-[#506078]">
              Kết quả bài làm của bạn ở phần {meta.badge}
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
                    Câu {idx + 1}:{" "}
                    <RubyText
                      text={item.exercise.prompt}
                      showFurigana={showFurigana}
                    />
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
                  Bạn nhập:{" "}
                  <span className="text-[#1F2233] font-bold">
                    {item.userAnswer}
                  </span>
                </div>
                {!item.isCorrect && (
                  <div className="text-xs font-bold text-[#3C4BB4]">
                    Đáp án mẫu: {stripFuriganaSyntax(item.suggestedAnswer)}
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

  const handleModeSwitch = (nextMode: InputScriptMode) => {
    const el = textareaRef.current;
    if (el && isJapaneseInputMode && inputMode !== "off") {
      const cursor = el.selectionStart ?? userAnswer.length;
      const { nextValue, nextCursor } = convertRomajiAtCursor(
        userAnswer,
        cursor,
        inputMode,
        false,
      );
      if (nextValue !== userAnswer) {
        setUserAnswer(nextValue);
        requestAnimationFrame(() => {
          el.focus();
          el.setSelectionRange(nextCursor, nextCursor);
        });
      } else {
        el.focus();
      }
    } else {
      el?.focus();
    }

    setInputMode(nextMode);
  };

  const cycleInputMode = () => {
    const order: InputScriptMode[] = ["hiragana", "katakana", "off"];
    const next = order[(order.indexOf(inputMode) + 1) % order.length];
    handleModeSwitch(next);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const raw = e.target.value;

    if (!isJapaneseInputMode || inputMode === "off") {
      setUserAnswer(raw);
      return;
    }

    const cursor = e.target.selectionStart ?? raw.length;
    const { nextValue, nextCursor } = convertRomajiAtCursor(
      raw,
      cursor,
      inputMode,
      true,
    );

    setUserAnswer(nextValue);

    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (el && document.activeElement === el) {
        el.setSelectionRange(nextCursor, nextCursor);
      }
    });
  };

  const handleGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userAnswer.trim() || isGrading) return;

    let finalAnswer = userAnswer.trim();
    if (isJapaneseInputMode && inputMode !== "off") {
      finalAnswer = finalAnswer.replace(/([A-Za-z-]+)$/g, (romaji) =>
        inputMode === "katakana"
          ? wanakana.toKatakana(romaji)
          : wanakana.toHiragana(romaji, { upcaseKatakana: true }),
      );
    }

    setUserAnswer(finalAnswer);
    setIsGrading(true);

    try {
      const res = await submitGrammarGrade(current.id, finalAnswer);
      setGradeResult(res);
      setAttempts((prev) => [
        ...prev,
        {
          exercise: current,
          userAnswer: finalAnswer,
          isCorrect: res.isCorrect,
          score: res.score,
          suggestedAnswer: res.suggestedAnswer || current.answer,
        },
      ]);
      if (isJapaneseInputMode) {
        speakJapanese(res.suggestedAnswer || current.answer);
      }
    } catch {
      setGradeResult({
        isCorrect: false,
        score: 0,
        feedback: "Không thể kết nối máy chủ chấm điểm. Vui lòng thử lại.",
        suggestedAnswer: current.answer,
      });
    } finally {
      setIsGrading(false);
    }
  };

  const handleNext = () => {
    if (index + 1 >= shuffledExercises.length) {
      setIsFinished(true);
      return;
    }
    setUserAnswer("");
    setGradeResult(null);
    setIndex((prev) => prev + 1);
  };

  const cueChips =
    mode === "CUE_WRITING"
      ? current.prompt
          .split("/")
          .map((c) => c.trim())
          .filter(Boolean)
      : [];

  const correctSoFar = attempts.filter((a) => a.isCorrect).length;
  const wrongSoFar = attempts.length - correctSoFar;

  return (
    <div
      className={`rounded-3xl border p-5 sm:p-8 shadow-2xs ${meta.wrapperBg}`}
    >
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-extrabold text-[#1F2233]">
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
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#3C4BB4]">
            <Sparkles className="w-3.5 h-3.5" /> Chấm linh hoạt Kanji & Hiragana
          </span>
        </div>

        <form
          onSubmit={handleGrade}
          className="rounded-3xl bg-white border border-[#E6DFD0] p-6 space-y-5 shadow-2xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-extrabold ${meta.badgeCls}`}
            >
              {meta.badge}
            </span>

            {isJapaneseInputMode ? (
              <div className="inline-flex items-center p-0.5 rounded-xl bg-[#FAF6EE] border border-[#E6DFD0]">
                <span className="px-2 text-[#506078]">
                  <Keyboard className="w-3.5 h-3.5" />
                </span>
                {MODE_OPTIONS.map((opt) => {
                  const isActive = inputMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleModeSwitch(opt.id)}
                      title={`Chuyển sang ${opt.label} (${opt.shortcut})`}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                        isActive
                          ? "bg-[#3C4BB4] text-white shadow-2xs"
                          : "text-[#506078] hover:text-[#1F2233]"
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span
                        className={`hidden sm:inline text-[10px] font-bold px-1 rounded ${
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-[#E6DFD0]/70 text-[#506078]"
                        }`}
                      >
                        {opt.shortcut}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => speakJapanese(current.prompt)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E4F1FB] text-[#1F6FB5] text-xs font-bold cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" /> Nghe câu gốc
              </button>
            )}
          </div>

          {mode === "CUE_WRITING" && cueChips.length > 1 ? (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {cueChips.map((chip, idx) => (
                <span
                  key={idx}
                  className="px-3.5 py-2 rounded-xl bg-[#FAF6EE] border border-[#F5C2D5] text-sm sm:text-base font-extrabold text-[#1F2233]"
                >
                  <RubyText text={chip} showFurigana={showFurigana} />
                </span>
              ))}
            </div>
          ) : (
            <div className="text-lg sm:text-xl font-extrabold text-[#1F2233] leading-relaxed">
              <RubyText text={current.prompt} showFurigana={showFurigana} />
            </div>
          )}

          <div className="space-y-2">
            <textarea
              ref={textareaRef}
              rows={2}
              lang={isJapaneseInputMode ? "ja" : "vi"}
              value={userAnswer}
              disabled={Boolean(gradeResult) || isGrading}
              onChange={handleInputChange}
              onKeyDown={(e) => {
                if (isJapaneseInputMode && !gradeResult) {
                  if (e.altKey && !e.ctrlKey && !e.metaKey) {
                    if (e.code === "Digit1" || e.key === "1") {
                      e.preventDefault();
                      handleModeSwitch("hiragana");
                      return;
                    }
                    if (e.code === "Digit2" || e.key === "2") {
                      e.preventDefault();
                      handleModeSwitch("katakana");
                      return;
                    }
                    if (e.code === "Digit3" || e.key === "3") {
                      e.preventDefault();
                      handleModeSwitch("off");
                      return;
                    }
                  }

                  if (e.key === "Tab") {
                    e.preventDefault();
                    cycleInputMode();
                    return;
                  }
                }

                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  if (!gradeResult) {
                    handleGrade(e);
                  } else {
                    handleNext();
                  }
                }
              }}
              placeholder={meta.placeholder}
              className="w-full rounded-2xl border-2 border-[#E6DFD0] focus:border-[#3C4BB4] focus:outline-none px-4 py-3 text-base font-bold text-[#1F2233] bg-[#FAF6EE]/50 resize-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-[#506078]">
              <span>
                Nhấn{" "}
                <kbd className="px-1.5 py-0.5 rounded bg-[#FAF6EE] border">
                  Enter
                </kbd>{" "}
                để nộp bài
              </span>
              {isJapaneseInputMode && (
                <span>
                  Đổi kiểu chữ:{" "}
                  <kbd className="px-1.5 py-0.5 rounded bg-[#FAF6EE] border">
                    Tab
                  </kbd>{" "}
                  hoặc{" "}
                  <kbd className="px-1.5 py-0.5 rounded bg-[#FAF6EE] border">
                    Alt + 1 / 2 / 3
                  </kbd>{" "}
                  (gõ số vẫn nhập bình thường)
                </span>
              )}
            </div>
          </div>

          {!gradeResult ? (
            <button
              type="submit"
              disabled={!userAnswer.trim() || isGrading}
              className="w-full py-3 rounded-2xl bg-[#3C4BB4] hover:bg-[#232C73] disabled:opacity-45 text-white text-sm font-extrabold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              {isGrading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Đang chấm và phân tích...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Kiểm tra đáp án</span>
                </>
              )}
            </button>
          ) : (
            <div
              className={`rounded-2xl border p-4 space-y-2.5 ${
                gradeResult.isCorrect
                  ? "bg-[#E6F4EC] border-[#B8DFCA] text-[#1F5A41]"
                  : "bg-[#FDEBE7] border-[#F4C5BD] text-[#8F2615]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-extrabold text-sm">
                  {gradeResult.isCorrect ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-[#2E7D5B]" />
                      <span>Đạt ({gradeResult.score}/100 điểm)</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-[#C93A25]" />
                      <span>Cần chỉnh lại ({gradeResult.score}/100 điểm)</span>
                    </>
                  )}
                </div>

                {isJapaneseInputMode && (
                  <button
                    type="button"
                    onClick={() => speakJapanese(gradeResult.suggestedAnswer)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white/85 text-xs font-bold text-[#1F2233] cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Nghe mẫu
                  </button>
                )}
              </div>

              <p className="text-xs sm:text-sm font-semibold leading-relaxed">
                {gradeResult.feedback}
              </p>

              <div className="rounded-xl bg-white/80 px-3.5 py-2.5 text-xs sm:text-sm font-extrabold text-[#1F2233]">
                Đáp án mẫu:{" "}
                <span className="text-[#3C4BB4]">
                  {stripFuriganaSyntax(gradeResult.suggestedAnswer)}
                </span>
              </div>

              {current.explanation && (
                <div className="text-xs font-medium opacity-90">
                  Ghi chú ngữ pháp: {current.explanation}
                </div>
              )}

              <div className="pt-1">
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
        </form>
      </div>
    </div>
  );
}
