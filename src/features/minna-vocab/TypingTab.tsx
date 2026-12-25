"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import * as wanakana from "wanakana";
import {
  CheckCircle2,
  XCircle,
  Volume2,
  RotateCcw,
  Keyboard,
  AlertTriangle,
} from "lucide-react";
import { VocabItem } from "@/types/vocab.types";
import { speakJapaneseText } from "@/utils/speech";

interface TypingTabProps {
  items: VocabItem[];
  onSpeak?: (item: VocabItem) => void;
}

type InputMode = "hira" | "kata" | "off";
type SessionMode = "all" | "wrong_only";

interface MistakeRecord {
  item: VocabItem;
  userAnswer: string;
}

const INPUT_MODE_OPTIONS: {
  key: InputMode;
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
    placeholder: "Gõ Romaji tự chuyển sang Hiragana (VD: ikimasu)...",
  },
  {
    key: "kata",
    prefix: "ア",
    label: "Kata",
    shortcut: "Alt+2",
    placeholder: "Gõ Romaji tự chuyển sang Katakana (VD: basu)...",
  },
  {
    key: "off",
    prefix: "A",
    label: "Tắt",
    shortcut: "Alt+3",
    placeholder: "Nhập trực tiếp bằng bộ gõ máy tính (Kanji / Kana)...",
  },
];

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

