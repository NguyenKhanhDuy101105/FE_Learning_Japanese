"use client";

import Link from "next/link";
import { Clock, FileText, Trophy } from "lucide-react";
import type { JlptExamSummary } from "@/types/jlpt.types";

interface JlptExamAttemptInfo {
  attemptId: number;
  status: "IN_PROGRESS" | "SUBMITTED";
  answeredCount: number;
  score?: number;
  passed?: boolean;
}

interface JlptExamCardProps {
  exam: JlptExamSummary & { attempt?: JlptExamAttemptInfo };
  onStart: (examId: number) => void;
  loadingId?: number | null;
}

export function JlptExamCard({ exam, onStart, loadingId }: JlptExamCardProps) {
  const attempt = exam.attempt;
  const isBusy = loadingId === exam.id;
  const durationMinutes = Math.max(
    1,
    Math.round(exam.totalDurationSeconds / 60),
  );

  return (
    <article className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E6DFD0] bg-white p-5 shadow-[0_6px_20px_rgba(35,44,115,0.05)]">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-xl bg-[#ECEEFB] px-2.5 py-1 text-xs font-extrabold text-[#3C4BB4]">
            {exam.level}
          </span>
          <span className="text-xs font-bold text-[#506078]">{exam.code}</span>
        </div>

        <h3 className="text-base font-extrabold text-[#1F2233]">
          {exam.title}
        </h3>

        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#506078]">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-[#3C4BB4]" />
            {durationMinutes} phút
          </span>
          <span className="inline-flex items-center gap-1">
            <FileText className="h-3.5 w-3.5 text-[#3C4BB4]" />
            {exam.totalQuestions} câu
          </span>
          <span className="inline-flex items-center gap-1">
            <Trophy className="h-3.5 w-3.5 text-[#A9540B]" />
            Đạt {exam.passTotalScore}/{exam.totalScore}
          </span>
        </div>

        {attempt?.status === "IN_PROGRESS" && (
          <div className="rounded-xl bg-[#FAF6EE] px-3 py-2 text-xs font-bold text-[#A9540B]">
            Đang làm dở: {attempt.answeredCount}/{exam.totalQuestions} câu
          </div>
        )}

        {attempt?.status === "SUBMITTED" && (
          <div className="flex items-center justify-between rounded-xl bg-[#FAF6EE] px-3 py-2 text-xs font-bold">
            <span className="text-[#1F2233]">
              Điểm gần nhất: {attempt.score ?? 0}/{exam.totalScore}
            </span>
            <span
              className={attempt.passed ? "text-[#2E7D5B]" : "text-[#C93A25]"}
            >
              {attempt.passed ? "Đạt" : "Chưa đạt"}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {attempt?.status === "IN_PROGRESS" ? (
          <Link
            href={`/jlpt/exams/${exam.id}?attemptId=${attempt.attemptId}`}
            className="flex-1 rounded-xl bg-[#3C4BB4] px-4 py-2.5 text-center text-xs font-extrabold text-white transition hover:bg-[#2F3B94]"
          >
            Tiếp tục làm bài
          </Link>
        ) : (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onStart(exam.id)}
            className="flex-1 cursor-pointer rounded-xl bg-[#3C4BB4] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#2F3B94] disabled:opacity-60"
          >
            {isBusy
              ? "Đang mở đề..."
              : attempt?.status === "SUBMITTED"
                ? "Thi lại"
                : "Bắt đầu thi"}
          </button>
        )}

        {attempt?.status === "SUBMITTED" && (
          <Link
            href={`/jlpt/attempts/${attempt.attemptId}/result`}
            className="rounded-xl border border-[#E6DFD0] bg-[#FAF6EE] px-4 py-2.5 text-xs font-extrabold text-[#1F2233] transition hover:bg-[#ECEEFB]"
          >
            Xem kết quả
          </Link>
        )}
      </div>
    </article>
  );
}
