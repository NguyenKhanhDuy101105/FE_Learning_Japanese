"use client";

import { RefObject, useCallback, useEffect, useRef } from "react";
import * as wanakana from "wanakana";
import { CheckCircle2, Keyboard, Volume2 } from "lucide-react";
import { VERB_FORMS } from "@/constants/verb-forms.constants";
import {
  DisplayMode,
  QuizResultStatus,
  VerbFormKey,
  VerbQuestion,
} from "@/types/verb.types";
import { speakJapaneseText } from "@/utils/speech";

export type JapaneseInputMode = "hira" | "kata" | "off";

export const INPUT_MODE_OPTIONS: {
  key: JapaneseInputMode;
  prefix: string;
  label: string;
  shortcut: string;
  placeholder: string;
}[] = [
  {
    key: "hira",
    prefix: "あ",
    label: "Hira",
    shortcut: "Alt+1",
    placeholder: "Gõ Romaji tự chuyển sang Hiragana (VD: kawanai)...",
  },
  {
    key: "kata",
    prefix: "ア",
    label: "Kata",
    shortcut: "Alt+2",
    placeholder: "Gõ Romaji tự chuyển sang Katakana...",
  },
  {
    key: "off",
    prefix: "A",
    label: "Tắt",
    shortcut: "Alt+3",
    placeholder: "Nhập trực tiếp bằng bộ gõ máy tính (Kanji / Kana)...",
  },
];

interface ConjugationQuizCardProps {
  currentVerb: VerbQuestion | null;
  targetForm: VerbFormKey;
  displayMode: DisplayMode;
  answer: string;
  onAnswerChange: (val: string) => void;
  result: QuizResultStatus;
  inputRef: RefObject<HTMLInputElement | null>;
  onSubmit: (e: React.FormEvent) => void;
  isLoading: boolean;
  inputMode: JapaneseInputMode;
  onSelectInputMode: (mode: JapaneseInputMode) => void;
  showInlineControls?: boolean;
}

