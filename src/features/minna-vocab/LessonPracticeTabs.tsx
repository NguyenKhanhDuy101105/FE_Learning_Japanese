"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Layers,
  Puzzle,
  ListChecks,
  Keyboard,
  Headphones,
} from "lucide-react";
import { VocabTabKey } from "@/types/vocab.types";

const TABS: {
  key: VocabTabKey;
  label: string;
  mobileLabel?: string;
  activeClass: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    key: "list",
    label: "Danh sách từ",
    mobileLabel: "Từ vựng",
    activeClass: "bg-[#3C4BB4] text-white shadow-xs",
    icon: BookOpen,
  },
  {
    key: "flashcard",
    label: "Flashcard",
    activeClass: "bg-[#CC3A6F] text-white shadow-xs",
    icon: Layers,
  },
  {
    key: "matching",
    label: "Ghép thẻ",
    activeClass: "bg-[#A9540B] text-white shadow-xs",
    icon: Puzzle,
  },
  {
    key: "quiz",
    label: "Trắc nghiệm",
    activeClass: "bg-[#2E7D5B] text-white shadow-xs",
    icon: ListChecks,
  },
  {
    key: "typing",
    label: "Điền từ",
    activeClass: "bg-[#C93A25] text-white shadow-xs",
    icon: Keyboard,
  },
  {
    key: "listening",
    label: "Luyện nghe",
    mobileLabel: "Nghe",
    activeClass: "bg-[#1F6FB5] text-white shadow-xs",
    icon: Headphones,
  },
];

interface LessonPracticeTabsProps {
  activeTab: VocabTabKey;
  totalWords: number;
  onSelectTab: (tab: VocabTabKey) => void;
}

export function LessonPracticeTabs({
  activeTab,
  totalWords,
  onSelectTab,
}: LessonPracticeTabsProps) {
  const navRef = useRef<HTMLElement | null>(null);
  const buttonRefs = useRef<
    Partial<Record<VocabTabKey, HTMLButtonElement | null>>
  >({});
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollEdges = useCallback(() => {
    const el = navRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollEdges();
    window.addEventListener("resize", updateScrollEdges);
    return () => window.removeEventListener("resize", updateScrollEdges);
  }, [updateScrollEdges, totalWords]);

  useEffect(() => {
    const activeBtn = buttonRefs.current[activeTab];
    if (!activeBtn) return;
    activeBtn.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
    const timer = setTimeout(updateScrollEdges, 320);
    return () => clearTimeout(timer);
  }, [activeTab, updateScrollEdges]);

  return (
    <div className="relative rounded-xl sm:rounded-2xl bg-white/95 backdrop-blur-md border border-[#E6DFD0] shadow-sm overflow-hidden">
      {/* Hiệu ứng mờ báo hiệu cuộn trái/phải trên mobile */}
      {canScrollLeft && (
        <div
          aria-hidden="true"
          className="md:hidden pointer-events-none absolute inset-y-0 left-0 w-7 z-10 bg-linear-to-r from-white via-white/85 to-transparent"
        />
      )}
      {canScrollRight && (
        <div
          aria-hidden="true"
          className="md:hidden pointer-events-none absolute inset-y-0 right-0 w-8 z-10 bg-linear-to-l from-white via-white/85 to-transparent"
        />
      )}

      <nav
        ref={navRef}
        onScroll={updateScrollEdges}
        aria-label="Chế độ học và ôn tập từ vựng"
        className="p-1 sm:p-1.5 flex items-center gap-1 overflow-x-auto snap-x snap-mandatory crollbar-none [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-6 md:gap-1.5 md:overflow-visible"
      >
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.key;

          return (
            <button
              key={t.key}
              ref={(el) => {
                buttonRefs.current[t.key] = el;
              }}
              type="button"
              onClick={() => onSelectTab(t.key)}
              className={`snap-center shrink-0 md:shrink flex items-center justify-center gap-1.5 px-3 py-2 md:px-2 md:py-2 rounded-lg sm:rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                active
                  ? t.activeClass
                  : "text-[#506078] hover:bg-[#FAF6EE] hover:text-[#1F2233]"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="md:hidden">
                {t.key === "list"
                  ? `${t.mobileLabel ?? t.label} (${totalWords})`
                  : (t.mobileLabel ?? t.label)}
              </span>
              <span className="hidden md:inline truncate">
                {t.key === "list" ? `${t.label} (${totalWords})` : t.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
