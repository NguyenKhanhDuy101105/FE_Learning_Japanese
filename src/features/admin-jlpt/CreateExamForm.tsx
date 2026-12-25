"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import type { CreateJlptExamPayload, JlptLevel } from "@/types/jlpt.types";
import { JLPT_LEVELS } from "./constants";

interface CreateExamFormProps {
  submitting: boolean;
  onCreate: (payload: CreateJlptExamPayload) => Promise<void>;
}

export function CreateExamForm({ submitting, onCreate }: CreateExamFormProps) {
  const [code, setCode] = useState("");
  const [level, setLevel] = useState<JlptLevel>("N5");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !title.trim()) return;
    await onCreate({
      code: code.trim(),
      level,
      title: title.trim(),
      description: description.trim() || undefined,
    });
    setCode("");
    setTitle("");
    setDescription("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-white border border-[#E6DFD0] p-5 space-y-4 shadow-2xs"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-base font-extrabold text-[#1F2233]">
          Tạo đề thi JLPT mới
        </h2>
        <span className="text-xs text-[#506078]">
          Tự sinh sections theo N5–N1 (thang 180)
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Mã đề (VD: JLPT-N5-01)"
          className="rounded-xl border border-[#D8D0C0] px-3 py-2 text-sm outline-none focus:border-[#3C4BB4]"
        />
        <select
          value={level}
          onChange={(e) => setLevel(e.target.value as JlptLevel)}
          className="rounded-xl border border-[#D8D0C0] px-3 py-2 text-sm outline-none focus:border-[#3C4BB4] bg-white"
        >
          {JLPT_LEVELS.map((lv) => (
            <option key={lv} value={lv}>
              Cấp độ {lv}
            </option>
          ))}
        </select>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Tiêu đề (VD: Đề số 1 cấp độ N5)"
          className="sm:col-span-2 rounded-xl border border-[#D8D0C0] px-3 py-2 text-sm outline-none focus:border-[#3C4BB4]"
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Mô tả ngắn (tùy chọn)"
          className="flex-1 rounded-xl border border-[#D8D0C0] px-3 py-2 text-sm outline-none focus:border-[#3C4BB4]"
        />
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#232C73] hover:bg-[#2F3C9E] disabled:opacity-60 text-white px-4 py-2 text-sm font-bold transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{submitting ? "Đang tạo..." : "Tạo đề"}</span>
        </button>
      </div>
    </form>
  );
}
