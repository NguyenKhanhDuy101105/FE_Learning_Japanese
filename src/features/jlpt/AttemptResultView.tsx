"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, FileText, XCircle } from "lucide-react";
import type { JlptSubmitResult } from "@/types/jlpt.types";

interface AttemptResultViewProps {
  result: JlptSubmitResult;
  examTitle?: string;
  passScore?: number;
  onRetry: () => void;
  retrying?: boolean;
}

function formatChoice(selectedIndex: number | null): string {
  if (selectedIndex === null || selectedIndex === undefined) return "Chưa chọn";
  return `Đáp án ${selectedIndex + 1}`;
}

export function AttemptResultView({
  result,
  examTitle,
  passScore = 90,
  onRetry,
  retrying,
}: AttemptResultViewProps) {
  const [filter, setFilter] = useState<"all" | "correct" | "wrong">("all");
  const [openTranscriptId, setOpenTranscriptId] = useState<number | null>(null);

  const details = result.details ?? [];
  const correctCount = details.filter((d) => d.isCorrect).length;
  const wrongCount = details.length - correctCount;
  const visibleDetails = details.filter((d) =>
    filter === "all" ? true : filter === "correct" ? d.isCorrect : !d.isCorrect,
  );

  const sectionScores = [
    { label: "Kiến thức ngôn ngữ", score: result.scoreLanguage, max: 60 },
    { label: "Đọc hiểu", score: result.scoreReading, max: 60 },
    { label: "Nghe hiểu", score: result.scoreListening, max: 60 },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#E6DFD0] bg-white p-6">
        <div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${
              result.isPassed
                ? "bg-[#E6F4EC] text-[#2E7D5B]"
                : "bg-[#FDEBE7] text-[#C93A25]"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {result.isPassed ? "ĐẠT" : "CHƯA ĐẠT"}
          </span>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-4xl font-black text-[#1F2233]">
              {result.totalScore}
            </span>
            <span className="text-sm font-bold text-[#506078]">/ 180 điểm</span>
          </div>
          <p className="mt-1 text-xs text-[#506078]">
            {examTitle ?? `Lượt thi #${result.attemptId}`} · Điểm đạt tối thiểu{" "}
            {passScore}/180
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={retrying}
            onClick={onRetry}
            className="cursor-pointer rounded-xl bg-[#3C4BB4] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#2F3B94] disabled:opacity-60"
          >
            {retrying ? "Đang mở..." : "Thi lại đề này"}
          </button>
          <Link
            href="/jlpt"
            className="rounded-xl border border-[#E6DFD0] bg-[#FAF6EE] px-4 py-2.5 text-xs font-extrabold text-[#1F2233] hover:bg-[#ECEEFB]"
          >
            Về danh sách đề
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {sectionScores.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-[#E6DFD0] bg-white p-4"
          >
            <div className="text-xs font-bold text-[#506078]">{s.label}</div>
            <div className="mt-1 text-2xl font-black text-[#1F2233]">
              {s.score}
              <span className="text-sm font-semibold text-[#506078]">
                /{s.max}
              </span>
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-[#1F2233]">
            Xem lại bài làm
          </h2>
          <div className="flex gap-2 text-xs font-extrabold">
            {(
              [
                ["all", `Tất cả (${details.length})`],
                ["correct", `Đúng (${correctCount})`],
                ["wrong", `Sai (${wrongCount})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`cursor-pointer rounded-full border px-3 py-1.5 ${
                  filter === key
                    ? "border-[#3C4BB4] bg-[#3C4BB4] text-white"
                    : "border-[#E6DFD0] bg-white text-[#506078]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {visibleDetails.map((item, idx) => {
            const showTranscript = openTranscriptId === item.questionId;
            return (
              <article
                key={item.questionId}
                className="space-y-2.5 rounded-2xl border border-[#E6DFD0] bg-white p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold">
                    <span className="rounded-lg bg-[#FAF6EE] px-2 py-0.5 text-[#1F2233]">
                      Câu #{idx + 1}
                    </span>
                    <span className="text-[#506078]">
                      Question ID: {item.questionId}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-extrabold ${
                      item.isCorrect ? "text-[#2E7D5B]" : "text-[#C93A25]"
                    }`}
                  >
                    {item.isCorrect ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" /> Đúng
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4" /> Sai
                      </>
                    )}
                  </span>
                </div>

                <div className="grid gap-2 text-xs sm:grid-cols-2">
                  <div
                    className={`rounded-xl border px-3 py-2 ${
                      item.isCorrect
                        ? "border-[#B8DFCA] bg-[#E6F4EC] text-[#2E7D5B]"
                        : "border-[#F4C5BD] bg-[#FDEBE7] text-[#C93A25]"
                    }`}
                  >
                    <span className="font-extrabold">Bạn chọn: </span>
                    <span>{formatChoice(item.selectedIndex)}</span>
                  </div>
                  <div className="rounded-xl border border-[#B8DFCA] bg-[#E6F4EC]/60 px-3 py-2 text-[#1F2233]">
                    <span className="font-extrabold text-[#2E7D5B]">
                      Đáp án đúng:{" "}
                    </span>
                    <span>{formatChoice(item.correctIndex)}</span>
                  </div>
                </div>

                {item.explanation && (
                  <p className="rounded-xl bg-[#FAF6EE] px-3 py-2 text-xs text-[#506078]">
                    <span className="font-extrabold text-[#1F2233]">
                      Giải thích:{" "}
                    </span>
                    {item.explanation}
                  </p>
                )}

                {item.transcript && (
                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenTranscriptId(
                          showTranscript ? null : item.questionId,
                        )
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-extrabold text-[#3C4BB4]"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      {showTranscript
                        ? "Ẩn lời thoại (transcript)"
                        : "Xem lời thoại (transcript)"}
                    </button>
                    {showTranscript && (
                      <pre className="mt-2 whitespace-pre-wrap rounded-xl border border-[#E6DFD0] bg-[#FAF6EE] p-3 font-jp text-xs text-[#1F2233]">
                        {item.transcript}
                      </pre>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
