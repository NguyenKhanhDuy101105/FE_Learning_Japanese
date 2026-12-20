"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";

interface LessonDetailHeaderProps {
  lessonNum: number;
  title: string;
  level: string;
  masteredCount: number;
  totalWords: number;
  onNavigate?: () => void;
}

export function LessonDetailHeader({
  lessonNum,
  title,
  level,
  masteredCount,
  totalWords,
  onNavigate,
}: LessonDetailHeaderProps) {
  const progressPct =
    totalWords > 0 ? Math.round((masteredCount / totalWords) * 100) : 0;
  const isLessonCompleted = totalWords > 0 && masteredCount >= totalWords;

  return (
    <header className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-r from-[#232C73] via-[#2F3C9E] to-[#3C4BB4] px-4 py-3.5 sm:px-5 sm:py-4 text-white shadow-sm">
      {/* SVG trang trí nền */}
      <svg
        aria-hidden="true"
        viewBox="0 0 360 120"
        className="pointer-events-none select-none absolute right-2 sm:right-6 bottom-0 h-20 sm:h-24 w-auto opacity-45 sm:opacity-100"
      >
        <circle cx="275" cy="36" r="18" fill="#C93A25" opacity="0.85" />
        <path d="M185 120 L268 30 L350 120 Z" fill="#4958BE" opacity="0.7" />
        <path
          d="M244 58 L268 30 L292 58 L282 63 L274 55 L268 64 L261 55 L253 63 Z"
          fill="#ECEEFB"
          opacity="0.85"
        />
        <rect x="130" y="54" width="6" height="66" rx="2" fill="#D94E34" />
        <rect x="176" y="54" width="6" height="66" rx="2" fill="#D94E34" />
        <path
          d="M118 49 Q156 56 194 49 L191 57 Q156 62 121 57 Z"
          fill="#C93A25"
        />
        <rect x="124" y="68" width="64" height="5" rx="2" fill="#D94E34" />
        <rect x="153" y="57" width="6" height="12" fill="#D94E34" />
      </svg>

      <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        {/* Hàng 1: Nút quay lại + Breadcrumb + Tên bài */}
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <Link
            href="/minna/vocab"
            onClick={onNavigate}
            title="Quay lại danh sách bài"
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white flex items-center justify-center transition shrink-0 mt-0.5 sm:mt-0"
          >
            <ChevronLeft className="w-5 h-5" />
          </Link>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold text-white/80">
              <span>Minna no Nihongo</span>
              <span>•</span>
              <span className="text-[#F7B2CB]">Bài {lessonNum}</span>
              {isLessonCompleted && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#2E7D5B] text-white text-[11px] font-extrabold">
                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                  <span>Đã hoàn thành</span>
                </span>
              )}
            </div>
            <h1 className="text-base sm:text-xl font-extrabold text-white leading-snug line-clamp-2 sm:truncate mt-0.5">
              {title}
            </h1>
          </div>
        </div>

        {/* Hàng 2 (Mobile) / Cột phải (Desktop): Tiến độ + Điều hướng bài */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 md:ml-auto shrink-0">
          {/* Khối tiến độ & badge JLPT */}
          <div className="flex items-center justify-between gap-3 bg-[#1B2259]/60 backdrop-blur-xs border border-white/15 rounded-2xl px-3 py-2">
            <div className="flex flex-col flex-1 sm:flex-initial gap-1 min-w-0">
              <div className="flex items-center justify-between gap-3 text-xs font-bold text-white/90">
                <span className="truncate">
                  Đã thuộc {masteredCount}/{totalWords} từ
                </span>
                <span className="text-[#86EFAC] shrink-0">{progressPct}%</span>
              </div>
              <div className="w-full sm:w-28 h-1.5 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#2E7D5B] rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <span className="px-2.5 py-1 rounded-xl bg-white text-xs font-extrabold text-[#232C73] shadow-2xs shrink-0">
              JLPT {level}
            </span>
          </div>

          {/* Cụm nút Bài trước / Bài tiếp */}
          {(lessonNum > 1 || lessonNum < 50) && (
            <div className="flex items-center gap-2">
              {lessonNum > 1 && (
                <Link
                  href={`/minna/vocab/${lessonNum - 1}`}
                  onClick={onNavigate}
                  title={`Quay lại Bài ${lessonNum - 1}`}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl sm:rounded-2xl bg-white/15 hover:bg-white/25 border border-white/20 text-xs sm:text-sm font-bold text-white transition"
                >
                  <ChevronLeft className="w-4 h-4 shrink-0" />
                  <span>Bài {lessonNum - 1}</span>
                </Link>
              )}

              {lessonNum < 50 && (
                <Link
                  href={`/minna/vocab/${lessonNum + 1}`}
                  onClick={onNavigate}
                  title={`Chuyển sang Bài ${lessonNum + 1}`}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl sm:rounded-2xl bg-white hover:bg-[#FAF6EE] text-xs sm:text-sm font-extrabold text-[#232C73] shadow-2xs transition"
                >
                  <span>Bài {lessonNum + 1}</span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
