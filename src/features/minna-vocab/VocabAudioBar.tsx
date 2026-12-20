"use client";

import { Play, Pause } from "lucide-react";

interface VocabAudioBarProps {
  totalWords: number;
  isPlayingAll: boolean;
  onTogglePlayAll: () => void;
  speed: number;
  onSpeedChange: (val: number) => void;
  autoPlay: boolean;
  onAutoPlayChange: (val: boolean) => void;
  showKanji: boolean;
  onShowKanjiChange: (val: boolean) => void;
}

const WAVE_BARS = Array.from({ length: 110 }, (_, i) => {
  const base = 24 + ((i * 23) % 68);
  return base;
});

const SPEED_OPTIONS = [
  { value: 0.75, label: "0.75x" },
  { value: 1, label: "1.0x" },
  { value: 1.25, label: "1.25x" },
  { value: 1.5, label: "1.5x" },
  { value: 1.75, label: "1.75x" },
  { value: 2, label: "2.0x" },
];

export function VocabAudioBar({
  totalWords,
  isPlayingAll,
  onTogglePlayAll,
  speed,
  onSpeedChange,
  autoPlay,
  onAutoPlayChange,
  showKanji,
  onShowKanjiChange,
}: VocabAudioBarProps) {
  return (
    <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-[#E6DFD0] shadow-2xs px-3 py-2.5 sm:px-4 sm:py-3 flex flex-col md:flex-row md:items-center gap-2.5 md:gap-4">
      {/* Hàng 1: Nút Play + Tiêu đề + Tốc độ (trên mobile tốc độ nằm bên phải hàng này) */}
      <div className="flex items-center justify-between gap-2.5 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            aria-label={
              isPlayingAll ? "Tạm dừng phát tất cả" : "Nghe toàn bộ từ vựng"
            }
            onClick={onTogglePlayAll}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#3C4BB4] hover:bg-[#232C73] text-white flex items-center justify-center shadow-xs transition cursor-pointer shrink-0"
          >
            {isPlayingAll ? (
              <Pause className="w-4 h-4 fill-white" />
            ) : (
              <Play className="w-4 h-4 fill-white ml-0.5" />
            )}
          </button>

          <div className="leading-tight min-w-0">
            <div className="text-xs sm:text-sm font-bold text-[#1F2233] truncate">
              Nghe toàn bộ từ vựng
            </div>
            <div className="text-[11px] sm:text-xs text-[#506078]">
              ({totalWords} từ)
            </div>
          </div>
        </div>

        {/* Select tốc độ hiện ở góc phải trên mobile, ẩn trên md vì đã nằm cụm bên phải */}
        <select
          aria-label="Tốc độ đọc"
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          className="md:hidden border border-[#E6DFD0] rounded-lg px-2 py-1 text-xs font-bold text-[#1F2233] bg-[#FAF6EE] cursor-pointer shrink-0"
        >
          {SPEED_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Sóng âm (Desktop) */}
      <div
        aria-hidden="true"
        className="hidden md:flex flex-1 min-w-0 items-center gap-1 h-7 px-2 overflow-hidden opacity-75"
      >
        {WAVE_BARS.map((height, i) => (
          <div
            key={i}
            className={`w-1 shrink-0 rounded-full transition-all duration-300 ${
              isPlayingAll ? "bg-[#3C4BB4] animate-pulse" : "bg-[#D5CEBE]"
            }`}
            style={{
              height: `${height}%`,
              animationDelay: isPlayingAll ? `${(i % 12) * 90}ms` : undefined,
            }}
          />
        ))}
      </div>

      {/* Hàng 2 (Mobile): 2 switch chia đều 2 cột | Desktop: Speed + 2 switch xếp ngang */}
      <div className="grid grid-cols-2 md:flex md:items-center gap-2 md:gap-4 md:ml-auto shrink-0">
        <select
          aria-label="Tốc độ đọc"
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          className="hidden md:block border border-[#E6DFD0] rounded-lg px-2.5 py-1 text-xs font-semibold text-[#1F2233] bg-white cursor-pointer"
        >
          {SPEED_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <div
          onClick={() => onAutoPlayChange(!autoPlay)}
          className="flex items-center justify-between md:justify-start gap-2 rounded-xl md:rounded-none bg-[#FAF6EE] md:bg-transparent border border-[#E6DFD0] md:border-0 px-2.5 py-1.5 md:p-0 text-xs font-semibold text-[#506078] cursor-pointer select-none"
        >
          <span className="truncate">Tự động phát</span>
          <button
            type="button"
            role="switch"
            aria-checked={autoPlay}
            aria-label="Tự động phát"
            onClick={(e) => {
              e.stopPropagation();
              onAutoPlayChange(!autoPlay);
            }}
            className={`w-8.5 h-5 rounded-full p-0.5 transition cursor-pointer shrink-0 ${
              autoPlay ? "bg-[#3C4BB4]" : "bg-[#D5CEBE]"
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${
                autoPlay ? "translate-x-3.5" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        <div
          onClick={() => onShowKanjiChange(!showKanji)}
          className="flex items-center justify-between md:justify-start gap-2 rounded-xl md:rounded-none bg-[#FAF6EE] md:bg-transparent border border-[#E6DFD0] md:border-0 px-2.5 py-1.5 md:p-0 text-xs font-semibold text-[#506078] cursor-pointer select-none"
        >
          <span className="truncate">Hiện Kanji</span>
          <button
            type="button"
            role="switch"
            aria-checked={showKanji}
            aria-label="Hiện Kanji"
            onClick={(e) => {
              e.stopPropagation();
              onShowKanjiChange(!showKanji);
            }}
            className={`w-8.5 h-5 rounded-full p-0.5 transition cursor-pointer shrink-0 ${
              showKanji ? "bg-[#3C4BB4]" : "bg-[#D5CEBE]"
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${
                showKanji ? "translate-x-3.5" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
