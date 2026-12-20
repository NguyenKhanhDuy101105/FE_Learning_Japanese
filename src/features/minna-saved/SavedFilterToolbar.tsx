"use client";

import { useEffect, useRef, useState } from "react";
import {
  Search,
  ArrowUpDown,
  CheckSquare,
  CheckCircle2,
  RotateCcw,
  ChevronDown,
  Check,
  BookOpen,
  Filter,
} from "lucide-react";
import {
  MEMORY_STATUS_CONFIG,
  VocabMemoryStatus,
} from "@/features/minna-vocab/VocabCard";
import { SortOption } from "./saved.utils";

interface SavedFilterToolbarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedLesson: number | "all";
  onLessonChange: (lesson: number | "all") => void;
  lessonOptions: [number, number][];
  selectedStatus: VocabMemoryStatus | "all";
  onStatusChange: (status: VocabMemoryStatus | "all") => void;
  counts: {
    total: number;
    mastered: number;
    learning: number;
    unlearned: number;
  };
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  selectMode: boolean;
  onToggleSelectMode: () => void;
  selectedCount: number;
  onBulkStatusChange: (status: VocabMemoryStatus) => void;
  onClearSelection: () => void;
  bulkBanner: {
    count: number;
    targetLabel: string;
  } | null;
  onUndoBulk: () => void;
  filteredCount: number;
  isAllFilteredSelected: boolean;
  onToggleSelectAllFiltered: () => void;
}

const STATUS_OPTIONS: VocabMemoryStatus[] = [
  "mastered",
  "learning",
  "unlearned",
];