function convertRomajiChunk(
  rawValue: string,
  cursorPos: number,
  mode: InputMode,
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

export function TypingTab({ items, onSpeak }: TypingTabProps) {
  const [sessionMode, setSessionMode] = useState<SessionMode>("all");
  const [shuffledItems, setShuffledItems] = useState<VocabItem[]>(() =>
    shuffleArray(items || []),
  );
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState("");
  const [inputMode, setInputMode] = useState<InputMode>("hira");
  const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle");
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [mistakes, setMistakes] = useState<Record<string, MistakeRecord>>({});
  const [isFinished, setIsFinished] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const inputModeRef = useRef<InputMode>(inputMode);

  useEffect(() => {
    inputModeRef.current = inputMode;
  }, [inputMode]);

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(timer);
  }, []);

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

  const selectInputMode = useCallback((nextMode: InputMode) => {
    const prevMode = inputModeRef.current;

    setInput((prev) => {
      if (!prev) return prev;
      if (prevMode === "hira" && /[nN]$/.test(prev)) {
        return prev.replace(/[nN]$/, "ん");
      }
      if (prevMode === "kata" && /[nN]$/.test(prev)) {
        return prev.replace(/[nN]$/, "ン");
      }
      return prev;
    });

    setInputMode(nextMode);
    setTimeout(() => inputRef.current?.focus(), 0);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "1") {
        e.preventDefault();
        selectInputMode("hira");
      } else if (e.key === "2") {
        e.preventDefault();
        selectInputMode("kata");
      } else if (e.key === "3") {
        e.preventDefault();
        selectInputMode("off");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectInputMode]);

  if (shuffledItems.length === 0) return null;

  const total = shuffledItems.length;
  const current = shuffledItems[index];
  const mistakeList = Object.values(mistakes);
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

    setInput(nextValue);

    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (el && document.activeElement === el) {
        el.setSelectionRange(nextCursor, nextCursor);
      }
    });
  };

  const handleNext = () => {
    if (index + 1 >= total) {
      setIsFinished(true);
      return;
    }

    const nextIdx = index + 1;
    setStatus("idle");
    setInput("");
    setIndex(nextIdx);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (status !== "idle") {
      handleNext();
      return;
    }

    let finalized = input;
    if (inputMode === "hira" && /[nN]$/.test(finalized)) {
      finalized = finalized.replace(/[nN]$/, "ん");
    } else if (inputMode === "kata" && /[nN]$/.test(finalized)) {
      finalized = finalized.replace(/[nN]$/, "ン");
    }

    const trimmed = finalized.trim();
    if (!trimmed) return;

    setInput(finalized);

    const normalizedHira = wanakana.toHiragana(trimmed);
    const normalizedKata = wanakana.toKatakana(trimmed);
    const targetHira = wanakana.toHiragana(current.hiragana);
    const targetKata = wanakana.toKatakana(current.hiragana);

    const ok =
      trimmed === current.hiragana ||
      trimmed === current.kanji ||
      normalizedHira === targetHira ||
      normalizedKata === targetKata;

    const key = getItemKey(current);

    if (ok) {
      setStatus("correct");
      setCorrectCount((prev) => prev + 1);
      // Nếu đang ôn lại câu sai và đã gõ đúng thì loại khỏi danh sách sai
      if (sessionMode === "wrong_only") {
        setMistakes((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
      }
    } else {
      setStatus("wrong");
      setWrongCount((prev) => prev + 1);
      setMistakes((prev) => ({
        ...prev,
        [key]: { item: current, userAnswer: trimmed },
      }));
    }
    speakWord(current);
  };

  const startSession = (mode: SessionMode, sourceItems: VocabItem[]) => {
    if (sourceItems.length === 0) return;
    setSessionMode(mode);
    setShuffledItems(shuffleArray(sourceItems));
    setIndex(0);
    setInput("");
    setStatus("idle");
    setCorrectCount(0);
    setWrongCount(0);
    setIsFinished(false);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleRestartAll = () => {
    setMistakes({});
    startSession("all", items || []);
  };

  const handleRetryWrongOnly = () => {
    const wrongItems = mistakeList.map((m) => m.item);
    startSession("wrong_only", wrongItems);
  };

  if (isFinished) {
    const accuracy =
      correctCount + wrongCount > 0
        ? Math.round((correctCount / (correctCount + wrongCount)) * 100)
        : 100;

    return (
      <div className="rounded-3xl bg-[#FDEBE7]/60 border border-[#F4C5BD] p-4 sm:p-7 shadow-2xs">
        <div className="max-w-xl mx-auto">
          <div className="bg-white rounded-3xl border border-[#F4C5BD] p-6 sm:p-8 shadow-2xs text-center space-y-6">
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
                  : "Hoàn thành luyện điền từ"}
              </h3>
              <p className="text-xs font-medium text-[#506078]">
                Bạn đã hoàn thành {total} từ vựng của lượt luyện tập này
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

            {mistakeList.length > 0 && (
              <div className="text-left rounded-2xl border border-[#F4C5BD] bg-[#FAF6EE]/70 p-4 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#8F2615]">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Từ cần ôn lại ({mistakeList.length})</span>
                </div>
                <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                  {mistakeList.map(({ item, userAnswer }) => (
                    <div
                      key={getItemKey(item)}
                      className="flex items-center justify-between gap-2 rounded-xl bg-white border border-[#E6DFD0] px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-[#1F2233] truncate">
                          {item.meaning}
                        </div>
                        <div className="text-[#C93A25] truncate">
                          Bạn gõ:{" "}
                          <span className="font-mono">{userAnswer}</span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-extrabold text-[#2E7D5B] font-jp">
                          {item.hiragana}
                        </div>
                        {item.kanji && (
                          <div className="text-[11px] text-[#506078] font-jp">
                            {item.kanji}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
              {mistakeList.length > 0 && (
                <button
                  type="button"
                  onClick={handleRetryWrongOnly}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#C93A25] hover:bg-[#A62D1B] text-white text-sm font-bold shadow-2xs transition cursor-pointer"
                >
                  <AlertTriangle className="w-4 h-4" />
                  <span>Làm lại câu sai ({mistakeList.length})</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleRestartAll}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#3C4BB4] hover:bg-[#232C73] text-white text-sm font-bold shadow-2xs transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Ôn tập lại tất cả</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const progress = Math.round(((index + 1) / total) * 100);

  return (
    <div className="rounded-3xl bg-[#FDEBE7]/60 border border-[#F4C5BD] p-4 sm:p-7 shadow-2xs">
      <div className="max-w-xl mx-auto space-y-4 text-center">
        <div className="flex items-center gap-3">
          <span className="text-xs font-extrabold text-[#C93A25] whitespace-nowrap">
            Từ {index + 1} / {total}
          </span>
          <div className="flex-1 h-2 bg-white/85 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#C93A25] rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          {sessionMode === "wrong_only" && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#C93A25] text-white text-[11px] font-bold whitespace-nowrap">
              Ôn câu sai
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => speakWord(current)}
          title="Nhấn để nghe gợi ý phát âm"
          className="w-full relative overflow-hidden rounded-3xl bg-white border-2 border-[#F4C5BD] hover:border-[#C93A25] p-6 sm:p-8 shadow-2xs space-y-2 transition cursor-pointer group"
        >
          <span className="absolute top-3.5 right-3.5 z-10 w-8 h-8 rounded-full bg-[#E4F1FB] group-hover:bg-[#CBE4F7] text-[#1F6FB5] flex items-center justify-center transition">
            <Volume2 className="w-4 h-4" />
          </span>

          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute -bottom-4 right-5 text-[92px] font-extrabold text-[#FDEBE7]/85 leading-none"
          >
            書
          </div>

          <div className="relative z-10 text-xs font-semibold text-[#506078]">
            Nhập tiếng Nhật cho nghĩa sau
          </div>
          <div className="relative z-10 text-2xl sm:text-4xl font-extrabold text-[#232C73]">
            {current.meaning}
          </div>
        </button>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex justify-center">
            <div
              role="group"
              aria-label="Chế độ bàn phím tiếng Nhật"
              className="inline-flex flex-wrap justify-center items-center gap-1 sm:gap-1.5 rounded-2xl sm:rounded-full bg-[#FAF6EE] border border-[#E6DFD0] px-2 py-1.5 sm:px-2.5 shadow-2xs"
            >
              <Keyboard className="w-4 h-4 text-[#506078] ml-1 mr-0.5 shrink-0" />

              {INPUT_MODE_OPTIONS.map((opt) => {
                const active = inputMode === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => selectInputMode(opt.key)}
                    className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-xs font-extrabold transition cursor-pointer ${
                      active
                        ? "bg-[#3C4BB4] text-white shadow-2xs"
                        : "text-[#1F2233] hover:bg-white/80"
                    }`}
                  >
                    <span>
                      {opt.prefix} {opt.label}
                    </span>
                    <span
                      className={`hidden sm:inline px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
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
          </div>

          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={handleInputChange}
            placeholder={activeModeMeta.placeholder}
            className={`w-full text-center text-base sm:text-lg font-medium px-4 py-3 rounded-2xl border-2 outline-none shadow-2xs text-[#1F2233] placeholder:text-[#506078]/60 ${
              status === "correct"
                ? "border-[#2E7D5B] bg-[#E6F4EC] text-[#1F5A41]"
                : status === "wrong"
                  ? "border-[#C93A25] bg-white text-[#8F2615] ring-2 ring-[#C93A25]/20"
                  : "border-[#F4C5BD] bg-white focus:border-[#3C4BB4]"
            }`}
          />

          {status === "correct" && (
            <div className="text-sm font-bold text-[#2E7D5B]">
              Chính xác! ({current.hiragana}{" "}
              {current.kanji && `- ${current.kanji}`}) — Nhấn Enter để tiếp tục.
            </div>
          )}
          {status === "wrong" && (
            <div className="text-sm font-medium text-[#C93A25]">
              Đáp án đúng:{" "}
              <span className="font-bold">
                {current.hiragana} {current.kanji && `(${current.kanji})`}
              </span>
            </div>
          )}

          <button
            type="submit"
            className="px-8 py-2.5 rounded-xl bg-[#3C4BB4] hover:bg-[#232C73] text-white text-sm font-bold inline-flex items-center gap-2 shadow-2xs cursor-pointer transition"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {status === "idle"
                ? "Kiểm tra (Enter)"
                : index + 1 >= total
                  ? "Xem kết quả (Enter)"
                  : "Từ tiếp theo (Enter)"}
            </span>
          </button>

          <div className="text-[11px] text-[#506078]">
            <span className="px-1.5 py-0.5 rounded bg-white border border-[#F4C5BD] font-semibold text-[#C93A25]">
              Enter
            </span>{" "}
            để kiểm tra đáp án
          </div>
        </form>
      </div>
    </div>
  );
}
