"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, BookOpen, FileText, ChevronDown } from "lucide-react";

const LESSON_TOPICS: Record<number, string> = {
  1: "Giới thiệu bản thân",
  2: "Đồ vật quanh ta",
  3: "Địa điểm & nơi chốn",
  4: "Thời gian & giờ giấc",
  5: "Đi lại & phương tiện",
  6: "Ăn uống & sinh hoạt",
  7: "Tặng & nhận quà",
  8: "Tính từ & miêu tả",
  9: "Sở thích & năng lực",
  10: "Vị trí & sự tồn tại",
  11: "Số lượng & đếm đồ",
  12: "Quá khứ & so sánh",
  13: "Mong muốn & mục đích",
  14: "Nhờ vả & thể て",
  15: "Xin phép & cấm đoán",
  16: "Trình tự hành động",
  17: "Không cần & nghĩa vụ",
  18: "Khả năng & sở thích",
  19: "Kinh nghiệm & thể た",
  20: "Thể thông thường",
  21: "Ý kiến & trích dẫn",
  22: "Bổ nghĩa danh từ",
  23: "Chỉ đường & khi nào",
  24: "Cho & nhận hành động",
  25: "Giả định & điều kiện",
  26: "Giải thích lý do",
  27: "Thể khả năng",
  28: "Vừa làm vừa làm",
  29: "Trạng thái sự vật",
  30: "Chuẩn bị sẵn sàng",
  31: "Dự định & kế hoạch",
  32: "Lời khuyên & phỏng đoán",
  33: "Mệnh lệnh & cấm chỉ",
  34: "Làm theo hướng dẫn",
  35: "Thể điều kiện ば",
  36: "Mục tiêu & cố gắng",
  37: "Thể bị động",
  38: "Danh từ hóa động từ",
  39: "Nguyên nhân & cảm xúc",
  40: "Câu hỏi lồng & thử làm",
  41: "Kính ngữ cho & nhận",
  42: "Mục đích & công dụng",
  43: "Sắp sửa & có vẻ",
  44: "Quá mức & dễ/khó",
  45: "Trường hợp & giả sử",
  46: "Vừa mới & sắp xong",
  47: "Nghe nói & có vẻ như",
  48: "Thể sai khiến",
  49: "Tôn kính ngữ",
  50: "Khiêm nhường ngữ",
};

const ALL_LESSONS = Array.from({ length: 50 }, (_, idx) => ({
  lesson: idx + 1,
  level: idx + 1 <= 25 ? "N5" : "N4",
  topic: LESSON_TOPICS[idx + 1] || `Bài ${idx + 1}`,
}));

type SwitcherTab = "vocab" | "grammar";

function QuickSwitcherInner({ currentPath }: { currentPath: string }) {
  const match = currentPath.match(/^\/minna\/(vocab|grammar)(?:\/(\d+))?/);
  const routeMode = (match?.[1] as SwitcherTab | undefined) || null;
  const currentLesson = match?.[2] ? Number(match[2]) : null;

  const [tabSelection, setTabSelection] = useState<{
    path: string;
    tab: SwitcherTab;
  } | null>(null);

  const activeTab: SwitcherTab =
    tabSelection?.path === currentPath
      ? tabSelection.tab
      : routeMode || "vocab";

  return (
    <div className="hidden sm:block relative group">
      <Link
        href={activeTab === "vocab" ? "/minna/vocab" : "/minna/grammar"}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C93A25] hover:bg-[#8F2615] text-white text-xs font-bold shadow-xs transition"
      >
        <Sparkles className="w-3.5 h-3.5 text-[#FFF1D6]" />
        <span>50 bài Minna</span>
        <ChevronDown className="w-3.5 h-3.5 opacity-80 transition-transform duration-150 group-hover:rotate-180" />
      </Link>

      <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-150 absolute right-0 top-full pt-2 w-105 md:w-120 z-50">
        <div className="bg-white text-[#1F2233] rounded-2xl shadow-xl border border-[#E6DFD0] p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E6DFD0]">
            <div className="inline-flex p-1 rounded-xl bg-[#FAF6EE] border border-[#E6DFD0]">
              <button
                type="button"
                onClick={() =>
                  setTabSelection({ path: currentPath, tab: "vocab" })
                }
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                  activeTab === "vocab"
                    ? "bg-[#3C4BB4] text-white shadow-2xs"
                    : "text-[#506078] hover:text-[#1F2233]"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Từ vựng</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setTabSelection({ path: currentPath, tab: "grammar" })
                }
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                  activeTab === "grammar"
                    ? "bg-[#3C4BB4] text-white shadow-2xs"
                    : "text-[#506078] hover:text-[#1F2233]"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Ngữ pháp</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] font-bold">
              <span className="px-2 py-0.5 rounded-md bg-[#FDEAF1] text-[#CC3A6F]">
                N5: 1–25
              </span>
              <span className="px-2 py-0.5 rounded-md bg-[#ECEEFB] text-[#3C4BB4]">
                N4: 26–50
              </span>
            </div>
          </div>

          <div className="h-72 overflow-y-auto p-1 grid grid-cols-2 gap-2">
            {ALL_LESSONS.map((item) => {
              const isN5 = item.level === "N5";
              const isCurrent =
                currentLesson === item.lesson && routeMode === activeTab;

              return (
                <Link
                  key={`${activeTab}-${item.lesson}`}
                  href={`/minna/${activeTab}/${item.lesson}`}
                  className={`group/card flex items-center gap-2.5 p-2 rounded-xl border-2 transition ${
                    isCurrent
                      ? "bg-[#ECEEFB] border-[#3C4BB4] shadow-2xs"
                      : "bg-[#FAF6EE]/55 hover:bg-white border-[#E6DFD0] hover:border-[#3C4BB4] hover:shadow-2xs"
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg text-white text-xs font-extrabold flex items-center justify-center shrink-0 ${
                      isN5 ? "bg-[#CC3A6F]" : "bg-[#3C4BB4]"
                    }`}
                  >
                    {item.lesson}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-extrabold text-[#506078]">
                        Bài {item.lesson}
                      </span>
                      {isCurrent && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold text-white bg-[#3C4BB4]">
                          Đang học
                        </span>
                      )}
                    </div>
                    <div
                      className={`text-xs font-bold truncate ${
                        isCurrent
                          ? "text-[#232C73]"
                          : "text-[#1F2233] group-hover/card:text-[#3C4BB4]"
                      }`}
                    >
                      {item.topic}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function ActiveQuickSwitcher() {
  const pathname = usePathname() || "";
  return <QuickSwitcherInner currentPath={pathname} />;
}

export function MinnaQuickSwitcher() {
  return (
    <Suspense fallback={<QuickSwitcherInner currentPath="" />}>
      <ActiveQuickSwitcher />
    </Suspense>
  );
}
