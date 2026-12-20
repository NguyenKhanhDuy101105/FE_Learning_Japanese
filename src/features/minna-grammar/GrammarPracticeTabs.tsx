"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  BookOpen,
  PenLine,
  Shuffle,
  Languages,
  ArrowLeftRight,
} from "lucide-react";

export type GrammarTabKey =
  | "THEORY"
  | "CUE_WRITING"
  | "REORDER"
  | "TRANSLATE_VI_JP"
  | "TRANSLATE_JP_VI";

const TABS: {
  id: GrammarTabKey;
  label: string;
  mobileLabel?: string;
  activeClass: string;
  badgeClass: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "THEORY",
    label: "Lý thuyết",
    activeClass: "bg-[#3C4BB4] text-white shadow-xs",
    badgeClass: "bg-white/20 text-white",
    icon: BookOpen,
  },
  {
    id: "CUE_WRITING",
    label: "Viết câu gợi ý",
    mobileLabel: "Viết câu",
    activeClass: "bg-[#CC3A6F] text-white shadow-xs",
    badgeClass: "bg-white/20 text-white",
    icon: PenLine,
  },
  {
    id: "REORDER",
    label: "Sắp xếp câu",
    mobileLabel: "Sắp xếp",
    activeClass: "bg-[#A9540B] text-white shadow-xs",
    badgeClass: "bg-white/20 text-white",
    icon: Shuffle,
  },
  {
    id: "TRANSLATE_VI_JP",
    label: "Dịch Việt – Nhật",
    mobileLabel: "Việt – Nhật",
    activeClass: "bg-[#2E7D5B] text-white shadow-xs",
    badgeClass: "bg-white/20 text-white",
    icon: Languages,
  },
  {
    id: "TRANSLATE_JP_VI",
    label: "Dịch Nhật – Việt",
    mobileLabel: "Nhật – Việt",
    activeClass: "bg-[#1F6FB5] text-white shadow-xs",
    badgeClass: "bg-white/20 text-white",
    icon: ArrowLeftRight,
  },
];

interface GrammarPracticeTabsProps {
  activeTab: GrammarTabKey;
  counts: Record<GrammarTabKey, number>;
  onSelectTab: (tab: GrammarTabKey) => void;
}

export function GrammarPracticeTabs({
  activeTab,
  counts,
  onSelectTab,
}: GrammarPracticeTabsProps) {
  const navRef = useRef<HTMLElement | null>(null);
  const buttonRefs = useRef<
    Partial<Record<GrammarTabKey, HTMLButtonElement | null>>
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
  }, [updateScrollEdges, counts]);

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
    <div className="sticky top-16 sm:top-17 z-40 rounded-xl sm:rounded-2xl bg-white/95 backdrop-blur-md border border-[#E6DFD0] shadow-md">
      {canScrollLeft && (
        <div
          aria-hidden="true"
          className="md:hidden pointer-events-none absolute inset-y-0 left-0 w-7 z-10 rounded-l-xl bg-linear-to-r from-white via-white/85 to-transparent"
        />
      )}
      {canScrollRight && (
        <div
          aria-hidden="true"
          className="md:hidden pointer-events-none absolute inset-y-0 right-0 w-8 z-10 rounded-r-xl bg-linear-to-l from-white via-white/85 to-transparent"
        />
      )}

      <nav
        ref={navRef}
        onScroll={updateScrollEdges}
        aria-label="Chế độ học và luyện tập ngữ pháp"
        className="p-1 sm:p-1.5 flex items-center gap-1 overflow-x-auto snap-x snap-mandatory scrollbar-none [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-5 md:gap-1.5 md:overflow-visible"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const count = counts[tab.id] ?? 0;

          return (
            <button
              key={tab.id}
              ref={(el) => {
                buttonRefs.current[tab.id] = el;
              }}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`snap-center shrink-0 md:shrink flex items-center justify-center gap-1.5 px-3 py-2 md:px-2.5 md:py-2 rounded-lg sm:rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                isActive
                  ? tab.activeClass
                  : "text-[#506078] hover:bg-[#FAF6EE] hover:text-[#1F2233]"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="md:hidden">{tab.mobileLabel ?? tab.label}</span>
              <span className="hidden md:inline truncate">{tab.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold shrink-0 ${
                  isActive
                    ? tab.badgeClass
                    : "bg-[#FAF6EE] text-[#506078] border border-[#E6DFD0]"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
