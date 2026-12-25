"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import type {
  CreateJlptExamPayload,
  JlptExamSummary,
  JlptLevel,
} from "@/types/jlpt.types";
import { JLPT_LEVELS } from "./constants";

interface EditExamModalProps {
  exam: JlptExamSummary | null;
  saving: boolean;
  onClose: () => void;
  onSave: (
    examId: number,
    payload: Partial<CreateJlptExamPayload> & { isPublished?: boolean },
  ) => Promise<void>;
}

export function EditExamModal({
  exam,
  saving,
  onClose,
  onSave,
}: EditExamModalProps) {
  const [code, setCode] = useState(exam?.code ?? "");
  const [level, setLevel] = useState<JlptLevel>(exam?.level ?? "N5");
  const [title, setTitle] = useState(exam?.title ?? "");
  const [description, setDescription] = useState(exam?.description ?? "");
  const [totalScore, setTotalScore] = useState(exam?.totalScore ?? 180);
  const [passTotalScore, setPassTotalScore] = useState(
    exam?.passTotalScore ?? 90,
  );
  const [isPublished, setIsPublished] = useState(exam?.isPublished ?? false);

  if (!exam) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !title.trim()) return;
    await onSave(exam.id, {
      code: code.trim(),
      level,
      title: title.trim(),
      description: description.trim() || undefined,
      totalScore: Number(totalScore) || 180,
      passTotalScore: Number(passTotalScore) || 90,
      isPublished,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-xl space-y-4 rounded-2xl border border-[#E6DFD0] bg-white p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Pencil className="h-4 w-4 text-[#3C4BB4]" />
            <h3 className="text-base font-extrabold text-[#1F2233]">
              Sửa thông tin đề {exam.code}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer text-xs font-bold text-[#506078] hover:text-[#1F2233]"
          >
            Đóng
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Mã đề"
            className="rounded-xl border border-[#D8D0C0] px-3 py-2 text-sm outline-none focus:border-[#3C4BB4]"
          />
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value as JlptLevel)}
            className="rounded-xl border border-[#D8D0C0] bg-white px-3 py-2 text-sm outline-none focus:border-[#3C4BB4]"
          >
            {JLPT_LEVELS.map((lv) => (
              <option key={lv} value={lv}>
                Cấp độ {lv}
              </option>
            ))}
          </select>
        </div>

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Tiêu đề đề thi"
          className="w-full rounded-xl border border-[#D8D0C0] px-3 py-2 text-sm outline-none focus:border-[#3C4BB4]"
        />

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          placeholder="Mô tả ngắn (tùy chọn)"
          className="w-full rounded-xl border border-[#D8D0C0] px-3 py-2 text-sm outline-none focus:border-[#3C4BB4]"
        />

        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1 text-xs font-semibold text-[#506078]">
            <span>Tổng điểm thang chuẩn</span>
            <input
              type="number"
              min={1}
              value={totalScore}
              onChange={(e) => setTotalScore(Number(e.target.value))}
              className="w-full rounded-xl border border-[#D8D0C0] px-3 py-2 text-sm text-[#1F2233]"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-[#506078]">
            <span>Điểm đỗ tối thiểu</span>
            <input
              type="number"
              min={0}
              value={passTotalScore}
              onChange={(e) => setPassTotalScore(Number(e.target.value))}
              className="w-full rounded-xl border border-[#D8D0C0] px-3 py-2 text-sm text-[#1F2233]"
            />
          </label>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#506078]">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
          />
          Xuất bản đề thi
        </label>

        <div className="flex items-center justify-end gap-2 border-t border-[#E6DFD0] pt-3">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-[#D8D0C0] px-4 py-2 text-sm font-bold text-[#506078]"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={saving}
            className="cursor-pointer rounded-xl bg-[#232C73] px-4 py-2 text-sm font-bold text-white hover:bg-[#2F3C9E] disabled:opacity-60"
          >
            {saving ? "Đang lưu..." : "Lưu thay đổi"}
          </button>
        </div>
      </form>
    </div>
  );
}
