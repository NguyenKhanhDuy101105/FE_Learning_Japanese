import type {
  JlptAnswerDraft,
  JlptAttemptDto,
  JlptExamDetail,
  JlptExamSummary,
  JlptLevel,
  JlptSubmitResult,
} from "@/types/jlpt.types";
import { getStoredToken } from "@/lib/api-client";

function resolveApiBase(): string {
  const raw =
    process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:8080/api";
  const normalized = raw.replace(/\/+$/, "");
  return normalized.endsWith("/api") ? normalized : `${normalized}/api`;
}

const API_BASE = resolveApiBase();
const RESULT_STORAGE_PREFIX = "jlpt_attempt_result_";

function getUserHeaders(): HeadersInit {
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

interface ApiEnvelope<T> {
  data?: T;
  message?: string;
}

async function parseResponse<T>(res: Response): Promise<T> {
  const payload = (await res.json().catch(() => null)) as
    | ApiEnvelope<T>
    | T
    | null;

  if (!res.ok) {
    const message =
      payload && typeof payload === "object" && "message" in payload
        ? payload.message
        : undefined;
    throw new Error(message || `Lỗi HTTP ${res.status}`);
  }

  if (payload && typeof payload === "object" && "data" in payload) {
    return (payload as ApiEnvelope<T>).data as T;
  }

  return payload as T;
}

export const jlptAttemptResultStorage = {
  save(result: JlptSubmitResult): void {
    if (typeof window === "undefined") return;
    sessionStorage.setItem(
      `${RESULT_STORAGE_PREFIX}${result.attemptId}`,
      JSON.stringify(result),
    );
  },

  load(attemptId: number): JlptSubmitResult | null {
    if (typeof window === "undefined") return null;
    const raw = sessionStorage.getItem(`${RESULT_STORAGE_PREFIX}${attemptId}`);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as JlptSubmitResult;
    } catch {
      return null;
    }
  },
};

export interface ListExamsOptions {
  level?: JlptLevel | "ALL";
  includeUnpublished?: boolean;
}

export const jlptService = {
  // GET /jlpt/exams — Lấy danh sách đề JLPT (lọc theo level / bản nháp)
  async listExams(
    options?: JlptLevel | "ALL" | ListExamsOptions,
  ): Promise<JlptExamSummary[]> {
    const params = new URLSearchParams();

    if (typeof options === "string") {
      if (options !== "ALL") params.set("level", options);
    } else if (options) {
      if (options.level && options.level !== "ALL") {
        params.set("level", options.level);
      }
      if (options.includeUnpublished) {
        params.set("includeUnpublished", "true");
      }
    }

    const qs = params.toString();
    const res = await fetch(`${API_BASE}/jlpt/exams${qs ? `?${qs}` : ""}`, {
      headers: getUserHeaders(),
      cache: "no-store",
    });

    return parseResponse<JlptExamSummary[]>(res);
  },

  // GET /jlpt/exams/:examId — Lấy chi tiết đề, Mondai, đoạn văn/audio và câu hỏi
  async getExamDetail(examId: number): Promise<JlptExamDetail> {
    const res = await fetch(`${API_BASE}/jlpt/exams/${examId}`, {
      headers: getUserHeaders(),
      cache: "no-store",
    });

    return parseResponse<JlptExamDetail>(res);
  },

  // POST /jlpt/exams/:examId/attempts — Bắt đầu lượt thi mới và lấy đáp án nháp
  async startAttempt(examId: number): Promise<JlptAttemptDto> {
    const res = await fetch(`${API_BASE}/jlpt/exams/${examId}/attempts`, {
      method: "POST",
      headers: getUserHeaders(),
    });

    return parseResponse<JlptAttemptDto>(res);
  },

  // PUT /jlpt/attempts/:attemptId/answers — Tự động lưu đáp án nháp theo lượt thi
  async saveAnswers(
    attemptId: number,
    answers: JlptAnswerDraft[],
  ): Promise<{ attemptId: number; savedCount: number }> {
    const res = await fetch(`${API_BASE}/jlpt/attempts/${attemptId}/answers`, {
      method: "PUT",
      headers: getUserHeaders(),
      body: JSON.stringify({ answers }),
    });

    return parseResponse<{ attemptId: number; savedCount: number }>(res);
  },

  // POST /jlpt/attempts/:attemptId/submit — Nộp bài, chấm điểm và cache kết quả vào sessionStorage
  async submitAttempt(
    attemptId: number,
    answers?: JlptAnswerDraft[],
  ): Promise<JlptSubmitResult> {
    const res = await fetch(`${API_BASE}/jlpt/attempts/${attemptId}/submit`, {
      method: "POST",
      headers: getUserHeaders(),
      body: JSON.stringify(answers ? { answers } : {}),
    });

    const result = await parseResponse<JlptSubmitResult>(res);
    jlptAttemptResultStorage.save(result);
    return result;
  },

  // GET /jlpt/attempts/:attemptId/result — Lấy kết quả lượt thi (lỗi mạng thì fallback sessionStorage)
  async getAttemptResult(attemptId: number): Promise<JlptSubmitResult> {
    try {
      const res = await fetch(`${API_BASE}/jlpt/attempts/${attemptId}/result`, {
        headers: getUserHeaders(),
        cache: "no-store",
      });
      const result = await parseResponse<JlptSubmitResult>(res);
      jlptAttemptResultStorage.save(result);
      return result;
    } catch (err) {
      const cached = jlptAttemptResultStorage.load(attemptId);
      if (cached) return cached;
      throw err;
    }
  },
};
