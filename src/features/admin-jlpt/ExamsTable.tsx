"use client";

import {
  EyeOff,
  FileEdit,
  Globe,
  Pencil,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import type { JlptExamSummary, JlptLevel } from "@/types/jlpt.types";
import { JLPT_LEVELS } from "./constants";

interface ExamsTableProps {
  exams: JlptExamSummary[];
  loading: boolean;
  filterLevel: JlptLevel | "ALL";
  onFilterChange: (level: JlptLevel | "ALL") => void;
  onRefresh: () => void;
  onOpenEditExam: (exam: JlptExamSummary) => void;
  onOpenEditor: (exam: JlptExamSummary) => void;
  onOpenImport: (exam: JlptExamSummary) => void;
  onTogglePublish: (exam: JlptExamSummary) => void;
  onDelete: (exam: JlptExamSummary) => void;
}

export function ExamsTable({
  exams,
  loading,
  filterLevel,
  onFilterChange,
  onRefresh,
  onOpenEditExam,
  onOpenEditor,
  onOpenImport,
  onTogglePublish,
  onDelete,
}: ExamsTableProps) {
  return (
    <div className="rounded-2xl bg-white border border-[#E6DFD0] p-5 space-y-4 shadow-2xs">
      {/* ... giữ nguyên phần filter & Làm mới ... */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["ALL", ...JLPT_LEVELS] as const).map((lv) => (
            <button
              key={lv}
              type="button"
              onClick={() => onFilterChange(lv)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                filterLevel === lv
                  ? "bg-[#3C4BB4] text-white"
                  : "bg-[#FAF6EE] text-[#506078] hover:bg-[#ECEEFB]"
              }`}
            >
              {lv === "ALL" ? "Tất cả" : lv}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#506078] hover:text-[#3C4BB4] cursor-pointer"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
          />
          <span>Làm mới</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-[#E6DFD0] text-xs text-[#506078]">
              <th className="py-2.5 pr-3">Mã đề</th>
              <th className="py-2.5 px-3">Cấp độ</th>
              <th className="py-2.5 px-3">Tiêu đề</th>
              <th className="py-2.5 px-3">Câu hỏi</th>
              <th className="py-2.5 px-3">Thời gian</th>
              <th className="py-2.5 px-3">Trạng thái</th>
              <th className="py-2.5 pl-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {exams.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-[#506078]">
                  {loading ? "Đang tải..." : "Chưa có đề thi JLPT nào."}
                </td>
              </tr>
            ) : (
              exams.map((exam) => (
                <tr
                  key={exam.id}
                  className="border-b border-[#F2ECE0] hover:bg-[#FAF6EE]/60"
                >
                  <td className="py-3 pr-3 font-mono text-xs font-bold text-[#232C73]">
                    {exam.code}
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded-md bg-[#ECEEFB] text-[#3C4BB4] text-xs font-extrabold">
                      {exam.level}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-semibold text-[#1F2233]">
                    {exam.title}
                  </td>
                  <td className="py-3 px-3 text-[#506078]">
                    {exam.totalQuestions}
                  </td>
                  <td className="py-3 px-3 text-[#506078]">
                    {Math.round((exam.totalDurationSeconds || 0) / 60)} phút
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        exam.isPublished
                          ? "bg-[#E6F4EC] text-[#2E7D5B]"
                          : "bg-[#FFF1D6] text-[#A9540B]"
                      }`}
                    >
                      {exam.isPublished ? "Đã xuất bản" : "Nháp"}
                    </span>
                  </td>
                  <td className="py-3 pl-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenEditExam(exam)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FAF6EE] hover:bg-[#EFE8D8] text-[#1F2233] text-xs font-bold cursor-pointer"
                        title="Sửa thông tin đề"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Sửa</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenEditor(exam)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#ECEEFB] hover:bg-[#DCE0FA] text-[#3C4BB4] text-xs font-bold cursor-pointer"
                        title="Chỉnh sửa từng phần, Mondai, câu hỏi"
                      >
                        <FileEdit className="w-3.5 h-3.5" />
                        <span>Nội dung</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenImport(exam)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FAF6EE] hover:bg-[#EFE8D8] text-[#506078] text-xs font-bold cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Import</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onTogglePublish(exam)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FAF6EE] hover:bg-[#EFE8D8] text-[#1F2233] text-xs font-bold cursor-pointer"
                      >
                        {exam.isPublished ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Ẩn</span>
                          </>
                        ) : (
                          <>
                            <Globe className="w-3.5 h-3.5" />
                            <span>Xuất bản</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(exam)}
                        className="p-1.5 rounded-lg text-[#C93A25] hover:bg-[#FDEBE7] cursor-pointer"
                        title="Xóa đề"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
