"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { jlptService } from "@/services/jlpt.service";
import type {
  JlptExamAttemptSummary,
  JlptExamSummary,
  JlptLevel,
} from "@/types/jlpt.types";
import { JlptExamCard } from "@/features/jlpt";

type ExamSummaryWithAttempt = JlptExamSummary & {
  attempt?: JlptExamAttemptSummary;
};

const LEVELS: ("ALL" | JlptLevel)[] = ["ALL", "N5", "N4", "N3", "N2", "N1"];

export default function JlptListPage() {
  const router = useRouter();
  const [exams, setExams] = useState<ExamSummaryWithAttempt[]>([]);
  const [level, setLevel] = useState<"ALL" | JlptLevel>("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [startingId, setStartingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await jlptService.listExams();
        if (!cancelled) {
          setExams(data);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Không tải được danh sách đề thi.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return exams.filter((e) => {
      const matchLevel = level === "ALL" || e.level === level;
      const matchQuery =
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.code.toLowerCase().includes(q);
      return matchLevel && matchQuery;
    });
  }, [exams, level, search]);

  const stats = useMemo(() => {
    const attempted = exams.filter((e) => e.attempt?.status === "SUBMITTED");
    const bestScore = attempted.reduce(
      (max, e) => Math.max(max, e.attempt?.score ?? 0),
      0,
    );
    return {
      attemptedCount: attempted.length,
      bestScore,
      publishedCount: exams.filter((e) => e.isPublished).length,
    };
  }, [exams]);

  const handleStartExam = async (examId: number) => {
    setStartingId(examId);
    try {
      const attempt = await jlptService.startAttempt(examId);
      router.push(`/jlpt/exams/${examId}?attemptId=${attempt.id}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Không thể bắt đầu lượt thi.",
      );
    } finally {
      setStartingId(null);
    }
  };

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      <section className="rounded-3xl border border-[#E6DFD0] bg-white p-6">
        <h1 className="text-2xl font-black text-[#1F2233]">Thi thử JLPT</h1>
        <p className="mt-1 text-sm text-[#506078]">
          Làm đề như thi thật: bấm giờ từng phần, tự lưu đáp án và chấm điểm
          theo thang 180.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E6DFD0] bg-[#FAF6EE] p-4">
            <div className="text-xs font-bold text-[#506078]">Đề đã thi</div>
            <div className="mt-1 text-2xl font-black text-[#1F2233]">
              {stats.attemptedCount}
            </div>
          </div>
          <div className="rounded-2xl border border-[#E6DFD0] bg-[#FAF6EE] p-4">
            <div className="text-xs font-bold text-[#506078]">
              Điểm cao nhất
            </div>
            <div className="mt-1 text-2xl font-black text-[#3C4BB4]">
              {stats.bestScore}/180
            </div>
          </div>
          <div className="rounded-2xl border border-[#E6DFD0] bg-[#FAF6EE] p-4">
            <div className="text-xs font-bold text-[#506078]">
              Đề đã xuất bản
            </div>
            <div className="mt-1 text-2xl font-black text-[#2E7D5B]">
              {stats.publishedCount}
            </div>
          </div>
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {LEVELS.map((lv) => {
            const count =
              lv === "ALL"
                ? exams.length
                : exams.filter((e) => e.level === lv).length;
            return (
              <button
                key={lv}
                type="button"
                onClick={() => setLevel(lv)}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition ${
                  level === lv
                    ? "border-[#3C4BB4] bg-[#3C4BB4] text-white"
                    : "border-[#E6DFD0] bg-white text-[#1F2233] hover:bg-[#FAF6EE]"
                }`}
              >
                {lv === "ALL" ? "Tất cả" : lv} {count}
              </button>
            );
          })}
        </div>

        <label className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#506078]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên hoặc mã đề..."
            className="w-full rounded-xl border border-[#E6DFD0] bg-white py-2 pr-3 pl-9 text-xs font-semibold text-[#1F2233] outline-none focus:border-[#3C4BB4]"
          />
        </label>
      </section>

      {error && (
        <div className="rounded-2xl border border-[#F4C5BD] bg-[#FDEBE7] px-4 py-3 text-xs font-bold text-[#C93A25]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-52 animate-pulse rounded-3xl border border-[#E6DFD0] bg-white"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((exam) => (
            <JlptExamCard
              key={exam.id}
              exam={exam}
              onStart={handleStartExam}
              loadingId={startingId}
            />
          ))}
        </div>
      )}
    </main>
  );
}
