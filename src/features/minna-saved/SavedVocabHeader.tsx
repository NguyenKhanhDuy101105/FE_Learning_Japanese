"use client";

import { Bookmark, Play } from "lucide-react";

interface SavedVocabHeaderProps {
  counts: {
    total: number;
    mastered: number;
    learning: number;
    unlearned: number;
  };
  onQuickReview: () => void;
}

export function SavedVocabHeader({
  counts,
  onQuickReview,
}: SavedVocabHeaderProps) {
  const masteredPct =
    counts.total > 0 ? Math.round((counts.mastered / counts.total) * 100) : 0;
  const learningPct =
    counts.total > 0 ? Math.round((counts.learning / counts.total) * 100) : 0;

  return (
    <header className="relative overflow-hidden rounded-3xl bg-linear-to-r from-[#232C73] via-[#2F3C9E] to-[#3C4BB4] px-5 py-5 text-white shadow-sm flex flex-wrap items-center justify-between gap-4">
      <svg
        aria-hidden="true"
        viewBox="0 0 360 120"
        className="pointer-events-none select-none absolute right-6 bottom-0 h-28 w-auto"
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

      <div className="relative z-10 flex items-center gap-3.5 min-w-0">
        <div className="w-12 h-12 rounded-2xl bg-[#FFF1D6] text-[#A9540B] flex items-center justify-center shadow-xs shrink-0">
          <Bookmark className="w-6 h-6 fill-[#A9540B]" />
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-bold text-white/80">
            <span>Minna no Nihongo</span>
            <span>•</span>
            <span className="text-[#FFF1D6]">Bộ sưu tập của bạn</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white truncate mt-0.5">
            Từ vựng đã lưu
          </h1>
        </div>
      </div>

      <div className="relative z-10 flex flex-wrap items-center gap-2.5 ml-auto">
        <div className="bg-[#1B2259]/60 backdrop-blur-xs border border-white/15 rounded-2xl px-4 py-2 space-y-1.5">
          <div className="text-xs font-extrabold text-white">
            Đã lưu {counts.total} từ · đã thuộc {counts.mastered}
          </div>

          <div className="w-48 h-2 bg-white/20 rounded-full overflow-hidden flex">
            <div
              className="h-full bg-[#2E7D5B] transition-all"
              style={{ width: `${masteredPct}%` }}
            />
            <div
              className="h-full bg-[#F5B041] transition-all"
              style={{ width: `${learningPct}%` }}
            />
          </div>

          <div className="flex items-center gap-3 text-[10px] font-bold text-white/85">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D5B]" />
              Đã thuộc {counts.mastered}
            </span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F5B041]" />
              Đang nhớ {counts.learning}
            </span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F4A4C0]" />
              Chưa thuộc {counts.unlearned}
            </span>
          </div>
        </div>

        {counts.total > 0 && (
          <button
            type="button"
            onClick={onQuickReview}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#C93A25] hover:bg-[#A62D1B] text-white text-xs sm:text-sm font-extrabold shadow-xs transition cursor-pointer shrink-0"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>Ôn nhanh</span>
          </button>
        )}
      </div>
    </header>
  );
}
