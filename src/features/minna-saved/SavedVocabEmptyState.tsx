"use client";

import Link from "next/link";
import { Bookmark } from "lucide-react";

export function SavedVocabEmptyState() {
  return (
    <div className="rounded-2xl sm:rounded-3xl bg-white border border-[#E6DFD0] p-6 sm:p-10 text-center space-y-3 shadow-2xs">
      <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#FFF1D6] text-[#A9540B] flex items-center justify-center mx-auto">
        <Bookmark className="w-5 h-5 sm:w-6 sm:h-6" />
      </div>
      <h2 className="text-base sm:text-lg font-extrabold text-[#1F2233]">
        Kho từ vựng đã lưu đang trống
      </h2>
      <p className="text-xs sm:text-sm text-[#506078] max-w-md mx-auto leading-relaxed">
        Hãy nhấn vào biểu tượng lưu ở góc trên bên phải mỗi thẻ từ vựng trong
        các bài học Minna để thêm vào đây.
      </p>
      <div className="pt-1 sm:pt-2">
        <Link
          href="/minna/vocab"
          className="inline-flex items-center justify-center w-full sm:w-auto gap-2 px-5 py-2.5 rounded-xl sm:rounded-2xl bg-[#3C4BB4] hover:bg-[#232C73] text-white text-xs sm:text-sm font-extrabold transition"
        >
          Khám phá 50 bài Minna
        </Link>
      </div>
    </div>
  );
}
