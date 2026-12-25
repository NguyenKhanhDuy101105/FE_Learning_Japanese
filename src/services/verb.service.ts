import { getStoredToken } from "@/lib/api-client";
import type { PracticeFilterParams, VerbQuestion } from "@/types/verb.types";

function resolveApiBase(): string {
  const raw =
    process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:8080/api";
  const normalized = raw.replace(/\/+$/, "");
  return normalized.endsWith("/api") ? normalized : `${normalized}/api`;
}

const API_BASE_URL = resolveApiBase();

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

// GET /verbs/practice — Lấy danh sách câu hỏi luyện chia thể động từ
export async function fetchPracticeVerbs(
  params: PracticeFilterParams,
): Promise<VerbQuestion[]> {
  const query = new URLSearchParams({
    sourceForm: params.sourceForm,
    targetForm: params.targetForm,
    group: params.group,
    level: params.level,
    limit: String(params.limit ?? 10),
  });

  const res = await fetch(
    `${API_BASE_URL}/verbs/practice?${query.toString()}`,
    {
      headers: getAuthHeaders(),
      cache: "no-store",
    },
  );
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json?.message || "Không thể tải danh sách động từ");
  }

  return json.success ? json.data : [];
}
