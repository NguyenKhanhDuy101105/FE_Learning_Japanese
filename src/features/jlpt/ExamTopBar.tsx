"use client";

import Link from "next/link";
import { ChevronLeft, CheckCircle2, Clock } from "lucide-react";
import type { JlptSectionDto, JlptSectionKey } from "@/types/jlpt.types";

export type ExamTopBarSection = JlptSectionDto & { locked?: boolean };

interface ExamTopBarProps {
  code: string;
  title: string;
  level: string;
  sections: ExamTopBarSection[];
  activeSection: JlptSectionKey;
  onSelectSection: (key: JlptSectionKey) => void;
  savedAt?: string;
  saving?: boolean;
  secondsLeft: number;
  onSubmit: () => void;
  submitting?: boolean;
}

function formatTimer(totalSec: number) {
  const safe = Math.max(0, totalSec);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function ExamTopBar({
  code,
  title,
  level,
  sections,
  activeSection,
  onSelectSection,
  savedAt,
  saving,
  secondsLeft,
  onSubmit,
  submitting,
}: ExamTopBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E6DFD0] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            href="/jlpt"
            aria-label="Quay lại danh sách đề"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E6DFD0] bg-[#FAF6EE] text-[#1F2233] hover:bg-[#ECEEFB]"
          >
            <ChevronLeft className="h-4 w-4" />
          </Link>
          <span className="rounded-lg bg-[#ECEEFB] px-2 py-0.5 text-xs font-extrabold text-[#3C4BB4]">
            {level}
          </span>
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-[#506078]">{code}</div>
            <div className="truncate text-sm font-extrabold text-[#1F2233]">
              {title}
            </div>
          </div>
        </div>

        <div className="hidden items-center gap-1.5 xl:flex">
          {sections.map((sec) => {
            const active = sec.sectionKey === activeSection;
            const minutes = Math.max(1, Math.round(sec.durationSeconds / 60));
            return (
              <button
                key={sec.id}
                type="button"
                disabled={sec.locked}
                onClick={() => onSelectSection(sec.sectionKey)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? "border-[#3C4BB4] bg-[#3C4BB4] text-white"
                    : sec.locked
                      ? "cursor-not-allowed border-[#E6DFD0] bg-[#FAF6EE] text-[#9AA5B4]"
                      : "cursor-pointer border-[#E6DFD0] bg-white text-[#1F2233] hover:bg-[#FAF6EE]"
                }`}
              >
                <div>{sec.title}</div>
                <div className="text-[10px] opacity-80">{minutes} phút</div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5">
          {(saving || savedAt) && (
            <span className="hidden items-center gap-1 text-xs font-semibold text-[#2E7D5B] sm:inline-flex">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {saving ? "Đang lưu..." : `Đã tự lưu ${savedAt}`}
            </span>
          )}
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DFD0] bg-[#FAF6EE] px-3 py-1.5 font-mono text-sm font-extrabold text-[#1F2233]">
            <Clock className="h-4 w-4 text-[#C93A25]" />
            {formatTimer(secondsLeft)}
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onSubmit}
            className="cursor-pointer rounded-xl bg-[#C93A25] px-4 py-2 text-xs font-extrabold text-white transition hover:bg-[#B0311E] disabled:opacity-60"
          >
            {submitting ? "Đang nộp..." : "Nộp bài"}
          </button>
        </div>
      </div>
    </header>
  );
}
