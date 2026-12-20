import Link from "next/link";
import {
  BookOpen,
  Repeat,
  ArrowRight,
  Sparkles,
  Volume2,
  Layers,
  Puzzle,
  HelpCircle,
  Keyboard,
  Headphones,
  CheckCircle2,
  Flame,
  GraduationCap,
  FileText,
  Users,
} from "lucide-react";
import { BrandMark } from "@/components/common/BrandLogo";

const STUDY_MODES = [
  {
    icon: Volume2,
    title: "Nghe danh sách từ",
    desc: "Phát âm chuẩn giọng Nhật với 6 mức tốc độ từ 0.75x đến 2.0x.",
    bg: "bg-[#ECEEFB]",
    text: "text-[#3C4BB4]",
    border: "border-[#C7CEF5]",
  },
  {
    icon: Layers,
    title: "Flashcard 2 mặt",
    desc: "Lật thẻ thông minh kèm câu ví dụ tô sáng từ khóa, Hiragana và dịch nghĩa.",
    bg: "bg-[#FDEAF1]",
    text: "text-[#CC3A6F]",
    border: "border-[#F5C2D5]",
  },
  {
    icon: Puzzle,
    title: "Ghép thẻ tốc độ",
    desc: "Nối nhanh cặp từ Nhật – Việt theo phản xạ, tính giờ và độ chính xác.",
    bg: "bg-[#FFF1D6]",
    text: "text-[#A9540B]",
    border: "border-[#E8C98E]",
  },
  {
    icon: HelpCircle,
    title: "Trắc nghiệm nhanh",
    desc: "Kiểm tra khả năng nhận diện mặt chữ Kanji, cách đọc và ý nghĩa.",
    bg: "bg-[#E4F1FB]",
    text: "text-[#1F6FB5]",
    border: "border-[#B6D8F2]",
  },
  {
    icon: Keyboard,
    title: "Gõ từ vựng",
    desc: "Luyện nhớ mặt chữ và cách gõ tiếng Nhật chính xác từng âm tiết.",
    bg: "bg-[#E6F4EC]",
    text: "text-[#2E7D5B]",
    border: "border-[#B8DFCA]",
  },
  {
    icon: Headphones,
    title: "Luyện nghe phản xạ",
    desc: "Nghe âm thanh và chọn đáp án đúng để rèn tai nghe sơ cấp.",
    bg: "bg-[#FDEBE7]",
    text: "text-[#C93A25]",
    border: "border-[#F4C5BD]",
  },
];

const VERB_FORMS_PREVIEW = [
  { tag: "ます", name: "Thể lịch sự", color: "bg-[#ECEEFB] text-[#3C4BB4]" },
  { tag: "て", name: "Thể nối câu", color: "bg-[#E4F1FB] text-[#1F6FB5]" },
  { tag: "ない", name: "Thể phủ định", color: "bg-[#FDEAF1] text-[#CC3A6F]" },
  { tag: "た", name: "Thể quá khứ", color: "bg-[#F3E8FF] text-[#7E22CE]" },
  { tag: "可能", name: "Thể khả năng", color: "bg-[#E6F4EC] text-[#2E7D5B]" },
  { tag: "受身", name: "Thể bị động", color: "bg-[#FFF1D6] text-[#A9540B]" },
];