function convertRomajiChunk(
  rawValue: string,
  cursorPos: number,
  mode: JapaneseInputMode,
): { nextValue: string; nextCursor: number } {
  if (mode === "off") {
    return { nextValue: rawValue, nextCursor: cursorPos };
  }

  const beforeCursor = rawValue.slice(0, cursorPos);
  const afterCursor = rawValue.slice(cursorPos);

  const match = beforeCursor.match(/^(.*?)([a-zA-Z0-9\-']+)$/);
  if (!match) {
    return { nextValue: rawValue, nextCursor: cursorPos };
  }

  const [, lockedPrefix, romajiTail] = match;
  const convertedTail =
    mode === "hira"
      ? wanakana.toHiragana(romajiTail, { IMEMode: true })
      : wanakana.toKatakana(romajiTail, { IMEMode: true });

  const nextBefore = lockedPrefix + convertedTail;
  return {
    nextValue: nextBefore + afterCursor,
    nextCursor: nextBefore.length,
  };
}

export function ConjugationQuizCard({
  currentVerb,
  targetForm,
  displayMode,
  answer,
  onAnswerChange,
  result,
  inputRef,
  onSubmit,
  isLoading,
  inputMode,
  onSelectInputMode,
  showInlineControls = false,
}: ConjugationQuizCardProps) {
  const prevResultRef = useRef<QuizResultStatus>(result);
  const lastSpokenQuestionKeyRef = useRef<string>("");

  const targetOption = VERB_FORMS.find((f) => f.key === targetForm);
  const targetLabel = targetOption?.label ?? targetForm;

  const promptKanji = currentVerb?.prompt ?? "";
  const promptHiragana =
    currentVerb?.promptReading || currentVerb?.reading || "";

  const speakPrompt = useCallback(() => {
    const textToSpeak = promptHiragana || promptKanji;
    if (!textToSpeak) return;
    speakJapaneseText(textToSpeak);
  }, [promptHiragana, promptKanji]);

  const speakExpectedAnswer = useCallback(() => {
    if (!currentVerb) return;
    const hiraExpected = currentVerb.expectedAnswers.find((ans) =>
      wanakana.isHiragana(ans),
    );
    const textToSpeak =
      hiraExpected ||
      currentVerb.expectedAnswers[0] ||
      promptHiragana ||
      promptKanji;
    if (!textToSpeak) return;
    speakJapaneseText(textToSpeak);
  }, [currentVerb, promptHiragana, promptKanji]);

  useEffect(() => {
    if (!currentVerb || isLoading) return;
    const questionKey = `${promptKanji}_${promptHiragana}_${targetForm}`;
    if (lastSpokenQuestionKeyRef.current === questionKey) return;

    lastSpokenQuestionKeyRef.current = questionKey;
    const timer = setTimeout(() => {
      speakPrompt();
    }, 120);

    return () => clearTimeout(timer);
  }, [
    currentVerb,
    isLoading,
    promptKanji,
    promptHiragana,
    targetForm,
    speakPrompt,
  ]);

  useEffect(() => {
    const prevResult = prevResultRef.current;
    prevResultRef.current = result;

    if (prevResult === "idle" && (result === "correct" || result === "wrong")) {
      speakExpectedAnswer();
    }
  }, [result, speakExpectedAnswer]);

  if (!currentVerb) {
    return (
      <div className="min-h-48 flex items-center justify-center text-[#506078] text-sm font-medium">
        Đang tải danh sách động từ...
      </div>
    );
  }

  const watermarkChar = (promptHiragana || promptKanji).charAt(0);
  const activeModeMeta =
    INPUT_MODE_OPTIONS.find((m) => m.key === inputMode) ||
    INPUT_MODE_OPTIONS[0];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    const cursor = e.target.selectionStart ?? rawVal.length;

    const { nextValue, nextCursor } = convertRomajiChunk(
      rawVal,
      cursor,
      inputMode,
    );

    onAnswerChange(nextValue);

    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (el && document.activeElement === el) {
        el.setSelectionRange(nextCursor, nextCursor);
      }
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    if (result === "idle") {
      let finalized = answer;
      if (inputMode === "hira" && /[nN]$/.test(finalized)) {
        finalized = finalized.replace(/[nN]$/, "ん");
      } else if (inputMode === "kata" && /[nN]$/.test(finalized)) {
        finalized = finalized.replace(/[nN]$/, "ン");
      }

      if (finalized !== answer) {
        onAnswerChange(finalized);
      }
    }

    onSubmit(e);
  };

  return (
    <div
      className={`flex flex-col items-center space-y-3 transition-opacity duration-200 ${
        isLoading ? "opacity-60 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="relative overflow-hidden w-full bg-linear-to-br from-[#ECEEFB] via-[#FAF6EE] to-[#FDEAF1] border border-[#C7CEFA] rounded-2xl px-4 py-3.5 text-center">
        <button
          type="button"
          onClick={speakPrompt}
          title="Nghe phát âm động từ"
          aria-label="Nghe phát âm động từ"
          className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-white/90 hover:bg-[#3C4BB4] text-[#3C4BB4] hover:text-white border border-[#C7CEFA] shadow-2xs flex items-center justify-center transition cursor-pointer"
        >
          <Volume2 className="w-4 h-4" />
        </button>

        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute -top-3 left-3 text-[88px] font-black text-[#C7CEFA]/45 leading-none"
        >
          {watermarkChar}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute -bottom-4 right-4 text-[82px] font-black text-[#F5C2D5]/55 leading-none"
        >
          {targetOption?.badgeText}
        </div>

        <div className="relative z-10">
          <div className="text-xs font-semibold text-[#506078] mb-1.5 flex items-center justify-center gap-1.5">
            <span>Hãy chia sang</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#CC3A6F] text-white font-extrabold text-[11px] shadow-2xs">
              {targetLabel}
            </span>
          </div>

          <div className="text-3xl sm:text-4xl font-extrabold text-[#232C73] tracking-wide my-1.5 min-h-12 flex items-center justify-center">
            {displayMode === "kanji-furigana" &&
            promptKanji !== promptHiragana ? (
              <ruby className="inline-flex flex-col-reverse items-center leading-none">
                <span>{promptKanji}</span>
                <rt className="text-xs font-bold text-[#CC3A6F] mb-0.5 tracking-normal">
                  {promptHiragana}
                </rt>
              </ruby>
            ) : displayMode === "hiragana" ? (
              <span>{promptHiragana}</span>
            ) : (
              <span>{promptKanji}</span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5 mt-1.5">
            <span className="px-2 py-0.5 rounded-full bg-[#ECEEFB] border border-[#C7CEFA] text-[#232C73] text-[10px] font-extrabold">
              {currentVerb.level}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-white text-[#506078] border border-[#E6DFD0] text-[10px] font-semibold">
              {currentVerb.lesson}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#FFF1D6] border border-[#E8C98E] text-[#6E3606] text-[10px] font-extrabold">
              Nhóm {currentVerb.group}
            </span>
          </div>

          <div className="text-xs sm:text-sm text-[#506078] mt-1.5">
            Nghĩa:{" "}
            <span className="font-extrabold text-[#1F2233]">
              {currentVerb.meaning}
            </span>
            {currentVerb.particle && (
              <span className="text-[#506078]">
                {" "}
                (Trợ từ: {currentVerb.particle})
              </span>
            )}
          </div>
        </div>
      </div>

      <form
        onSubmit={handleFormSubmit}
        className="w-full max-w-md flex flex-col items-center space-y-2"
      >
        <div
          role="group"
          aria-label="Chế độ bàn phím tiếng Nhật"
          className={`${
            showInlineControls ? "inline-flex" : "inline-flex lg:hidden"
          } flex-wrap justify-center items-center gap-1 rounded-full bg-[#FAF6EE] border border-[#E6DFD0] px-2 py-1 shadow-2xs`}
        >
          <Keyboard className="w-3.5 h-3.5 text-[#506078] ml-1 mr-0.5 shrink-0" />

          {INPUT_MODE_OPTIONS.map((opt) => {
            const active = inputMode === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => onSelectInputMode(opt.key)}
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold transition cursor-pointer ${
                  active
                    ? "bg-[#3C4BB4] text-white shadow-2xs"
                    : "text-[#1F2233] hover:bg-white/80"
                }`}
              >
                <span>
                  {opt.prefix} {opt.label}
                </span>
                <span
                  className={`hidden sm:inline px-1 py-0.2 rounded text-[9.5px] font-bold ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-[#E6DFD0]/75 text-[#506078]"
                  }`}
                >
                  {opt.shortcut}
                </span>
              </button>
            );
          })}
        </div>

        <input
          ref={inputRef}
          type="text"
          value={answer}
          onChange={handleInputChange}
          placeholder={activeModeMeta.placeholder}
          autoFocus
          className={`w-full text-center text-sm sm:text-base font-bold px-4 py-2.5 rounded-2xl border-2 outline-none transition shadow-2xs placeholder:font-medium placeholder:text-[#506078]/60 ${
            result === "correct"
              ? "border-[#2E7D5B] bg-[#E6F4EC] text-[#1F5A41]"
              : result === "wrong"
                ? "border-[#C93A25] bg-[#FDEBE7] text-[#8F2615]"
                : "border-[#C7CEFA] bg-white text-[#1F2233] focus:border-[#3C4BB4] focus:ring-4 focus:ring-[#ECEEFB]"
          }`}
        />

        {/* Vùng giữ chiều cao cố định tránh nhảy giao diện khi hiện/ẩn đáp án */}
        <div
          aria-live="polite"
          className="w-full min-h-6 flex items-center justify-center text-center"
        >
          {result === "correct" && (
            <div className="text-[#2E7D5B] text-xs font-extrabold flex items-center justify-center gap-1.5">
              <span>Chính xác! Nhấn Enter để sang từ tiếp theo.</span>
              <button
                type="button"
                onClick={speakExpectedAnswer}
                title="Nghe lại đáp án"
                className="p-1 rounded-full bg-[#2E7D5B]/10 hover:bg-[#2E7D5B]/20 text-[#2E7D5B] transition cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {result === "wrong" && (
            <div className="text-[#C93A25] text-xs font-semibold flex items-center justify-center flex-wrap gap-1.5">
              <span>Chưa đúng! Đáp án chuẩn:</span>
              <span className="font-extrabold">
                {currentVerb.expectedAnswers.join(" / ")}
              </span>
              <button
                type="button"
                onClick={speakExpectedAnswer}
                title="Nghe lại đáp án chuẩn"
                className="p-1 rounded-full bg-[#C93A25]/10 hover:bg-[#C93A25]/20 text-[#C93A25] transition cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        <button
          type="submit"
          className="px-8 py-2.5 bg-[#3C4BB4] hover:bg-[#232C73] active:scale-[0.99] text-white rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 shadow-2xs transition cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>
            {result === "idle" ? "Kiểm tra (Enter)" : "Từ tiếp theo (Enter)"}
          </span>
        </button>
      </form>

      {showInlineControls && (
        <div className="w-full bg-[#FAF6EE] border border-[#E6DFD0] rounded-xl py-1.5 px-3 flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-medium text-[#506078]">
          <span className="px-1.5 py-0.5 rounded bg-white border border-[#E6DFD0] font-bold text-[#3C4BB4]">
            Enter
          </span>
          <span>kiểm tra đáp án</span>
          <span>·</span>
          <span className="px-1.5 py-0.5 rounded bg-white border border-[#E6DFD0] font-bold text-[#3C4BB4]">
            Enter
          </span>
          <span>lần nữa để sang từ tiếp theo</span>
        </div>
      )}
    </div>
  );
}
