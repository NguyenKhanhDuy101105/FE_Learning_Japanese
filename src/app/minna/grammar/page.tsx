import Link from "next/link";
import { ChevronRight, BookOpen } from "lucide-react";
import { fetchGrammarLessons } from "@/services/grammar.service";
export const dynamic = "force-dynamic";

export default async function MinnaGrammarListPage() {
  const lessonsFromApi = await fetchGrammarLessons().catch(() => []);
  const lessonMap = new Map(lessonsFromApi.map((item) => [item.lesson, item]));

  const allLessons = Array.from({ length: 50 }, (_, idx) => {
    const lessonNum = idx + 1;
    const found = lessonMap.get(lessonNum);
    return {
      lesson: lessonNum,
      level: lessonNum <= 25 ? "N5" : "N4",
      title: found?.title || `Ngữ pháp Bài ${lessonNum}`,
      totalPatterns: found?.totalPatterns ?? 0,
    };
  });

  const n5Lessons = allLessons.filter((l) => l.lesson <= 25);
  const n4Lessons = allLessons.filter((l) => l.lesson > 25);

  return (
    <main className="min-h-screen bg-[#FAF6EE] bg-[radial-gradient(#E6DFD0_1px,transparent_1px)] bg-size-[20px_20px] py-4 sm:py-6 lg:py-8 px-3 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-5 sm:space-y-6">
        <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-r from-[#232C73] via-[#2F3C9E] to-[#3C4BB4] p-5 sm:p-7 lg:p-9 text-white shadow-sm">
          <svg
            aria-hidden="true"
            viewBox="0 0 380 150"
            className="pointer-events-none select-none absolute right-4 bottom-0 h-32 sm:h-40 w-auto hidden sm:block"
          >
            <circle cx="290" cy="48" r="22" fill="#C93A25" opacity="0.85" />
            <path
              d="M195 150 L282 42 L370 150 Z"
              fill="#4958BE"
              opacity="0.7"
            />
            <path
              d="M256 74 L282 42 L308 74 L297 79 L288 70 L282 80 L275 70 L266 79 Z"
              fill="#ECEEFB"
              opacity="0.85"
            />
            <rect x="132" y="68" width="8" height="82" rx="2" fill="#D94E34" />
            <rect x="190" y="68" width="8" height="82" rx="2" fill="#D94E34" />
            <path
              d="M116 62 Q165 70 214 62 L210 72 Q165 78 120 72 Z"
              fill="#C93A25"
            />
            <rect x="124" y="86" width="82" height="6" rx="2" fill="#D94E34" />
            <rect x="162" y="72" width="6" height="15" fill="#D94E34" />
            <circle cx="235" cy="24" r="3" fill="#F7B2CB" opacity="0.75" />
            <circle cx="258" cy="36" r="2.5" fill="#F7B2CB" opacity="0.65" />
            <circle cx="322" cy="28" r="3" fill="#F7B2CB" opacity="0.7" />
          </svg>

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 sm:gap-6">
            <div className="max-w-xl space-y-2 sm:space-y-2.5">
              <div className="text-xs font-bold tracking-widest text-white/75">
                みんなの日本語 · 文法マスター
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Ngữ pháp Minna no Nihongo
              </h1>
              <div className="flex flex-wrap items-center gap-2 pt-1.5">
                <a
                  href="#part-1"
                  className="px-3.5 py-1 rounded-full bg-[#CC3A6F] hover:bg-[#b53060] text-white text-xs font-bold shadow-2xs transition"
                >
                  N5 · Bài 1–25
                </a>
                <a
                  href="#part-2"
                  className="px-3.5 py-1 rounded-full bg-white hover:bg-white/90 text-[#232C73] text-xs font-bold shadow-2xs transition"
                >
                  N4 · Bài 26–50
                </a>
              </div>
            </div>

            <Link
              href="/minna/vocab"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs sm:text-sm font-bold transition shrink-0"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Chuyển sang Từ vựng 50 bài</span>
            </Link>
          </div>
        </section>

        <section
          id="part-1"
          className="scroll-mt-20 rounded-2xl sm:rounded-3xl bg-[#FDEAF1]/70 border border-[#F5C2D5] p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
            <span className="w-fit px-3.5 py-1 rounded-full bg-[#CC3A6F] text-white text-xs font-extrabold shrink-0">
              Phần 1
            </span>
            <div>
              <h2 className="text-base font-extrabold text-[#1F2233] leading-tight">
                Bài 1 – 25 (N5)
              </h2>
              <p className="text-xs text-[#506078]">
                Cấu trúc câu nền tảng theo giáo trình Minna no Nihongo Sơ cấp 1
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-3.5">
            {n5Lessons.map((item) => (
              <Link
                key={item.lesson}
                href={`/minna/grammar/${item.lesson}`}
                className="group rounded-2xl bg-white border border-[#F5C2D5] hover:border-[#CC3A6F] p-3.5 sm:p-4 shadow-2xs hover:-translate-y-0.5 active:scale-[0.99] transition flex items-center gap-3 sm:gap-3.5"
              >
                <div className="w-10 h-11 sm:w-11 sm:h-12 rounded-xl bg-[#CC3A6F] text-white flex flex-col items-center justify-center shrink-0">
                  <span className="text-[9px] font-bold uppercase opacity-90">
                    BÀI
                  </span>
                  <span className="text-sm sm:text-base font-extrabold leading-none mt-0.5">
                    {item.lesson}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="text-xs sm:text-sm font-extrabold text-[#1F2233] truncate group-hover:text-[#CC3A6F] transition">
                    {item.title}
                  </div>
                  <div className="text-[11px] sm:text-xs font-semibold text-[#506078] mt-1">
                    {item.totalPatterns > 0
                      ? `${item.totalPatterns} mẫu ngữ pháp`
                      : "Đang cập nhật"}
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 text-[#CC3A6F] opacity-60 group-hover:opacity-100 shrink-0" />
              </Link>
            ))}
          </div>
        </section>

        <section
          id="part-2"
          className="scroll-mt-20 rounded-2xl sm:rounded-3xl bg-[#ECEEFB]/70 border border-[#C7CEFA] p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
            <span className="w-fit px-3.5 py-1 rounded-full bg-[#3C4BB4] text-white text-xs font-extrabold shrink-0">
              Phần 2
            </span>
            <div>
              <h2 className="text-base font-extrabold text-[#1F2233] leading-tight">
                Bài 26 – 50 (N4)
              </h2>
              <p className="text-xs text-[#506078]">
                Mẫu câu nâng cao, thể điều kiện, bị động, sai khiến và kính ngữ
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-3.5">
            {n4Lessons.map((item) => (
              <Link
                key={item.lesson}
                href={`/minna/grammar/${item.lesson}`}
                className="group rounded-2xl bg-white border border-[#C7CEF5] hover:border-[#3C4BB4] p-3.5 sm:p-4 shadow-2xs hover:-translate-y-0.5 active:scale-[0.99] transition flex items-center gap-3 sm:gap-3.5"
              >
                <div className="w-10 h-11 sm:w-11 sm:h-12 rounded-xl bg-[#3C4BB4] text-white flex flex-col items-center justify-center shrink-0">
                  <span className="text-[9px] font-bold uppercase opacity-90">
                    BÀI
                  </span>
                  <span className="text-sm sm:text-base font-extrabold leading-none mt-0.5">
                    {item.lesson}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="text-xs sm:text-sm font-extrabold text-[#1F2233] truncate group-hover:text-[#3C4BB4] transition">
                    {item.title}
                  </div>
                  <div className="text-[11px] sm:text-xs font-semibold text-[#506078] mt-1">
                    {item.totalPatterns > 0
                      ? `${item.totalPatterns} mẫu ngữ pháp`
                      : "Đang cập nhật"}
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 text-[#3C4BB4] opacity-60 group-hover:opacity-100 shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
