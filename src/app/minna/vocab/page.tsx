"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Star,
  Shuffle,
  ClipboardCheck,
  ChevronRight,
  BookOpen,
} from "lucide-react";
import { MinnaLessonMeta } from "@/types/vocab.types";
import { fetchMinnaLessons } from "@/services/vocab.service";
import { useAuth } from "@/context/AuthContext";
import { LessonCard } from "@/features/minna-vocab/LessonCard";

export default function MinnaLessonsPage() {
  const { progress } = useAuth();
  const [lessons, setLessons] = useState<MinnaLessonMeta[]>([]);

  useEffect(() => {
    fetchMinnaLessons()
      .then((data) => {
        const uniqueLessons = Array.from(
          new Map(data.map((item) => [item.lesson, item])).values(),
        );
        setLessons(uniqueLessons);
      })
      .catch(console.error);
  }, []);

  const lessonsWithProgress = useMemo(() => {
    const progressMap = new Map(
      progress.lessons.map((item) => [item.lesson, item]),
    );

    return lessons.map((meta) => {
      const lp = progressMap.get(meta.lesson);
      if (!lp) return meta;

      const learnedCount =
        typeof lp.completedWords === "number"
          ? lp.completedWords
          : Math.round((Number(lp.progressPct) / 100) * meta.totalWords);

      return {
        ...meta,
        learnedCount,
      };
    });
  }, [lessons, progress.lessons]);

  const part1 = lessonsWithProgress.filter((l) => l.level === "N5");
  const part2 = lessonsWithProgress.filter((l) => l.level === "N4");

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
                みんなの日本語 · 語彙マスター
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Từ vựng Minna no Nihongo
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
              href="/minna/grammar"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs sm:text-sm font-bold transition shrink-0"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Chuyển sang Ngữ pháp 50 bài</span>
            </Link>
          </div>
        </section>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Link
            href="/minna/saved"
            className="flex items-center justify-between px-4 py-3.5 rounded-2xl bg-[#FFF1D6]/75 border border-[#E8C98E] hover:border-[#A9540B] hover:shadow-xs transition"
          >
            <div className="flex items-center gap-3 text-xs sm:text-sm font-bold text-[#1F2233]">
              <span className="w-9 h-9 rounded-xl bg-[#A9540B] text-white flex items-center justify-center shrink-0">
                <Star className="w-4 h-4 fill-white" />
              </span>
              <span>Ôn lại từ vựng đã lưu</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#A9540B] shrink-0" />
          </Link>

          <Link
            href="/minna/vocab/1?mode=random"
            className="flex items-center justify-between px-4 py-3.5 rounded-2xl bg-[#E4F1FB]/75 border border-[#B6D8F2] hover:border-[#1F6FB5] hover:shadow-xs transition"
          >
            <div className="flex items-center gap-3 text-xs sm:text-sm font-bold text-[#1F2233]">
              <span className="w-9 h-9 rounded-xl bg-[#1F6FB5] text-white flex items-center justify-center shrink-0">
                <Shuffle className="w-4 h-4" />
              </span>
              <span>Học từ vựng ngẫu nhiên</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#1F6FB5] shrink-0" />
          </Link>

          <Link
            href="/minna/vocab/1?mode=exam"
            className="flex items-center justify-between px-4 py-3.5 rounded-2xl bg-[#E6F4EC]/75 border border-[#B8DFCA] hover:border-[#2E7D5B] hover:shadow-xs transition"
          >
            <div className="flex items-center gap-3 text-xs sm:text-sm font-bold text-[#1F2233]">
              <span className="w-9 h-9 rounded-xl bg-[#2E7D5B] text-white flex items-center justify-center shrink-0">
                <ClipboardCheck className="w-4 h-4" />
              </span>
              <span>Kiểm tra tổng hợp Minna</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#2E7D5B] shrink-0" />
          </Link>
        </div>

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
                Từ vựng cơ bản theo giáo trình Minna no Nihongo sơ cấp 1
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {part1.map((meta) => (
              <LessonCard key={`${meta.level}-${meta.lesson}`} meta={meta} />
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
                Từ vựng mở rộng theo giáo trình Minna no Nihongo sơ cấp 2
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {part2.map((meta) => (
              <LessonCard key={`${meta.level}-${meta.lesson}`} meta={meta} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
