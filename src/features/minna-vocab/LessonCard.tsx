import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { MinnaLessonMeta } from "@/types/vocab.types";

interface LessonCardProps {
  meta: MinnaLessonMeta;
}

const LESSON_THEMES: Record<number, { kanji: string; topic: string }> = {
  // N5 (Bài 1 - 25)
  1: { kanji: "私", topic: "Giới thiệu bản thân" },
  2: { kanji: "物", topic: "Đồ vật quanh ta" },
  3: { kanji: "所", topic: "Địa điểm & nơi chốn" },
  4: { kanji: "時", topic: "Thời gian & giờ giấc" },
  5: { kanji: "行", topic: "Đi lại & phương tiện" },
  6: { kanji: "食", topic: "Ăn uống & sinh hoạt" },
  7: { kanji: "贈", topic: "Tặng & nhận quà" },
  8: { kanji: "形", topic: "Tính từ & miêu tả" },
  9: { kanji: "好", topic: "Sở thích & năng lực" },
  10: { kanji: "在", topic: "Vị trí & sự tồn tại" },
  11: { kanji: "数", topic: "Số lượng & đếm đồ" },
  12: { kanji: "昔", topic: "Quá khứ & so sánh" },
  13: { kanji: "欲", topic: "Mong muốn & mục đích" },
  14: { kanji: "頼", topic: "Nhờ vả & thể て" },
  15: { kanji: "許", topic: "Xin phép & cấm đoán" },
  16: { kanji: "順", topic: "Trình tự hành động" },
  17: { kanji: "禁", topic: "Không cần & nghĩa vụ" },
  18: { kanji: "能", topic: "Khả năng & sở thích" },
  19: { kanji: "験", topic: "Kinh nghiệm & thể た" },
  20: { kanji: "話", topic: "Thể thông thường" },
  21: { kanji: "思", topic: "Ý kiến & trích dẫn" },
  22: { kanji: "服", topic: "Bổ nghĩa danh từ" },
  23: { kanji: "道", topic: "Chỉ đường & khi nào" },
  24: { kanji: "授", topic: "Cho & nhận hành động" },
  25: { kanji: "仮", topic: "Giả định & điều kiện" },

  // N4 (Bài 26 - 50)
  26: { kanji: "訳", topic: "Giải thích lý do" },
  27: { kanji: "叶", topic: "Thể khả năng" },
  28: { kanji: "兼", topic: "Vừa làm vừa làm" },
  29: { kanji: "閉", topic: "Trạng thái sự vật" },
  30: { kanji: "備", topic: "Chuẩn bị sẵn sàng" },
  31: { kanji: "計", topic: "Dự định & kế hoạch" },
  32: { kanji: "勧", topic: "Lời khuyên & phỏng đoán" },
  33: { kanji: "命", topic: "Mệnh lệnh & cấm chỉ" },
  34: { kanji: "従", topic: "Làm theo hướng dẫn" },
  35: { kanji: "条", topic: "Thể điều kiện ば" },
  36: { kanji: "努", topic: "Mục tiêu & cố gắng" },
  37: { kanji: "受", topic: "Thể bị động" },
  38: { kanji: "事", topic: "Danh từ hóa động từ" },
  39: { kanji: "因", topic: "Nguyên nhân & cảm xúc" },
  40: { kanji: "問", topic: "Câu hỏi lồng & thử làm" },
  41: { kanji: "礼", topic: "Kính ngữ cho & nhận" },
  42: { kanji: "目", topic: "Mục đích & công dụng" },
  43: { kanji: "兆", topic: "Sắp sửa & có vẻ" },
  44: { kanji: "過", topic: "Quá mức & dễ/khó" },
  45: { kanji: "場", topic: "Trường hợp & giả sử" },
  46: { kanji: "直", topic: "Vừa mới & sắp xong" },
  47: { kanji: "聞", topic: "Nghe nói & có vẻ như" },
  48: { kanji: "使", topic: "Thể sai khiến" },
  49: { kanji: "敬", topic: "Tôn kính ngữ" },
  50: { kanji: "謙", topic: "Khiêm nhường ngữ" },
};

export function LessonCard({ meta }: LessonCardProps) {
  const percent =
    meta.totalWords > 0
      ? Math.round((meta.learnedCount / meta.totalWords) * 100)
      : 0;
  const isN5 = meta.level === "N5";
  const theme = LESSON_THEMES[meta.lesson] ?? {
    kanji: "語",
    topic: `Từ vựng bài ${meta.lesson}`,
  };

  return (
    <Link
      href={`/minna/vocab/${meta.lesson}`}
      className="group relative overflow-hidden flex items-center gap-3 bg-white border border-[#E6DFD0] hover:border-[#3C4BB4] hover:shadow-sm rounded-2xl p-3.5 transition-all"
    >
      {/* Chữ Kanji chìm đặc trưng từng bài */}
      <span
        aria-hidden="true"
        className={`pointer-events-none select-none absolute -bottom-2.5 right-2 text-[56px] font-black leading-none transition-transform duration-300 group-hover:scale-110 ${
          isN5 ? "text-[#FDEAF1]" : "text-[#ECEEFB]"
        }`}
      >
        {theme.kanji}
      </span>

      {/* Khối nhãn Bài + Số thứ tự gộp gọn */}
      <div
        className={`relative z-10 w-12 h-13 rounded-xl shrink-0 flex flex-col items-center justify-center text-white shadow-2xs ${
          isN5 ? "bg-[#CC3A6F]" : "bg-[#3C4BB4]"
        }`}
      >
        <span className="text-[9px] font-bold uppercase tracking-wider opacity-90 leading-none">
          Bài
        </span>
        <span className="text-lg font-black leading-tight mt-0.5">
          {meta.lesson}
        </span>
      </div>

      {/* Nội dung chính: Tên bài nổi bật + Thanh tiến độ */}
      <div className="relative z-10 min-w-0 flex-1 space-y-2">
        <h3 className="text-sm font-extrabold text-[#1F2233] group-hover:text-[#3C4BB4] leading-snug truncate">
          {theme.topic}
        </h3>

        <div className="space-y-1">
          <div className="h-1.5 w-full bg-[#FAF6EE] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                isN5 ? "bg-[#CC3A6F]" : "bg-[#3C4BB4]"
              }`}
              style={{ width: `${percent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-semibold text-[#506078]">
            <span>
              Đã thuộc {meta.learnedCount}/{meta.totalWords} từ
            </span>
            <span className="text-[10px] font-bold text-[#506078]/80">
              {percent}%
            </span>
          </div>
        </div>
      </div>

      <ChevronRight className="relative z-10 w-4 h-4 text-[#506078]/60 group-hover:text-[#3C4BB4] group-hover:translate-x-0.5 shrink-0 transition" />
    </Link>
  );
}