export function SavedFilterToolbar({
  searchQuery,
  onSearchChange,
  selectedLesson,
  onLessonChange,
  lessonOptions,
  selectedStatus,
  onStatusChange,
  counts,
  sortBy,
  onSortChange,
  selectMode,
  onToggleSelectMode,
  selectedCount,
  onBulkStatusChange,
  onClearSelection,
  bulkBanner,
  onUndoBulk,
  filteredCount,
  isAllFilteredSelected,
  onToggleSelectAllFiltered,
}: SavedFilterToolbarProps) {
  const [openDropdown, setOpenDropdown] = useState<"lesson" | "status" | null>(
    null,
  );
  const toolbarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!openDropdown) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (
        toolbarRef.current &&
        !toolbarRef.current.contains(e.target as Node)
      ) {
        setOpenDropdown(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenDropdown(null);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [openDropdown]);

  const selectedLessonCount =
    selectedLesson === "all"
      ? counts.total
      : (lessonOptions.find(([num]) => num === selectedLesson)?.[1] ?? 0);

  const statusCountMap: Record<VocabMemoryStatus, number> = {
    mastered: counts.mastered,
    learning: counts.learning,
    unlearned: counts.unlearned,
  };

  return (
    <div ref={toolbarRef} className="space-y-3">
      {/* Hàng 1: Tìm kiếm + Lọc Bài + Lọc Trạng thái + Sắp xếp + Chọn nhiều */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-[#506078] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm theo từ, nghĩa hoặc romaji..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-[#D8DFF8] text-xs sm:text-sm text-[#1F2233] placeholder:text-[#506078]/70 focus:outline-none focus:border-[#3C4BB4]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Dropdown Lọc theo Bài (có thanh trượt dọc) */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenDropdown((prev) => (prev === "lesson" ? null : "lesson"))
              }
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl border text-xs font-extrabold transition cursor-pointer ${
                selectedLesson !== "all"
                  ? "bg-[#3C4BB4] border-[#3C4BB4] text-white shadow-2xs"
                  : "bg-white border-[#D8DFF8] text-[#1F2233] hover:border-[#3C4BB4]"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>
                {selectedLesson === "all"
                  ? `Tất cả bài (${counts.total})`
                  : `Bài ${selectedLesson} (${selectedLessonCount})`}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  openDropdown === "lesson" ? "rotate-180" : ""
                }`}
              />
            </button>

            {openDropdown === "lesson" && (
              <div className="absolute left-0 top-full mt-2 w-56 z-40 rounded-2xl bg-white border border-[#D8DFF8] shadow-xl p-1.5">
                <div className="px-2.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#506078]">
                  Chọn bài học ({lessonOptions.length} bài)
                </div>

                <div className="max-h-60 overflow-y-auto pr-1 space-y-0.5 scrollbar-thin [scrollbar-color:#B4BEF2_transparent]">
                  <button
                    type="button"
                    onClick={() => {
                      onLessonChange("all");
                      setOpenDropdown(null);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                      selectedLesson === "all"
                        ? "bg-[#ECEEFB] text-[#3C4BB4]"
                        : "text-[#1F2233] hover:bg-[#FAF6EE]"
                    }`}
                  >
                    <span>Tất cả bài ({counts.total})</span>
                    {selectedLesson === "all" && (
                      <Check className="w-3.5 h-3.5 text-[#3C4BB4]" />
                    )}
                  </button>

                  {lessonOptions.map(([lessonNum, count]) => {
                    const active = selectedLesson === lessonNum;
                    return (
                      <button
                        key={lessonNum}
                        type="button"
                        onClick={() => {
                          onLessonChange(lessonNum);
                          setOpenDropdown(null);
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                          active
                            ? "bg-[#ECEEFB] text-[#3C4BB4]"
                            : "text-[#1F2233] hover:bg-[#FAF6EE]"
                        }`}
                      >
                        <span>
                          Bài {lessonNum}{" "}
                          <span className="text-[#506078] font-bold">
                            ({count} từ)
                          </span>
                        </span>
                        {active && (
                          <Check className="w-3.5 h-3.5 text-[#3C4BB4]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Dropdown Lọc theo Trạng thái */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenDropdown((prev) => (prev === "status" ? null : "status"))
              }
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl border text-xs font-extrabold transition cursor-pointer ${
                selectedStatus !== "all"
                  ? "bg-[#3C4BB4] border-[#3C4BB4] text-white shadow-2xs"
                  : "bg-white border-[#D8DFF8] text-[#1F2233] hover:border-[#3C4BB4]"
              }`}
            >
              <Filter className="w-3.5 h-3.5 shrink-0" />
              <span>
                {selectedStatus === "all"
                  ? "Trạng thái: Tất cả"
                  : MEMORY_STATUS_CONFIG[selectedStatus].label}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  openDropdown === "status" ? "rotate-180" : ""
                }`}
              />
            </button>

            {openDropdown === "status" && (
              <div className="absolute left-0 sm:right-0 sm:left-auto top-full mt-2 w-56 z-40 rounded-2xl bg-white border border-[#D8DFF8] shadow-xl p-1.5 space-y-0.5">
                <div className="px-2.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#506078]">
                  Lọc mức độ ghi nhớ
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onStatusChange("all");
                    setOpenDropdown(null);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                    selectedStatus === "all"
                      ? "bg-[#ECEEFB] text-[#3C4BB4]"
                      : "text-[#1F2233] hover:bg-[#FAF6EE]"
                  }`}
                >
                  <span>Tất cả ({counts.total})</span>
                  {selectedStatus === "all" && (
                    <Check className="w-3.5 h-3.5 text-[#3C4BB4]" />
                  )}
                </button>

                {STATUS_OPTIONS.map((st) => {
                  const meta = MEMORY_STATUS_CONFIG[st];
                  const active = selectedStatus === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        onStatusChange(st);
                        setOpenDropdown(null);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                        active
                          ? meta.activeRowClass
                          : "text-[#1F2233] hover:bg-[#FAF6EE]"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full ${meta.dotClass}`}
                        />
                        <span>
                          {meta.label}{" "}
                          <span className="opacity-75 font-bold">
                            ({statusCountMap[st]})
                          </span>
                        </span>
                      </span>
                      {active && <Check className="w-3.5 h-3.5" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sắp xếp */}
          <div className="relative flex items-center">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#506078] absolute left-3 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="pl-8 pr-3.5 py-2.5 rounded-2xl bg-white border border-[#D8DFF8] text-xs font-extrabold text-[#1F2233] cursor-pointer focus:outline-none focus:border-[#3C4BB4]"
            >
              <option value="newest">Mới lưu gần nhất</option>
              <option value="oldest">Lưu cũ nhất</option>
              <option value="lesson-asc">Theo thứ tự bài học</option>
              <option value="alpha">Bảng chữ cái Kana</option>
            </select>
          </div>

          {/* Chọn nhiều */}
          <button
            type="button"
            onClick={onToggleSelectMode}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl border text-xs font-extrabold transition cursor-pointer ${
              selectMode
                ? "bg-[#3C4BB4] border-[#3C4BB4] text-white"
                : "bg-white border-[#D8DFF8] text-[#1F2233] hover:border-[#3C4BB4]"
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span>{selectMode ? "Đang chọn" : "Chọn nhiều"}</span>
          </button>
        </div>
      </div>

      {/* Thanh hành động hàng loạt khi đang chọn nhiều */}
      {selectMode && selectedCount > 0 && (
        <div className="rounded-2xl bg-[#232C73] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs sm:text-sm font-extrabold mr-1">
              Đã chọn {selectedCount} từ
            </span>

            <button
              type="button"
              onClick={() => onBulkStatusChange("unlearned")}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#FBECEF] text-[#C93A62] text-xs font-extrabold transition cursor-pointer"
            >
              Chưa thuộc
            </button>

            <button
              type="button"
              onClick={() => onBulkStatusChange("learning")}
              className="px-3 py-1.5 rounded-xl bg-[#FFF5E4] hover:bg-[#FDEBC8] text-[#A9540B] text-xs font-extrabold transition cursor-pointer"
            >
              Đang nhớ
            </button>

            <button
              type="button"
              onClick={() => onBulkStatusChange("mastered")}
              className="px-3 py-1.5 rounded-xl bg-[#2E7D5B] hover:bg-[#236347] text-white text-xs font-extrabold transition cursor-pointer"
            >
              Đã thuộc
            </button>
          </div>

          <button
            type="button"
            onClick={onClearSelection}
            className="text-xs font-bold text-white/80 hover:text-white cursor-pointer"
          >
            Bỏ chọn
          </button>
        </div>
      )}

      {/* Banner Hoàn tác sau khi đổi hàng loạt */}
      {bulkBanner && (
        <div className="rounded-2xl bg-[#1F2233] text-white px-4 py-2.5 flex items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold">
            <CheckCircle2 className="w-4 h-4 text-[#2E7D5B] shrink-0" />
            <span>
              Đã chuyển {bulkBanner.count} từ sang &quot;
              {bulkBanner.targetLabel}&quot;
            </span>
          </div>

          <button
            type="button"
            onClick={onUndoBulk}
            className="inline-flex items-center gap-1 text-xs font-extrabold text-[#F5B041] hover:underline cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Hoàn tác</span>
          </button>
        </div>
      )}

      {/* Dòng đếm kết quả + Chọn tất cả danh sách */}
      <div className="flex items-center justify-between text-xs font-extrabold text-[#232C73]">
        <span>
          Hiển thị {filteredCount} / {counts.total} từ đã lưu
        </span>
        {selectMode && filteredCount > 0 && (
          <button
            type="button"
            onClick={onToggleSelectAllFiltered}
            className="text-[#3C4BB4] hover:underline cursor-pointer"
          >
            {isAllFilteredSelected
              ? "Bỏ chọn tất cả"
              : "Chọn tất cả danh sách này"}
          </button>
        )}
      </div>
    </div>
  );
}
