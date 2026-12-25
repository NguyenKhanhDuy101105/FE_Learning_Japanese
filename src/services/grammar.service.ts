import type {
  GrammarLessonDetail,
  GrammarLessonSummary,
  GradeResult,
} from "@/types/grammar.types";
import { getStoredToken } from "@/lib/api-client";

function resolveApiBase(): string {
  const raw =
    process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:8080/api";
  const normalized = raw.replace(/\/+$/, "");
  return normalized.endsWith("/api") ? normalized : `${normalized}/api`;
}

const API_BASE = resolveApiBase();

function getAuthHeaders(): HeadersInit {
  if (typeof window === "undefined") {
    return { "Content-Type": "application/json" };
  }

  const token =
    getStoredToken() ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("token") ||
    "";

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// GET /grammar/lessons — Lấy danh sách các bài ngữ pháp
export async function fetchGrammarLessons(): Promise<GrammarLessonSummary[]> {
  const res = await fetch(`${API_BASE}/grammar/lessons`, {
    headers: getAuthHeaders(),
    next: { revalidate: 60 },
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json?.message || "Không thể tải danh sách bài ngữ pháp");
  }
  return (json?.data ?? []) as GrammarLessonSummary[];
}

// GET /grammar/lesson/:lesson — Lấy chi tiết mẫu ngữ pháp, ví dụ và bài tập theo bài
export async function fetchGrammarLessonDetail(
  lesson: number,
): Promise<GrammarLessonDetail> {
  const res = await fetch(`${API_BASE}/grammar/lesson/${lesson}`, {
    headers: getAuthHeaders(),
    cache: "no-store",
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json?.message || "Không thể tải chi tiết bài ngữ pháp");
  }
  return (json?.data ?? json) as GrammarLessonDetail;
}

// POST /grammar/grade — Gửi câu trả lời và chấm điểm bài tập ngữ pháp
export async function submitGrammarGrade(
  exerciseId: number,
  userAnswer: string,
): Promise<GradeResult> {
  const res = await fetch(`${API_BASE}/grammar/grade`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ exerciseId, userAnswer }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json?.message || "Lỗi khi chấm điểm bài tập");
  }
  return (json?.data ?? json) as GradeResult;
}
