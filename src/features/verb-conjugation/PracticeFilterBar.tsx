"use client";

import { Lightbulb, Flame, Layers, Eye } from "lucide-react";
import { DisplayMode } from "@/types/verb.types";

interface PracticeFilterBarProps {
  sourceForm: string;
  onSourceFormChange: (val: string) => void;
  group: string;
  onGroupChange: (val: string) => void;
  level: string;
  onLevelChange: (val: string) => void;
  displayMode: DisplayMode;
  onDisplayModeChange: (val: DisplayMode) => void;
  showRules: boolean;
  onToggleRules: () => void;
  streak: number;
  currentIndex: number;
  totalQuestions: number;
  history: ("correct" | "wrong" | null)[];
}

const GROUP_OPTIONS = [
  { value: "all", label: "Tất cả" },
  { value: "1", label: "Nhóm 1" },
  { value: "2", label: "Nhóm 2" },
  { value: "3", label: "Nhóm 3" },
];

const DISPLAY_OPTIONS: { value: DisplayMode; label: string }[] = [
  { value: "kanji-furigana", label: "Kanji + Furigana" },
  { value: "kanji", label: "Chỉ Kanji" },
  { value: "hiragana", label: "Hiragana" },
];

export function PracticeFilterBar({
  sourceForm,
  onSourceFormChange,
  group,
  onGroupChange,
  level,
  onLevelChange,
  displayMode,
  onDisplayModeChange,
  showRules,
  onToggleRules,
  streak,
  currentIndex,
  totalQuestions,
  history,
}: PracticeFilterBarProps) {
  const count = totalQuestions || 10;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-xs font-extrabold text-[#232C73] whitespace-nowrap">
          Câu {totalQuestions > 0 ? currentIndex + 1 : 0} / {count}
        </span>

        <div className="flex items-center gap-1 flex-1 max-w-sm">
          {Array.from({ length: count }).map((_, idx) => {
            const status = history[idx];
            const isCurrent = idx === currentIndex;

            let barClass = "bg-[#E6DFD0]/75";
            if (status === "correct") barClass = "bg-[#2E7D5B]";
            else if (status === "wrong") barClass = "bg-[#C93A25]";
            else if (isCurrent) barClass = "bg-white border-2 border-[#3C4BB4]";

            return (
              <div
                key={idx}
                className={`h-1.5 flex-1 rounded-full transition-all ${barClass}`}
              />
            );
          })}
        </div>

        <div className="flex items-center gap-1 text-[11px] font-bold text-[#A9540B] ml-auto whitespace-nowrap">
          <Flame className="w-3.5 h-3.5 text-[#C93A25] fill-[#C93A25]" />
          <span>{streak} câu đúng liên tiếp</span>
        </div>
      </div>

      <div className="bg-[#FAF6EE] border border-[#E6DFD0] rounded-xl p-2 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-semibold text-[#506078]">
              Thể đầu vào:
            </span>
            <select
              value={sourceForm}
              onChange={(e) => onSourceFormChange(e.target.value)}
              className="border border-[#E6DFD0] rounded-lg px-2 py-0.5 bg-white text-[11px] font-bold text-[#1F2233] focus:outline-none focus:border-[#3C4BB4] cursor-pointer"
            >
              <option value="masu">Thể ます</option>
              <option value="dictionary">Thể từ điển</option>
            </select>
          </div>

          <button
            type="button"
            onClick={onToggleRules}
            className={`flex items-center gap-1 px-2.5 py-0.5 rounded-lg border text-[11px] font-bold transition cursor-pointer ${
              showRules
                ? "bg-[#FFF1D6] border-[#E8C98E] text-[#6E3606]"
                : "bg-white border-[#E6DFD0] text-[#A9540B] hover:border-[#E8C98E] hover:bg-[#FFF1D6]/50"
            }`}
          >
            <Lightbulb className="w-3 h-3 text-[#A9540B]" />
            <span>{showRules ? "Ẩn cách chia" : "Xem cách chia"}</span>
          </button>

          <div className="flex items-center gap-1.5 ml-auto">
            <span className="text-[11px] font-semibold text-[#506078]">
              Cấp độ:
            </span>
            <select
              value={level}
              onChange={(e) => onLevelChange(e.target.value)}
              className="border border-[#E6DFD0] rounded-lg px-2 py-0.5 bg-white text-[11px] font-bold text-[#1F2233] focus:outline-none focus:border-[#3C4BB4] cursor-pointer"
            >
              <option value="all">Tất cả (N5–N1)</option>
              <option value="N5">Chỉ N5</option>
              <option value="N4">Chỉ N4</option>
              <option value="N3">Chỉ N3</option>
              <option value="N2">Chỉ N2</option>
              <option value="N1">Chỉ N1</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#506078] uppercase tracking-wide">
              <Layers className="w-3 h-3 text-[#3C4BB4]" />
              Nhóm
            </span>
            <div className="inline-flex items-center p-0.5 rounded-lg bg-white border border-[#E6DFD0]">
              {GROUP_OPTIONS.map((opt) => {
                const active = group === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onGroupChange(opt.value)}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? "bg-[#3C4BB4] text-white shadow-2xs"
                        : "text-[#506078] hover:text-[#232C73] hover:bg-[#ECEEFB]/60"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#506078] uppercase tracking-wide">
              <Eye className="w-3 h-3 text-[#3C4BB4]" />
              Hiển thị
            </span>
            <div className="inline-flex items-center p-0.5 rounded-lg bg-white border border-[#E6DFD0]">
              {DISPLAY_OPTIONS.map((opt) => {
                const active = displayMode === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onDisplayModeChange(opt.value)}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? "bg-[#3C4BB4] text-white shadow-2xs"
                        : "text-[#506078] hover:text-[#232C73] hover:bg-[#ECEEFB]/60"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
