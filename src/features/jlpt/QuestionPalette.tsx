"use client";

import { Flag } from "lucide-react";

interface QuestionPaletteProps {
  sectionLabel: string;
  rangeLabel: string;
  totalQuestions: number;
  answeredCount: number;
  questionIds: number[];
  currentQuestionId: number;
  answers: Record<number, number | null>;
  flaggedIds: Set<number>;
  onSelectQuestion: (id: number) => void;
  onToggleFlag: (id: number) => void;
  lockNotice?: string;
}

export function QuestionPalette({
  sectionLabel,
  rangeLabel,
  totalQuestions,
  answeredCount,
  questionIds,
  currentQuestionId,
  answers,
  flaggedIds,
  onSelectQuestion,
  onToggleFlag,
  lockNotice,
}: QuestionPaletteProps) {
  return (
    <aside className="space-y-4 rounded-3xl border border-[#E6DFD0] bg-white p-4 shadow-[0_6px_20px_rgba(35,44,115,0.05)]">
      <div className="flex items-center justify-between border-b border-[#E6DFD0] pb-3">
        <div>
          <h2 className="text-sm font-extrabold text-[#1F2233]">Bảng câu hỏi</h2>
          <p className="text-xs text-[#506078]">
            {sectionLabel} · {rangeLabel}
          </p>
        </div>
        <span className="rounded-full bg-[#ECEEFB] px-2.5 py-1 text-xs font-extrabold text-[#3C4BB4]">
          {answeredCount} / {totalQuestions}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {questionIds.map((id, idx) => {
          const isCurrent = id === currentQuestionId;
          const isAnswered = answers[id] !== undefined && answers[id] !== null;
          const isFlagged = flaggedIds.has(id);

          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectQuestion(id)}
              className={`h-9 cursor-pointer rounded-xl border text-xs font-extrabold transition ${
                isCurrent
                  ? "border-[#3C4BB4] bg-[#3C4BB4] text-white ring-2 ring-[#C7CEF5]"
                  : isFlagged
                    ? "border-[#E8C98E] bg-[#FFF4DC] text-[#A9540B]"
                    : isAnswered
                      ? "border-[#B8DFCA] bg-[#E6F4EC] text-[#2E7D5B]"
                      : "border-[#E6DFD0] bg-[#FAF6EE] text-[#1F2233] hover:bg-[#ECEEFB]/60"
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => onToggleFlag(currentQuestionId)}
        className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border py-2 text-xs font-extrabold transition ${
          flaggedIds.has(currentQuestionId)
            ? "border-[#E8C98E] bg-[#FFF4DC] text-[#A9540B]"
            : "border-[#E6DFD0] bg-[#FAF6EE] text-[#506078] hover:text-[#1F2233]"
        }`}
      >
        <Flag className="h-3.5 w-3.5" />
        {flaggedIds.has(currentQuestionId) ? "Bỏ đánh dấu" : "Đánh dấu"}
      </button>

      <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold text-[#506078]">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#E6F4EC] ring-1 ring-[#B8DFCA]" />
          Đã trả lời
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#FAF6EE] ring-1 ring-[#E6DFD0]" />
          Chưa làm
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#FFF4DC] ring-1 ring-[#E8C98E]" />
          Đánh dấu
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#3C4BB4]" />
          Đang xem
        </span>
      </div>

      {lockNotice && (
        <p className="rounded-xl border border-[#F4C5BD] bg-[#FDEBE7] px-3 py-2 text-xs font-semibold text-[#C93A25]">
          {lockNotice}
        </p>
      )}
    </aside>
  );
}