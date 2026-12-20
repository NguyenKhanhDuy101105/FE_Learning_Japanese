"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Volume2, Bookmark, ChevronDown, X, Sun, Check } from "lucide-react";
import { VocabItem } from "@/types/vocab.types";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api-client";
import { showToast } from "@/lib/toast";

export type VocabMemoryStatus = "unlearned" | "learning" | "mastered";

export const MEMORY_STATUS_CONFIG: Record<
  VocabMemoryStatus,
  {
    label: string;
    subtitle: string;
    dotClass: string;
    textClass: string;
    pillClass: string;
    activeRowClass: string;
    iconBgClass: string;
  }
> = {
  unlearned: {
    label: "Chưa thuộc",
    subtitle: "Từ mới hoặc hay quên",
    dotClass: "bg-[#E0537A]",
    textClass: "text-[#C93A62]",
    pillClass: "bg-[#FBECEF] border-[#F3C6D3] text-[#C93A62]",
    activeRowClass: "bg-[#FBECEF] text-[#C93A62]",
    iconBgClass: "bg-[#F5C6D4] text-[#B83B5E]",
  },
  learning: {
    label: "Đang nhớ",
    subtitle: "Nhớ được nhưng chưa chắc",
    dotClass: "bg-[#D9822B]",
    textClass: "text-[#A9540B]",
    pillClass: "bg-[#FFF5E4] border-[#F3D9A4] text-[#A9540B]",
    activeRowClass: "bg-[#FFF5E4] text-[#A9540B]",
    iconBgClass: "bg-[#D9822B] text-white",
  },
  mastered: {
    label: "Đã thuộc",
    subtitle: "Nhớ chắc, có thể bỏ qua khi ôn",
    dotClass: "bg-[#2E7D5B]",
    textClass: "text-[#2E7D5B]",
    pillClass: "bg-[#E8F5EE] border-[#B7DFC9] text-[#2E7D5B]",
    activeRowClass: "bg-[#E8F5EE] text-[#2E7D5B]",
    iconBgClass: "bg-[#2E7D5B] text-white",
  },
};

const STATUS_ORDER: VocabMemoryStatus[] = ["unlearned", "learning", "mastered"];

interface VocabCardProps {
  item: VocabItem;
  index: number;
  showKanji: boolean;
  isActive: boolean;
  badgeBg: string;
  onSpeak: (item: VocabItem) => void;
  cardRef?: (el: HTMLDivElement | null) => void;
  status?: VocabMemoryStatus;
  onChangeStatus?: (nextStatus: VocabMemoryStatus) => void;
  showLessonBadge?: boolean;
  selectable?: boolean;
  selected?: boolean;
  onToggleSelect?: () => void;
}

