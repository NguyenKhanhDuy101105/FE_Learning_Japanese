import {
  GrammarLessonDetail,
  GrammarLessonSummary,
  GradeResult,
} from "@/types/grammar.types";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api"
).replace(/\/+$/, "");

export async function fetchGrammarLessons(): Promise<GrammarLessonSummary[]> {
  const res = await fetch(`${API_BASE}/grammar/lessons`, {
    next: { revalidate: 60 },
  });
  if (!res.ok) throw new Error("Không thể tải danh sách bài ngữ pháp");
  const json = await res.json();
  return json.data || [];
}

export async function fetchGrammarLessonDetail(
  lesson: number,
): Promise<GrammarLessonDetail> {
  const res = await fetch(`${API_BASE}/grammar/lesson/${lesson}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Không thể tải chi tiết bài ngữ pháp");
  const json = await res.json();
  return json.data;
}

export async function submitGrammarGrade(
  exerciseId: number,
  userAnswer: string,
): Promise<GradeResult> {
  const res = await fetch(`${API_BASE}/grammar/grade`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ exerciseId, userAnswer }),
  });
  if (!res.ok) throw new Error("Lỗi khi chấm điểm bài tập");
  const json = await res.json();
  return json.data;
}
