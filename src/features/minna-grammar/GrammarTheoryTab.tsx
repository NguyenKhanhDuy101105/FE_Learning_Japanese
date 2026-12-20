"use client";

import { useEffect, useState } from "react";
import { ChevronDown, Volume2, Sparkles, ChevronsUpDown } from "lucide-react";
import { GrammarPoint } from "@/types/grammar.types";
import { RubyText, stripFuriganaSyntax } from "./RubyText";
import { speakJapaneseText } from "@/utils/speech";

interface GrammarTheoryTabProps {
  lesson: number;
  points: GrammarPoint[];
  showFurigana: boolean;
}

export function GrammarTheoryTab({
  lesson,
  points,
  showFurigana,
}: GrammarTheoryTabProps) {
  const [openOrders, setOpenOrders] = useState<number[]>(() =>
    points.length > 0 ? [points[0].order] : [],
  );
  const [activeOrder, setActiveOrder] = useState<number | null>(() =>
    points.length > 0 ? points[0].order : null,
  );

  useEffect(() => {
    const firstOrder = points.length > 0 ? points[0].order : null;
    setOpenOrders(firstOrder !== null ? [firstOrder] : []);
    setActiveOrder(firstOrder);
  }, [lesson, points]);

  const isAllOpen = points.length > 0 && openOrders.length === points.length;

  const togglePoint = (order: number) => {
    setActiveOrder(order);
    setOpenOrders((prev) =>
      prev.includes(order) ? prev.filter((o) => o !== order) : [...prev, order],
    );
  };

  const toggleAll = () => {
    if (isAllOpen) {
      setOpenOrders([]);
    } else {
      setOpenOrders(points.map((p) => p.order));
    }
  };

  const jumpToPoint = (order: number) => {
    setActiveOrder(order);
    setOpenOrders((prev) => (prev.includes(order) ? prev : [...prev, order]));

    setTimeout(() => {
      const el = document.getElementById(`grammar-point-${order}`);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const speakJapanese = (rawText: string) => {
    const cleanText = stripFuriganaSyntax(rawText).replace(/^[AB]:\s*/g, "");
    speakJapaneseText(cleanText);
  };

  if (points.length === 0) {
    return (
      <div className="rounded-3xl bg-white border border-[#E6DFD0] p-10 text-center text-sm font-semibold text-[#506078]">
        Chưa có dữ liệu ngữ pháp cho Bài {lesson}.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Thanh điều hướng nhanh các mẫu ngữ pháp — dính ngay dưới thanh chuyển tab */}
      <div className="sticky top-28.5 sm:top-31 z-20 rounded-xl sm:rounded-2xl bg-white/95 backdrop-blur-md border border-[#E6DFD0] px-3 py-2.5 sm:px-4 sm:py-3 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
        {/* Hàng trên (Mobile/Tablet) / Cột trái (Desktop): Icon + Tiêu đề + Nút Mở tất cả */}
        <div className="flex items-center justify-between gap-2.5 min-w-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-[#FDEAF1] text-[#CC3A6F] font-extrabold text-xs sm:text-sm flex items-center justify-center shrink-0">
              文
            </span>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-extrabold text-[#1F2233] truncate">
                Các mẫu ngữ pháp trong Bài {lesson}
              </div>
              <div className="text-xs text-[#506078] hidden md:block">
                Bài {lesson} có {points.length} mẫu ngữ pháp. Nhấn vào số để
                nhảy nhanh.
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleAll}
            className="lg:hidden inline-flex items-center gap-1 px-2.5 h-7 sm:h-8 rounded-lg border border-[#E6DFD0] bg-white hover:bg-[#FAF6EE] text-[11px] sm:text-xs font-bold text-[#506078] transition cursor-pointer shrink-0"
          >
            <ChevronsUpDown className="w-3.5 h-3.5 shrink-0" />
            <span>{isAllOpen ? "Thu gọn" : "Mở tất cả"}</span>
          </button>
        </div>

        {/* Hàng dưới (Mobile/Tablet) / Cột phải (Desktop): Dãy nút nhảy số + Mở tất cả trên Desktop */}
        <div className="flex items-center justify-between lg:justify-end gap-1.5 min-w-0">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none [&::-webkit-scrollbar]:hidden py-0.5">
            {points.map((p) => {
              const isSelected = activeOrder === p.order;
              const isExpanded = openOrders.includes(p.order);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => jumpToPoint(p.order)}
                  title={p.pattern}
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg border text-xs font-extrabold transition cursor-pointer shrink-0 ${
                    isSelected
                      ? "bg-[#3C4BB4] border-[#3C4BB4] text-white shadow-2xs"
                      : isExpanded
                        ? "bg-[#ECEEFB] border-[#C7CEF5] text-[#3C4BB4]"
                        : "border-[#E6DFD0] bg-[#FAF6EE] hover:bg-[#ECEEFB] hover:border-[#3C4BB4] text-[#1F2233]"
                  }`}
                >
                  {p.order}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={toggleAll}
            className="hidden lg:inline-flex items-center gap-1 px-2.5 h-8 rounded-lg border border-[#E6DFD0] bg-white hover:bg-[#FAF6EE] text-xs font-bold text-[#506078] transition cursor-pointer shrink-0"
          >
            <ChevronsUpDown className="w-3.5 h-3.5 shrink-0" />
            <span>{isAllOpen ? "Thu gọn" : "Mở tất cả"}</span>
          </button>
        </div>
      </div>

      {points.map((point) => {
        const isOpen = openOrders.includes(point.order);
        const explanationLines = point.explanation
          ? point.explanation
              .split("|")
              .map((l) => l.trim())
              .filter(Boolean)
          : [];

        return (
          <article
            key={point.id}
            id={`grammar-point-${point.order}`}
            className="scroll-mt-52 lg:scroll-mt-44 rounded-2xl sm:rounded-3xl bg-white border border-[#E6DFD0] shadow-2xs overflow-hidden"
          >
            <button
              type="button"
              onClick={() => togglePoint(point.order)}
              className={`w-full px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-3 text-left transition cursor-pointer ${
                isOpen
                  ? "bg-[#FAF6EE]/60 hover:bg-[#ECEEFB]/45 border-b border-[#E6DFD0]/70"
                  : "bg-white hover:bg-[#FAF6EE]/70"
              }`}
            >
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#3C4BB4] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                  {point.order}
                </span>
                <h2 className="text-sm sm:text-lg font-extrabold text-[#232C73]">
                  <RubyText text={point.pattern} showFurigana={showFurigana} />
                </h2>
                {point.meaning && (
                  <span className="px-2.5 py-0.5 sm:px-3 rounded-full bg-white border border-[#E6DFD0] text-[11px] sm:text-xs font-bold text-[#506078]">
                    {point.meaning}
                  </span>
                )}
              </div>

              <ChevronDown
                className={`w-4 h-4 text-[#506078] shrink-0 transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isOpen && (
              <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
                {point.formula && (
                  <div className="inline-block px-4 py-2.5 sm:px-5 sm:py-3 rounded-xl sm:rounded-2xl bg-[#3C4BB4] text-white font-extrabold text-xs sm:text-base shadow-2xs">
                    <RubyText
                      text={point.formula}
                      showFurigana={showFurigana}
                    />
                  </div>
                )}

                {explanationLines.length > 0 && (
                  <ul className="space-y-1.5 text-xs sm:text-sm text-[#1F2233] leading-relaxed pl-1">
                    {explanationLines.map((line, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#3C4BB4] mt-2 shrink-0" />
                        <span>
                          <RubyText text={line} showFurigana={showFurigana} />
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {point.breakdown && point.breakdown.length > 0 && (
                  <div className="overflow-x-auto rounded-xl sm:rounded-2xl border border-[#E6DFD0]">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="bg-[#ECEEFB]/80 text-[#232C73] font-extrabold border-b border-[#E6DFD0]">
                          <th className="py-2.5 px-3 sm:px-4 w-28 sm:w-36">
                            Thành phần
                          </th>
                          <th className="py-2.5 px-3 sm:px-4">
                            Vai trò / Ý nghĩa
                          </th>
                          <th className="py-2.5 px-3 sm:px-4">Ví dụ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E6DFD0]/70">
                        {point.breakdown.map((row, idx) => (
                          <tr key={idx} className="hover:bg-[#FAF6EE]/50">
                            <td className="py-2.5 px-3 sm:px-4 font-extrabold text-[#3C4BB4]">
                              <RubyText
                                text={row.col1}
                                showFurigana={showFurigana}
                              />
                            </td>
                            <td className="py-2.5 px-3 sm:px-4 text-[#1F2233] font-medium">
                              <RubyText
                                text={row.col2}
                                showFurigana={showFurigana}
                              />
                            </td>
                            <td className="py-2.5 px-3 sm:px-4 text-[#506078] font-semibold">
                              <RubyText
                                text={row.col3}
                                showFurigana={showFurigana}
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {point.dialogues && point.dialogues.length > 0 && (
                  <div className="overflow-x-auto rounded-xl sm:rounded-2xl border border-[#E6DFD0]">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="bg-[#ECEEFB]/80 text-[#232C73] font-extrabold border-b border-[#E6DFD0]">
                          <th className="py-2.5 px-3 sm:px-4 w-1/2">
                            Hội thoại
                          </th>
                          <th className="py-2.5 px-3 sm:px-4 w-1/2">
                            Nghĩa tiếng Việt
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E6DFD0]/70">
                        {point.dialogues.map((dlg, idx) => (
                          <tr
                            key={idx}
                            onClick={() => speakJapanese(dlg.jp)}
                            className="hover:bg-[#FAF6EE]/70 cursor-pointer"
                          >
                            <td className="py-2.5 px-3 sm:px-4 font-bold text-[#1F2233]">
                              <RubyText
                                text={dlg.jp}
                                showFurigana={showFurigana}
                              />
                            </td>
                            <td className="py-2.5 px-3 sm:px-4 text-[#506078] font-medium">
                              {dlg.vi}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {point.note && (
                  <div className="rounded-xl sm:rounded-2xl bg-[#E6F4EC] border border-[#B8DFCA] px-3.5 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm font-semibold text-[#1F5A41] leading-relaxed">
                    <RubyText text={point.note} showFurigana={showFurigana} />
                  </div>
                )}

                {point.examples && point.examples.length > 0 && (
                  <div className="space-y-2.5 pt-2 border-t border-dashed border-[#E6DFD0]">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#A9540B] uppercase tracking-wide">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Ví dụ minh họa</span>
                    </div>

                    <div className="space-y-2">
                      {point.examples.map((ex, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl sm:rounded-2xl bg-[#FAF6EE]/65 border border-[#E6DFD0] px-3.5 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
                            <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#3C4BB4] text-white text-[11px] sm:text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 sm:mt-1">
                              {idx + 1}
                            </span>
                            <div className="space-y-1 min-w-0">
                              <div className="text-sm sm:text-base font-extrabold text-[#1F2233]">
                                <RubyText
                                  text={ex.jp}
                                  showFurigana={showFurigana}
                                />
                              </div>
                              <div className="text-xs sm:text-sm font-medium text-[#506078]">
                                {ex.vi}
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => speakJapanese(ex.jp)}
                            title="Nghe phát âm"
                            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#3C4BB4] hover:bg-[#232C73] text-white flex items-center justify-center shrink-0 transition cursor-pointer shadow-2xs"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