const VOICE_OPTIONS_PREVIEW = [
  {
    id: "ayumi",
    label: "Ayumi · Nhẹ nhàng",
    gender: "Nữ",
    badge: "bg-[#F3E8FF] text-[#7E22CE]",
  },
  {
    id: "haruka",
    label: "Haruka · Rõ ràng",
    gender: "Nữ",
    badge: "bg-[#FFF1D6] text-[#A9540B]",
  },
  {
    id: "ichiro",
    label: "Ichiro · Chuẩn mực",
    gender: "Nam",
    badge: "bg-[#E6F4EC] text-[#2E7D5B]",
  },
  {
    id: "sayaka",
    label: "Sayaka · Trẻ trung",
    gender: "Nữ",
    badge: "bg-[#FDEAF1] text-[#CC3A6F]",
  },
  {
    id: "google",
    label: "Google 日本語",
    gender: "Nữ",
    badge: "bg-[#E4F1FB] text-[#1F6FB5]",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#FAF6EE] bg-[radial-gradient(#E6DFD0_1px,transparent_1px)] bg-size-[20px_20px] py-6 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#232C73] via-[#2F3C96] to-[#3C4BB4] text-white p-6 sm:p-10 lg:p-12 shadow-sm">
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute -bottom-8 right-6 text-[180px] sm:text-[230px] font-black text-white/5 leading-none"
          >
            日本語
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 w-64 h-64 rounded-full bg-[#F4A4C0]/15 blur-2xl"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/12 border border-white/20 text-xs font-bold text-[#FFF1D6]">
                <Sparkles className="w-3.5 h-3.5 text-[#F4A4C0]" />
                <span>
                  いっしょに日本語 · Từ vựng, Ngữ pháp & 5 giọng luyện nghe
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.2] tracking-tight">
                Chinh phục tiếng Nhật từ con số 0 cùng{" "}
                <span className="text-[#F8BBD0]">Minna no Nihongo</span>
              </h1>

              <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-2xl">
                Hệ thống tự học từ vựng và ngữ pháp 50 bài N5–N4, hỗ trợ chọn
                nhanh 5 giọng đọc luyện nghe, câu ví dụ trực quan và phòng luyện
                phản xạ chia động từ N5–N1.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/minna/vocab"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#C93A25] hover:bg-[#A62D1B] text-white text-sm font-extrabold shadow-sm transition cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Học từ vựng (50 bài)</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/minna/grammar"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/16 hover:bg-white/24 border border-white/25 text-white text-sm font-bold transition cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-[#FFF1D6]" />
                  <span>Ngữ pháp N5–N4</span>
                </Link>

                <Link
                  href="/practice/verbs"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-bold transition cursor-pointer"
                >
                  <Repeat className="w-4 h-4 text-[#FFF1D6]" />
                  <span>Chia động từ</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md">
                <div
                  aria-hidden="true"
                  className="absolute -inset-2 rounded-3xl bg-white/10 rotate-2"
                />
                <div className="relative rounded-3xl bg-white text-[#1F2233] p-5 sm:p-6 shadow-lg border border-[#E6DFD0] space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-[#FDEAF1] text-[#CC3A6F] text-[11px] font-extrabold uppercase">
                      TỪ VỰNG · N5
                    </span>
                    <span className="text-xs font-bold text-[#506078]">
                      Bài 1 – 50
                    </span>
                  </div>

                  <div className="text-center py-2 space-y-1">
                    <div className="text-3xl sm:text-4xl font-extrabold text-[#232C73]">
                      一緒に
                    </div>
                    <div className="text-base font-bold text-[#CC3A6F]">
                      いっしょに
                    </div>
                    <div className="text-sm font-bold text-[#506078]">
                      Cùng nhau · Đồng hành
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#FAF6EE] border border-[#F5C2D5] px-4 py-3 text-center space-y-1">
                    <div className="text-sm font-extrabold text-[#1F2233]">
                      <span className="text-[#CC3A6F] underline decoration-[#F5C2D5] decoration-2 underline-offset-4">
                        一緒に
                      </span>
                      日本語を勉強しましょう！
                    </div>
                    <div className="text-xs font-bold text-[#3C4BB4]">
                      Hãy cùng nhau học tiếng Nhật nhé!
                    </div>
                  </div>

                  <div className="pt-1 flex items-center justify-between text-xs font-semibold text-[#506078]">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-[#2E7D5B]" />
                      Ví dụ & 5 giọng luyện nghe
                    </span>
                    <Link
                      href="/minna/vocab"
                      className="font-extrabold text-[#3C4BB4] hover:underline"
                    >
                      Học ngay →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            {
              value: "50 Bài",
              label: "Từ vựng & Ngữ pháp N5–N4",
              accent: "text-[#3C4BB4]",
              bg: "bg-[#ECEEFB]",
            },
            {
              value: "5 Giọng",
              label: "Ayumi, Haruka, Ichiro, Sayaka & Google",
              accent: "text-[#CC3A6F]",
              bg: "bg-[#FDEAF1]",
            },
            {
              value: "13 Thể",
              label: "Chia động từ chuẩn N5–N1",
              accent: "text-[#C93A25]",
              bg: "bg-[#FDEBE7]",
            },
            {
              value: "6 Chế độ",
              label: "Ôn tập tương tác đa dạng",
              accent: "text-[#2E7D5B]",
              bg: "bg-[#E6F4EC]",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl bg-white/95 border border-[#E6DFD0] px-4 py-4 shadow-2xs flex items-center gap-3.5"
            >
              <div
                className={`px-3 py-2 rounded-xl ${stat.bg} ${stat.accent} text-base sm:text-lg font-extrabold shrink-0`}
              >
                {stat.value}
              </div>
              <div className="text-xs sm:text-sm font-bold text-[#506078] leading-snug">
                {stat.label}
              </div>
            </div>
          ))}
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-3xl bg-white border border-[#E6DFD0] p-6 sm:p-7 shadow-2xs flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FDEAF1] text-[#CC3A6F] text-xs font-extrabold">
                  <BookOpen className="w-3.5 h-3.5" />
                  GIÁO TRÌNH MINNA (BÀI 1–50)
                </span>
                <span className="text-xs font-bold text-[#506078]">
                  N5 & N4
                </span>
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#1F2233]">
                  Từ vựng & Ngữ pháp theo bài
                </h2>
                <p className="text-sm text-[#506078] mt-1.5 leading-relaxed">
                  Tra cứu nhanh từ vựng và cấu trúc ngữ pháp chia 2 chặng N5
                  (Bài 1–25) và N4 (Bài 26–50), đồng bộ giọng đọc trên thanh
                  điều hướng.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <Link
                  href="/minna/vocab#part-1"
                  className="group rounded-2xl bg-[#FAF6EE] hover:bg-[#FDEAF1]/70 border border-[#E6DFD0] hover:border-[#F5C2D5] p-4 transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#CC3A6F] text-white text-xs font-extrabold">
                      Từ vựng N5
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#CC3A6F] transition-transform group-hover:translate-x-1" />
                  </div>
                  <div className="font-extrabold text-sm text-[#1F2233] mt-2.5">
                    Bài 1 – Bài 25
                  </div>
                  <div className="text-xs text-[#506078] mt-0.5">
                    Kanji, Hiragana & ví dụ
                  </div>
                </Link>

                <Link
                  href="/minna/vocab#part-2"
                  className="group rounded-2xl bg-[#FAF6EE] hover:bg-[#ECEEFB]/70 border border-[#E6DFD0] hover:border-[#C7CEF5] p-4 transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#3C4BB4] text-white text-xs font-extrabold">
                      Từ vựng N4
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#3C4BB4] transition-transform group-hover:translate-x-1" />
                  </div>
                  <div className="font-extrabold text-sm text-[#1F2233] mt-2.5">
                    Bài 26 – Bài 50
                  </div>
                  <div className="text-xs text-[#506078] mt-0.5">
                    Mở rộng vốn từ & kính ngữ
                  </div>
                </Link>

                <Link
                  href="/minna/grammar#part-1"
                  className="group rounded-2xl bg-[#FAF6EE] hover:bg-[#E4F1FB]/70 border border-[#E6DFD0] hover:border-[#B6D8F2] p-4 transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#1F6FB5] text-white text-xs font-extrabold">
                      Ngữ pháp N5
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#1F6FB5] transition-transform group-hover:translate-x-1" />
                  </div>
                  <div className="font-extrabold text-sm text-[#1F2233] mt-2.5">
                    Bài 1 – Bài 25
                  </div>
                  <div className="text-xs text-[#506078] mt-0.5">
                    Mẫu câu sơ cấp nền tảng
                  </div>
                </Link>

                <Link
                  href="/minna/grammar#part-2"
                  className="group rounded-2xl bg-[#FAF6EE] hover:bg-[#E6F4EC]/70 border border-[#E6DFD0] hover:border-[#B8DFCA] p-4 transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#2E7D5B] text-white text-xs font-extrabold">
                      Ngữ pháp N4
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#2E7D5B] transition-transform group-hover:translate-x-1" />
                  </div>
                  <div className="font-extrabold text-sm text-[#1F2233] mt-2.5">
                    Bài 26 – Bài 50
                  </div>
                  <div className="text-xs text-[#506078] mt-0.5">
                    Câu ghép & sắc thái nâng cao
                  </div>
                </Link>
              </div>
            </div>

            <Link
              href="/minna/vocab"
              className="w-full py-3 px-5 rounded-2xl bg-[#3C4BB4] hover:bg-[#232C73] text-white text-sm font-extrabold flex items-center justify-center gap-2 transition"
            >
              <span>Mở danh sách 50 bài học</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="rounded-3xl bg-white border border-[#E6DFD0] p-6 sm:p-7 shadow-2xs flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF1D6] text-[#A9540B] text-xs font-extrabold">
                  <Flame className="w-3.5 h-3.5 text-[#C93A25]" />
                  PHẢN XẠ NGỮ PHÁP
                </span>
                <span className="text-xs font-bold text-[#506078]">
                  N5 → N1
                </span>
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#1F2233]">
                  Luyện chia động từ tiếng Nhật
                </h2>
                <p className="text-sm text-[#506078] mt-1.5 leading-relaxed">
                  Luyện chuyển đổi qua lại giữa 13 thể động từ theo từng nhóm 1,
                  2, 3 và cấp độ JLPT. Tích hợp bảng công thức nhắc nhanh ngay
                  khi làm bài.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
                {VERB_FORMS_PREVIEW.map((f) => (
                  <div
                    key={f.tag}
                    className="rounded-xl bg-[#FAF6EE] border border-[#E6DFD0] px-3 py-2 flex items-center gap-2"
                  >
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold shrink-0 ${f.color}`}
                    >
                      {f.tag}
                    </span>
                    <span className="text-xs font-bold text-[#1F2233] truncate">
                      {f.name}
                    </span>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-[#FAF6EE] border border-[#E6DFD0] p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#506078] uppercase tracking-wider">
                    <Users className="w-3.5 h-3.5 text-[#3C4BB4]" />
                    <span>5 giọng đọc luyện nghe khả dụng</span>
                  </div>
                  <span className="text-[11px] font-bold text-[#506078]">
                    Áp dụng toàn bộ
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {VOICE_OPTIONS_PREVIEW.map((voice) => (
                    <span
                      key={voice.id}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${voice.badge}`}
                    >
                      {voice.label} · {voice.gender}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <Link
              href="/practice/verbs"
              className="w-full py-3 px-5 rounded-2xl bg-[#C93A25] hover:bg-[#8F2615] text-white text-sm font-extrabold flex items-center justify-center gap-2 transition"
            >
              <span>Vào phòng luyện chia động từ</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        <section className="rounded-3xl bg-white/90 border border-[#E6DFD0] p-6 sm:p-8 shadow-2xs space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#3C4BB4] uppercase tracking-wider">
                <GraduationCap className="w-4 h-4" />
                <span>Phương pháp ghi nhớ chủ động</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#1F2233] mt-1">
                6 chế độ học trong mỗi bài từ vựng
              </h2>
            </div>

            <Link
              href="/minna/vocab/1"
              className="text-xs sm:text-sm font-extrabold text-[#3C4BB4] hover:text-[#232C73] inline-flex items-center gap-1"
            >
              <span>Trải nghiệm ngay trên Bài 1</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {STUDY_MODES.map((mode) => {
              const Icon = mode.icon;
              return (
                <div
                  key={mode.title}
                  className="rounded-2xl bg-[#FAF6EE]/70 border border-[#E6DFD0] p-4 sm:p-5 flex items-start gap-3.5"
                >
                  <div
                    className={`w-10 h-10 rounded-xl ${mode.bg} ${mode.text} border ${mode.border} flex items-center justify-center shrink-0`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm sm:text-base font-extrabold text-[#1F2233]">
                      {mode.title}
                    </h3>
                    <p className="text-xs text-[#506078] leading-relaxed">
                      {mode.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <footer className="rounded-3xl bg-white/90 border border-[#E6DFD0] px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#506078]">
          <div className="flex items-center gap-2.5">
            <BrandMark className="w-8 h-8 rounded-lg" />
            <div>
              <span className="font-extrabold text-[#1F2233]">
                Cùng Duy · Học tiếng Nhật
              </span>
              <span className="mx-2 text-[#D5CEBE]">|</span>
              <span>いっしょに日本語</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 font-bold">
            <Link
              href="/minna/vocab"
              className="hover:text-[#3C4BB4] transition"
            >
              Từ vựng N5–N4
            </Link>
            <Link
              href="/minna/grammar"
              className="hover:text-[#3C4BB4] transition"
            >
              Ngữ pháp N5–N4
            </Link>
            <Link
              href="/practice/verbs"
              className="hover:text-[#3C4BB4] transition"
            >
              Chia động từ
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}
