"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Volume2,
  Languages,
} from "lucide-react";
import { VocabItem } from "@/types/vocab.types";
import {
  MEMORY_STATUS_CONFIG,
  VocabMemoryStatus,
} from "@/features/minna-vocab/VocabCard";

interface FlashcardTabProps {
  items: VocabItem[];
  level: string;
  showKanji: boolean;
  onSpeak: (item: VocabItem) => void;
  statusMap?: Record<string, VocabMemoryStatus>;
  onUpdateStatus?: (item: VocabItem, status: VocabMemoryStatus) => void;
}

function renderHighlightedSentence(
  sentence: string,
  keywords: (string | undefined | null)[],
  highlightClassName: string,
) {
  const cleanedKeywords = Array.from(
    new Set(
      keywords
        .filter((kw): kw is string => Boolean(kw))
        .map((kw) => kw.replace(/^[~〜・]+|[~〜・]+$/g, "").trim())
        .filter((kw) => kw.length > 0),
    ),
  ).sort((a, b) => b.length - a.length);

  if (cleanedKeywords.length === 0) return sentence;

  const escaped = cleanedKeywords.map((kw) =>
    kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
  );
  const regex = new RegExp(`(${escaped.join("|")})`, "g");
  const parts = sentence.split(regex);

  return parts.map((part, idx) =>
    cleanedKeywords.includes(part) ? (
      <span key={idx} className={highlightClassName}>
        {part}
      </span>
    ) : (
      <span key={idx}>{part}</span>
    ),
  );
}