export function VocabCard({
  item,
  index,
  showKanji,
  isActive,
  badgeBg,
  onSpeak,
  cardRef,
  status,
  onChangeStatus,
  showLessonBadge = false,
  selectable = false,
  selected = false,
  onToggleSelect,
}: VocabCardProps) {
  const { user, savedVocabKeys, toggleSaveVocab } = useAuth();
  const [saving, setSaving] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{
    top: number;
    left: number;
    openUpward: boolean;
  } | null>(null);

  const triggerBtnRef = useRef<HTMLButtonElement | null>(null);
  const menuPortalRef = useRef<HTMLDivElement | null>(null);

  const vocabKey = `minna_${String(item.lesson).padStart(2, "0")}_${item.id}`;
  const isSaved = savedVocabKeys.has(vocabKey);

  const watermarkChar =
    (showKanji && item.kanji
      ? item.kanji.replace(/[~〜・]/g, "")[0]
      : item.hiragana.replace(/[~〜・]/g, "")[0]) || "語";

  const statusMeta = status ? MEMORY_STATUS_CONFIG[status] : null;
  const hasFooterRow = Boolean(
    statusMeta || showLessonBadge || item.partOfSpeech,
  );

  const updateMenuPosition = useCallback(() => {
    const btn = triggerBtnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const menuHeight = 196;
    const menuWidth = 216;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < menuHeight && rect.top > menuHeight;

    const clampedLeft = Math.min(
      Math.max(8, rect.left),
      window.innerWidth - menuWidth - 8,
    );

    setMenuPos({
      top: openUpward ? rect.top - 6 : rect.bottom + 6,
      left: clampedLeft,
      openUpward,
    });
  }, []);

  useLayoutEffect(() => {
    if (!menuOpen) return;
    updateMenuPosition();
  }, [menuOpen, updateMenuPosition]);

  useEffect(() => {
    if (!menuOpen) return;

    const handleOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (
        triggerBtnRef.current?.contains(target) ||
        menuPortalRef.current?.contains(target)
      ) {
        return;
      }
      setMenuOpen(false);
    };

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };

    const handleScrollOrResize = () => updateMenuPosition();

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleEsc);
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);

    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleEsc);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [menuOpen, updateMenuPosition]);

  const handleToggleSave = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (saving) return;

    if (!user) {
      showToast.info("Vui lòng đăng nhập để lưu từ vựng.");
      await toggleSaveVocab({
        vocabularyId: item.id,
        vocabKey,
        level: item.lesson <= 25 ? "N5" : "N4",
        lesson: item.lesson,
        word: item.kanji || item.hiragana,
        reading: item.hiragana,
        meaning: item.meaning,
      });
      return;
    }

    setSaving(true);
    try {
      const saved = await toggleSaveVocab({
        vocabularyId: item.id,
        vocabKey,
        level: item.lesson <= 25 ? "N5" : "N4",
        lesson: item.lesson,
        word: item.kanji || item.hiragana,
        reading: item.hiragana,
        meaning: item.meaning,
      });
      if (saved) {
        showToast.success(`Đã lưu "${item.hiragana}" vào kho từ vựng.`);
      } else {
        showToast.info(`Đã bỏ lưu "${item.hiragana}".`);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        showToast.error(err.message);
      } else {
        showToast.error("Không thể cập nhật trạng thái lưu từ vựng.");
      }
    } finally {
      setSaving(false);
    }
  };

  const renderStatusIcon = (st: VocabMemoryStatus) => {
    if (st === "unlearned") return <X className="w-3.5 h-3.5" />;
    if (st === "learning") return <Sun className="w-3.5 h-3.5" />;
    return <Check className="w-3.5 h-3.5" />;
  };

  return (
    <div
      ref={cardRef}
      onClick={() => {
        if (selectable && onToggleSelect) {
          onToggleSelect();
          return;
        }
        onSpeak(item);
      }}
      className={`group relative h-full flex flex-col justify-between overflow-hidden rounded-2xl border bg-white pt-3.5 px-3.5 pb-3 cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-md ${
        selected
          ? "border-[#3C4BB4] ring-2 ring-[#3C4BB4]/25 bg-[#F7F8FE]"
          : isActive
            ? "border-[#3C4BB4] ring-2 ring-[#3C4BB4]/25 bg-[#F7F8FE]"
            : "border-[#E6DFD0] hover:border-[#3C4BB4]"
      }`}
    >
      <span
        className={`absolute top-0 left-0 z-20 min-w-7 h-6 px-1.5 rounded-br-xl ${badgeBg} text-white text-[11px] font-extrabold flex items-center justify-center`}
      >
        {index + 1}
      </span>

      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden rounded-2xl"
      >
        <span className="absolute right-2 bottom-2 text-[54px] font-black leading-none text-[#ECEEFB]/85 transition-transform duration-300 group-hover:scale-110">
          {watermarkChar}
        </span>
      </div>

      <div className="relative z-10 pl-4 flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="text-[21px] font-extrabold text-[#1F2233] leading-tight tracking-tight wrap-break">
            {item.hiragana}
          </div>

          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 min-h-5">
            {showKanji && item.kanji && (
              <span className="text-sm font-extrabold text-[#C93A25]">
                {item.kanji}
              </span>
            )}
            <span className="text-xs font-medium text-[#506078]/85 truncate">
              {item.romaji}
            </span>
          </div>
        </div>

        <div className="flex flex-col items-center gap-1 shrink-0">
          <button
            type="button"
            title="Nghe phát âm"
            onClick={(e) => {
              e.stopPropagation();
              onSpeak(item);
            }}
            className={`w-7.5 h-7.5 rounded-full flex items-center justify-center transition cursor-pointer ${
              isActive
                ? "bg-[#1F6FB5] text-white shadow-2xs"
                : "bg-[#E4F1FB] hover:bg-[#CBE4F7] text-[#1F6FB5]"
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
          </button>

          {selectable ? (
            <button
              type="button"
              aria-label={selected ? "Bỏ chọn từ vựng" : "Chọn từ vựng"}
              onClick={(e) => {
                e.stopPropagation();
                onToggleSelect?.();
              }}
              className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center transition cursor-pointer ${
                selected
                  ? "bg-[#3C4BB4] border-[#3C4BB4] text-white shadow-2xs"
                  : "bg-white border-[#D8DFF8] hover:border-[#3C4BB4] text-transparent"
              }`}
            >
              <Check className="w-3.5 h-3.5 stroke-3" />
            </button>
          ) : (
            <button
              type="button"
              title={isSaved ? "Bỏ lưu từ vựng" : "Lưu từ vựng"}
              disabled={saving}
              onClick={handleToggleSave}
              className={`w-7.5 h-7.5 rounded-full flex items-center justify-center transition cursor-pointer disabled:opacity-50 ${
                isSaved
                  ? "bg-[#FFF1D6] text-[#C87412]"
                  : "bg-[#FAF6EE] hover:bg-[#FFF1D6]/80 text-[#506078] hover:text-[#A9540B]"
              }`}
            >
              <Bookmark
                className={`w-3.5 h-3.5 ${isSaved ? "fill-[#C87412]" : ""}`}
              />
            </button>
          )}
        </div>
      </div>

      <div className="relative z-10 mt-2 pt-2 border-t border-[#E6DFD0]/90 flex flex-col justify-between flex-1 gap-2.5">
        <div className="text-[13px] font-bold text-[#1F2233] leading-snug">
          {item.meaning}
        </div>

        {hasFooterRow && (
          <div className="flex items-center justify-between gap-1.5 pt-0.5 flex-nowrap">
            {statusMeta && status ? (
              <button
                ref={triggerBtnRef}
                type="button"
                aria-expanded={menuOpen}
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen((prev) => !prev);
                }}
                title="Đổi trạng thái ghi nhớ"
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-[11px] font-extrabold whitespace-nowrap shrink-0 transition cursor-pointer ${statusMeta.pillClass}`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusMeta.dotClass}`}
                />
                <span>{statusMeta.label}</span>
                <ChevronDown
                  className={`w-3 h-3 shrink-0 opacity-80 transition-transform duration-150 ${
                    menuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-1 min-w-0 ml-auto">
              {showLessonBadge && (
                <Link
                  href={`/minna/vocab/${item.lesson}`}
                  onClick={(e) => e.stopPropagation()}
                  className="px-1.5 py-0.5 rounded-md bg-[#ECEEFB] hover:bg-[#DCE1F9] text-[#3C4BB4] text-[10px] font-extrabold whitespace-nowrap shrink-0 transition"
                >
                  Bài {item.lesson}
                </Link>
              )}

              {item.partOfSpeech && (
                <span
                  title={item.partOfSpeech}
                  className="px-1.5 py-0.5 rounded-md bg-[#FBECEF] text-[#B83B5E] text-[10px] font-extrabold tracking-wide truncate min-w-0"
                >
                  {item.partOfSpeech}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {menuOpen &&
        menuPos &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuPortalRef}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "fixed",
              top: menuPos.top,
              left: menuPos.left,
              transform: menuPos.openUpward ? "translateY(-100%)" : "none",
            }}
            className="w-54 z-999 rounded-2xl bg-white border border-[#E6DFD0] shadow-xl p-2 space-y-1"
          >
            <div className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#506078]">
              Đánh dấu từ này là
            </div>

            {STATUS_ORDER.map((stKey) => {
              const opt = MEMORY_STATUS_CONFIG[stKey];
              const isCurrent = status === stKey;
              return (
                <button
                  key={stKey}
                  type="button"
                  onClick={() => {
                    onChangeStatus?.(stKey);
                    setMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition cursor-pointer ${
                    isCurrent
                      ? opt.activeRowClass
                      : "text-[#1F2233] hover:bg-[#FAF6EE]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${opt.iconBgClass}`}
                    >
                      {renderStatusIcon(stKey)}
                    </span>
                    <span>{opt.label}</span>
                  </span>
                  {isCurrent && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </div>
  );
}
