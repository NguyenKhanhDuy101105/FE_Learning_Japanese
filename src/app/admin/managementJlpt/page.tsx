"use client";

import { JlptAdminPanel } from "@/features/admin-jlpt/JlptAdminPanel";

export default function ManagementJlptPage() {
  return (
    <div className="min-h-[calc(100dvh-6.75rem)] rounded-3xl bg-white/95 border border-[#E6DFD0] shadow-[0_6px_20px_rgba(35,44,115,0.05)] p-4 sm:p-6 flex flex-col gap-6">
      <div className="pb-4 border-b border-[#E6DFD0]/80">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F2233]">
          Quản lý đề thi JLPT
        </h1>
        <p className="text-sm text-[#506078] mt-1">
          Tạo đề N5–N1, nhập Mondai / đoạn văn / audio bằng JSON và xuất bản.
        </p>
      </div>

      <JlptAdminPanel />
    </div>
  );
}