export function FlashcardTab({
  items,
  level,
  showKanji,
  onSpeak,
  statusMap,
  onUpdateStatus,
}: FlashcardTabProps) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [disableAnim, setDisableAnim] = useState(false);
  const [showExHiragana, setShowExHiragana] = useState(false);
  const [showExMeaning, setShowExMeaning] = useState(false);
  const hasSpokenInitialRef = useRef(false);

  const safeIndex = items.length > 0 ? Math.min(index, items.length - 1) : 0;
  const current = items[safeIndex];

  useEffect(() => {
    if (items.length > 0 && !hasSpokenInitialRef.current) {
      hasSpokenInitialRef.current = true;
      onSpeak(items[0]);
    }
  }, [items, onSpeak]);

  const speakExample = useCallback((item: VocabItem) => {
    const textToSpeak = item.exampleReading || item.exampleJp;
    if (!textToSpeak) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(textToSpeak);
    utter.lang = "ja-JP";
    window.speechSynthesis.speak(utter);
  }, []);

  const handleFlip = useCallback(() => {
    if (!current) return;
    const nextFlipped = !flipped;
    setFlipped(nextFlipped);

    if (nextFlipped) {
      onSpeak(current);
    }
  }, [current, flipped, onSpeak]);

  const goTo = useCallback(
    (nextIdx: number) => {
      if (items.length === 0) return;
      const resolvedIdx = (nextIdx + items.length) % items.length;

      setDisableAnim(true);
      setFlipped(false);
      setShowExHiragana(false);
      setShowExMeaning(false);
      setIndex(resolvedIdx);

      onSpeak(items[resolvedIdx]);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => setDisableAnim(false));
      });
    },
    [items, onSpeak],
  );

  const handleRateStatus = useCallback(
    (nextStatus: VocabMemoryStatus) => {
      if (!current || !onUpdateStatus) return;
      onUpdateStatus(current, nextStatus);
      if (items.length > 1) {
        goTo(safeIndex + 1);
      } else {
        setFlipped(false);
      }
    },
    [current, onUpdateStatus, items.length, goTo, safeIndex],
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }

      if (e.code === "Space") {
        e.preventDefault();
        handleFlip();
      } else if (e.code === "ArrowLeft") {
        goTo(safeIndex - 1);
      } else if (e.code === "ArrowRight") {
        goTo(safeIndex + 1);
      } else if (flipped && onUpdateStatus) {
        if (e.key === "1") {
          e.preventDefault();
          handleRateStatus("unlearned");
        } else if (e.key === "2") {
          e.preventDefault();
          handleRateStatus("learning");
        } else if (e.key === "3") {
          e.preventDefault();
          handleRateStatus("mastered");
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleFlip, goTo, safeIndex, flipped, onUpdateStatus, handleRateStatus]);

  if (!current) return null;

  const progress = Math.round(((safeIndex + 1) / items.length) * 100);
  const hasExample = Boolean(current.exampleJp);
  const vocabKey = `minna_${String(current.lesson).padStart(2, "0")}_${current.id}`;
  const currentStatus = statusMap?.[vocabKey];
  const currentStatusMeta = currentStatus
    ? MEMORY_STATUS_CONFIG[currentStatus]
    : null;

  const showRatingColumn = Boolean(flipped && onUpdateStatus);

  const renderExampleToolbar = () => {
    if (!hasExample) return null;

    return (
      <div
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        className="flex items-center gap-1.5 shrink-0"
      >
        {current.exampleReading && (
          <button
            type="button"
            onClick={() => setShowExHiragana((prev) => !prev)}
            title="Hiện/ẩn Hiragana ví dụ"
            className={`h-7 px-2 rounded-lg border text-xs font-extrabold transition cursor-pointer ${
              showExHiragana
                ? "bg-[#CC3A6F] border-[#CC3A6F] text-white shadow-2xs"
                : "bg-[#FAF6EE] border-[#E6DFD0] text-[#506078] hover:border-[#CC3A6F] hover:text-[#CC3A6F]"
            }`}
          >
            あ
          </button>
        )}

        <button
          type="button"
          onClick={() => speakExample(current)}
          title="Đọc câu ví dụ"
          className="h-7 px-2 rounded-lg bg-[#E4F1FB] hover:bg-[#CBE4F7] border border-[#B6D8F2] text-[#1F6FB5] text-xs font-extrabold inline-flex items-center gap-1 transition cursor-pointer"
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Ví dụ</span>
        </button>

        {current.exampleMeaning && (
          <button
            type="button"
            onClick={() => setShowExMeaning((prev) => !prev)}
            title="Hiện/ẩn nghĩa tiếng Việt ví dụ"
            className={`h-7 px-2 rounded-lg border text-xs font-extrabold inline-flex items-center gap-1 transition cursor-pointer ${
              showExMeaning
                ? "bg-[#3C4BB4] border-[#3C4BB4] text-white shadow-2xs"
                : "bg-[#FAF6EE] border-[#E6DFD0] text-[#506078] hover:border-[#3C4BB4] hover:text-[#3C4BB4]"
            }`}
          >
            <Languages className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Dịch</span>
          </button>
        )}
      </div>
    );
  };

  const renderExampleBox = (variant: "front" | "back") => {
    if (!hasExample || !current.exampleJp) return null;

    const boxCls =
      variant === "front"
        ? "bg-[#FAF6EE]/95 border-[#F5C2D5]"
        : "bg-[#FAF6EE]/95 border-[#F4C5BD]";

    return (
      <div
        onClick={(e) => {
          e.stopPropagation();
          speakExample(current);
        }}
        onPointerDown={(e) => e.stopPropagation()}
        className={`w-full max-w-md rounded-2xl border px-3.5 py-2 text-center space-y-1 max-h-28 overflow-y-auto transition hover:border-[#3C4BB4]/60 ${boxCls}`}
      >
        <div className="text-sm font-extrabold text-[#1F2233] leading-snug">
          {renderHighlightedSentence(
            current.exampleJp,
            [current.kanji, current.hiragana],
            "text-[#CC3A6F] underline decoration-[#F5C2D5] decoration-2 underline-offset-4",
          )}
        </div>

        {showExHiragana && current.exampleReading && (
          <div className="text-xs font-semibold text-[#506078] leading-snug">
            {renderHighlightedSentence(
              current.exampleReading,
              [current.hiragana],
              "text-[#CC3A6F] font-extrabold",
            )}
          </div>
        )}

        {showExMeaning && current.exampleMeaning && (
          <div className="text-xs font-bold text-[#3C4BB4] leading-snug pt-1 border-t border-[#E6DFD0]/90">
            {current.exampleMeaning}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="rounded-3xl bg-[#FDEAF1]/60 border border-[#F5C2D5] p-4 sm:p-5 shadow-2xs">
      <div
        className={`mx-auto space-y-3.5 transition-all ${
          showRatingColumn ? "max-w-3xl" : "max-w-xl"
        }`}
      >
        <div className="flex items-center gap-3">
          <span className="text-xs sm:text-sm font-extrabold text-[#CC3A6F] whitespace-nowrap">
            Thẻ {safeIndex + 1} / {items.length}
          </span>
          <div className="flex-1 h-2 bg-white/85 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#CC3A6F] rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div
          className={
            showRatingColumn
              ? "grid grid-cols-1 lg:grid-cols-[1fr_176px] gap-3.5 items-center"
              : ""
          }
        >
          <div className="relative pt-0.5 pb-3">
            <div
              aria-hidden="true"
              className="absolute inset-x-8 bottom-0.5 h-20 rounded-3xl bg-[#E4F1FB] border border-[#B6D8F2] rotate-1"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-4 bottom-2 h-20 rounded-3xl bg-[#FFF1D6] border border-[#E8C98E] -rotate-1"
            />

            <div
              onClick={handleFlip}
              style={{ perspective: "1200px" }}
              className="relative h-88 sm:h-96 w-full cursor-pointer select-none group"
            >
              <div
                style={{
                  transformStyle: "preserve-3d",
                  transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
                }}
                className={`relative w-full h-full ${
                  disableAnim
                    ? ""
                    : "transition-transform duration-500 ease-out"
                }`}
              >
                <div
                  style={{ backfaceVisibility: "hidden" }}
                  className={`absolute inset-0 overflow-hidden bg-white rounded-3xl border-2 border-[#F5C2D5] group-hover:border-[#CC3A6F] shadow-xs p-5 sm:p-6 flex flex-col items-center justify-between text-center transition-colors ${
                    flipped ? "pointer-events-none" : "pointer-events-auto"
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute -bottom-4 right-3 text-[110px] font-extrabold text-[#FDEAF1] leading-none"
                  >
                    語
                  </div>

                  <div className="w-full flex items-center justify-between gap-2 relative z-10">
                    {currentStatusMeta ? (
                      <span
                        className={`px-3 py-0.5 rounded-full border text-xs font-extrabold ${currentStatusMeta.pillClass}`}
                      >
                        {currentStatusMeta.label}
                      </span>
                    ) : (
                      <span className="px-3 py-0.5 rounded-full bg-[#FDEAF1] text-[#CC3A6F] text-xs font-extrabold tracking-wide uppercase">
                        TỪ VỰNG · {level}
                      </span>
                    )}
                    {renderExampleToolbar()}
                  </div>

                  <div className="relative z-10 w-full my-auto py-1 flex flex-col items-center space-y-2.5">
                    <div className="space-y-1">
                      <div className="text-4xl sm:text-5xl font-extrabold text-[#232C73] tracking-tight">
                        {showKanji && current.kanji
                          ? current.kanji
                          : current.hiragana}
                      </div>
                      {showKanji && current.kanji && (
                        <div className="text-lg sm:text-xl font-bold text-[#CC3A6F]">
                          {current.hiragana}
                        </div>
                      )}
                    </div>

                    {renderExampleBox("front")}
                  </div>

                  <div className="relative z-10 text-xs font-medium text-[#506078] flex items-center justify-center gap-1.5">
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Nhấn vào thẻ để xem nghĩa</span>
                  </div>
                </div>

                <div
                  style={{
                    backfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                  }}
                  className={`absolute inset-0 overflow-hidden bg-white rounded-3xl border-2 border-[#F4C5BD] group-hover:border-[#C93A25] shadow-xs p-5 sm:p-6 flex flex-col items-center justify-between text-center transition-colors ${
                    flipped ? "pointer-events-auto" : "pointer-events-none"
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute -bottom-4 right-3 text-[110px] font-extrabold text-[#FDEBE7] leading-none"
                  >
                    意
                  </div>

                  <div className="w-full flex items-center justify-between gap-2 relative z-10">
                    <div className="flex items-center gap-2 min-w-0">
                      {currentStatusMeta ? (
                        <span
                          className={`px-3 py-0.5 rounded-full border text-xs font-extrabold shrink-0 ${currentStatusMeta.pillClass}`}
                        >
                          {currentStatusMeta.label}
                        </span>
                      ) : (
                        <span className="px-3 py-0.5 rounded-full bg-[#FDEBE7] text-[#C93A25] text-xs font-extrabold tracking-wide uppercase shrink-0">
                          NGHĨA TIẾNG VIỆT
                        </span>
                      )}
                      {current.partOfSpeech && (
                        <span className="text-xs font-semibold text-[#506078] truncate">
                          {current.partOfSpeech}
                        </span>
                      )}
                    </div>

                    {renderExampleToolbar()}
                  </div>

                  <div className="relative z-10 w-full my-auto py-1 flex flex-col items-center space-y-2.5">
                    <div className="space-y-1">
                      <div className="text-2xl sm:text-3xl font-extrabold text-[#C93A25] leading-tight">
                        {current.meaning}
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <span className="text-sm font-semibold text-[#506078]">
                          {current.romaji}
                        </span>
                        {current.hanViet && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#FFF1D6] text-xs font-bold text-[#6E3606] uppercase">
                            Hán Việt: {current.hanViet}
                          </span>
                        )}
                      </div>
                    </div>

                    {renderExampleBox("back")}
                  </div>

                  <div className="relative z-10 text-xs font-medium text-[#506078] flex items-center justify-center gap-1.5">
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Nhấn lại để quay về mặt trước</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {showRatingColumn && (
            <div className="rounded-2xl bg-white/85 border border-[#F5C2D5] p-3 flex flex-col justify-between gap-2.5 shadow-2xs">
              <div className="text-xs font-extrabold text-[#232C73] text-center leading-snug">
                Đánh giá mức nhớ
              </div>

              <div className="grid grid-cols-3 lg:grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => handleRateStatus("unlearned")}
                  className="rounded-2xl border border-[#F3C6D3] bg-[#FBECEF] hover:bg-[#F7DCE4] px-3 py-2.5 text-center lg:text-left transition cursor-pointer"
                >
                  <div className="flex items-center justify-center lg:justify-between gap-1.5">
                    <span className="text-xs sm:text-sm font-extrabold text-[#C93A62]">
                      Chưa thuộc
                    </span>
                    <kbd className="hidden lg:inline-flex px-1.5 py-0.5 rounded bg-white/90 border border-[#F3C6D3] text-[10px] font-extrabold text-[#C93A62]">
                      1
                    </kbd>
                  </div>
                  <div className="text-[11px] font-semibold text-[#C93A62]/80 mt-0.5">
                    Hỏi lại sớm
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleRateStatus("learning")}
                  className="rounded-2xl border border-[#F3D9A4] bg-[#FFF5E4] hover:bg-[#FDEBC8] px-3 py-2.5 text-center lg:text-left transition cursor-pointer"
                >
                  <div className="flex items-center justify-center lg:justify-between gap-1.5">
                    <span className="text-xs sm:text-sm font-extrabold text-[#A9540B]">
                      Đang nhớ
                    </span>
                    <kbd className="hidden lg:inline-flex px-1.5 py-0.5 rounded bg-white/90 border border-[#F3D9A4] text-[10px] font-extrabold text-[#A9540B]">
                      2
                    </kbd>
                  </div>
                  <div className="text-[11px] font-semibold text-[#A9540B]/80 mt-0.5">
                    Ôn lại sau vài ngày
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleRateStatus("mastered")}
                  className="rounded-2xl border border-[#2E7D5B] bg-[#2E7D5B] hover:bg-[#236347] px-3 py-2.5 text-center lg:text-left text-white shadow-2xs transition cursor-pointer"
                >
                  <div className="flex items-center justify-center lg:justify-between gap-1.5">
                    <span className="text-xs sm:text-sm font-extrabold">
                      Đã thuộc
                    </span>
                    <kbd className="hidden lg:inline-flex px-1.5 py-0.5 rounded bg-white/20 border border-white/30 text-[10px] font-extrabold text-white">
                      3
                    </kbd>
                  </div>
                  <div className="text-[11px] font-semibold text-white/85 mt-0.5">
                    Ẩn khỏi lượt ôn
                  </div>
                </button>
              </div>

              <div className="lg:hidden text-[11px] font-semibold text-[#506078] flex flex-wrap items-center justify-center gap-2">
                <span>Phím tắt:</span>
                <span>
                  <kbd className="px-1.5 py-0.5 rounded bg-white border border-[#E6DFD0] font-extrabold text-[#1F2233]">
                    1
                  </kbd>{" "}
                  chưa thuộc
                </span>
                <span>
                  <kbd className="px-1.5 py-0.5 rounded bg-white border border-[#E6DFD0] font-extrabold text-[#1F2233]">
                    2
                  </kbd>{" "}
                  đang nhớ
                </span>
                <span>
                  <kbd className="px-1.5 py-0.5 rounded bg-white border border-[#E6DFD0] font-extrabold text-[#1F2233]">
                    3
                  </kbd>{" "}
                  đã thuộc
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => goTo(safeIndex - 1)}
            className="px-4 py-2 rounded-xl border border-[#F5C2D5] bg-white hover:bg-[#FAF6EE] text-[#1F2233] text-sm font-bold flex items-center gap-1.5 shadow-2xs cursor-pointer transition"
          >
            <ChevronLeft className="w-4 h-4" /> Trước
          </button>

          <button
            type="button"
            onClick={() => onSpeak(current)}
            className="px-4 py-2 rounded-xl bg-[#1F6FB5] hover:bg-[#124F82] text-white text-sm font-bold flex items-center gap-1.5 shadow-2xs cursor-pointer transition"
          >
            <Volume2 className="w-4 h-4" /> Nghe
          </button>

          <button
            type="button"
            onClick={() => goTo(safeIndex + 1)}
            className="px-5 py-2 rounded-xl bg-[#3C4BB4] hover:bg-[#232C73] text-white text-sm font-bold flex items-center gap-1.5 shadow-2xs cursor-pointer transition"
          >
            Tiếp <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
