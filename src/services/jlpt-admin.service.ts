import type {
  CreateJlptExamPayload,
  ImportJlptContentPayload,
  ImportJlptContentResult,
  JlptExamDetail,
  JlptExamSummary,
  JlptLevel,
} from "@/types/jlpt.types";
import { getStoredToken } from "@/lib/api-client";

function resolveApiBase(): string {
  const raw =
    process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:8080/api";
  const normalized = raw.replace(/\/+$/, "");
  return normalized.endsWith("/api") ? normalized : `${normalized}/api`;
}

const API_BASE = resolveApiBase();

function getAdminHeaders(): HeadersInit {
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

export interface UpdateJlptSectionPayload {
  title?: string;
  durationSeconds?: number;
  orderIndex?: number;
}

export interface CreateJlptMondaiPayload {
  mondaiCode: string;
  title: string;
  instruction?: string | null;
  orderIndex?: number;
}

export type UpdateJlptMondaiPayload = Partial<CreateJlptMondaiPayload>;

export interface CreateJlptStimulusPayload {
  title?: string | null;
  passageText?: string | null;
  passageTextB?: string | null;
  audioUrl?: string | null;
  imageUrl?: string | null;
  transcript?: string | null;
  orderIndex?: number;
}

export type UpdateJlptStimulusPayload = Partial<CreateJlptStimulusPayload>;

export interface CreateJlptQuestionPayload {
  stimulusGroupId?: number | null;
  questionNumber: number;
  prompt: string;
  option1: string;
  option2: string;
  option3: string;
  option4: string;
  correctIndex: number;
  points?: number;
  explanation?: string | null;
}

export type UpdateJlptQuestionPayload = Partial<CreateJlptQuestionPayload>;

export const jlptAdminService = {
  // GET /jlpt/exams — Lấy danh sách đề JLPT (kèm bản nháp)
  async listExams(level?: JlptLevel | "ALL"): Promise<JlptExamSummary[]> {
    const params = new URLSearchParams({ includeUnpublished: "true" });
    if (level && level !== "ALL") params.set("level", level);
    const res = await fetch(`${API_BASE}/jlpt/exams?${params.toString()}`, {
      headers: getAdminHeaders(),
      cache: "no-store",
    });
    return parseResponse<JlptExamSummary[]>(res);
  },

  // GET /jlpt/admin/exams/:examId — Lấy đầy đủ đề thi kèm đáp án đúng, giải thích và transcript
  async getExamForAdmin(examId: number): Promise<JlptExamDetail> {
    const res = await fetch(`${API_BASE}/jlpt/admin/exams/${examId}`, {
      headers: getAdminHeaders(),
      cache: "no-store",
    });
    return parseResponse<JlptExamDetail>(res);
  },

  // POST /jlpt/admin/exams — Tạo đề thi JLPT mới
  async createExam(payload: CreateJlptExamPayload): Promise<JlptExamSummary> {
    const res = await fetch(`${API_BASE}/jlpt/admin/exams`, {
      method: "POST",
      headers: getAdminHeaders(),
      body: JSON.stringify(payload),
    });
    return parseResponse<JlptExamSummary>(res);
  },

  // PATCH /jlpt/admin/exams/:examId — Chỉnh sửa thông tin đề thi JLPT
  async updateExam(
    examId: number,
    payload: Partial<CreateJlptExamPayload> & { isPublished?: boolean },
  ): Promise<JlptExamSummary> {
    const res = await fetch(`${API_BASE}/jlpt/admin/exams/${examId}`, {
      method: "PATCH",
      headers: getAdminHeaders(),
      body: JSON.stringify(payload),
    });
    return parseResponse<JlptExamSummary>(res);
  },

  // POST /jlpt/admin/exams/:examId/import — Nhập Mondai, đoạn văn/audio và câu hỏi
  async importContent(
    examId: number,
    payload: ImportJlptContentPayload,
  ): Promise<ImportJlptContentResult> {
    const res = await fetch(`${API_BASE}/jlpt/admin/exams/${examId}/import`, {
      method: "POST",
      headers: getAdminHeaders(),
      body: JSON.stringify(payload),
    });
    return parseResponse<ImportJlptContentResult>(res);
  },

  // PATCH /jlpt/admin/exams/:examId/publish — Bật/tắt trạng thái xuất bản đề
  async setPublish(examId: number, isPublished: boolean): Promise<void> {
    const res = await fetch(`${API_BASE}/jlpt/admin/exams/${examId}/publish`, {
      method: "PATCH",
      headers: getAdminHeaders(),
      body: JSON.stringify({ isPublished }),
    });
    await parseResponse(res);
  },

  // DELETE /jlpt/admin/exams/:examId — Xóa đề thi JLPT
  async deleteExam(examId: number): Promise<void> {
    const res = await fetch(`${API_BASE}/jlpt/admin/exams/${examId}`, {
      method: "DELETE",
      headers: getAdminHeaders(),
    });
    await parseResponse(res);
  },

  // PATCH /jlpt/admin/sections/:sectionId — Chỉnh sửa thông tin/thời lượng phần thi
  async updateSection(
    sectionId: number,
    payload: UpdateJlptSectionPayload,
  ): Promise<unknown> {
    const res = await fetch(`${API_BASE}/jlpt/admin/sections/${sectionId}`, {
      method: "PATCH",
      headers: getAdminHeaders(),
      body: JSON.stringify(payload),
    });
    return parseResponse<unknown>(res);
  },

  // POST /jlpt/admin/sections/:sectionId/mondais — Tạo Mondai mới trong phần thi
  async createMondai(
    sectionId: number,
    payload: CreateJlptMondaiPayload,
  ): Promise<unknown> {
    const res = await fetch(
      `${API_BASE}/jlpt/admin/sections/${sectionId}/mondais`,
      {
        method: "POST",
        headers: getAdminHeaders(),
        body: JSON.stringify(payload),
      },
    );
    return parseResponse<unknown>(res);
  },

  // PATCH /jlpt/admin/mondais/:mondaiId — Chỉnh sửa Mondai
  async updateMondai(
    mondaiId: number,
    payload: UpdateJlptMondaiPayload,
  ): Promise<unknown> {
    const res = await fetch(`${API_BASE}/jlpt/admin/mondais/${mondaiId}`, {
      method: "PATCH",
      headers: getAdminHeaders(),
      body: JSON.stringify(payload),
    });
    return parseResponse<unknown>(res);
  },

  // DELETE /jlpt/admin/mondais/:mondaiId — Xóa Mondai
  async deleteMondai(
    mondaiId: number,
  ): Promise<{ deleted: boolean; id: number }> {
    const res = await fetch(`${API_BASE}/jlpt/admin/mondais/${mondaiId}`, {
      method: "DELETE",
      headers: getAdminHeaders(),
    });
    return parseResponse<{ deleted: boolean; id: number }>(res);
  },

  // POST /jlpt/admin/mondais/:mondaiId/stimuli — Tạo đoạn văn / audio / ảnh / transcript
  async createStimulus(
    mondaiId: number,
    payload: CreateJlptStimulusPayload,
  ): Promise<unknown> {
    const res = await fetch(
      `${API_BASE}/jlpt/admin/mondais/${mondaiId}/stimuli`,
      {
        method: "POST",
        headers: getAdminHeaders(),
        body: JSON.stringify(payload),
      },
    );
    return parseResponse<unknown>(res);
  },

  // PATCH /jlpt/admin/stimuli/:stimulusId — Chỉnh sửa đoạn văn / audio / ảnh / transcript
  async updateStimulus(
    stimulusId: number,
    payload: UpdateJlptStimulusPayload,
  ): Promise<unknown> {
    const res = await fetch(`${API_BASE}/jlpt/admin/stimuli/${stimulusId}`, {
      method: "PATCH",
      headers: getAdminHeaders(),
      body: JSON.stringify(payload),
    });
    return parseResponse<unknown>(res);
  },

  // DELETE /jlpt/admin/stimuli/:stimulusId — Xóa đoạn văn / audio / stimulus
  async deleteStimulus(
    stimulusId: number,
  ): Promise<{ deleted: boolean; id: number }> {
    const res = await fetch(`${API_BASE}/jlpt/admin/stimuli/${stimulusId}`, {
      method: "DELETE",
      headers: getAdminHeaders(),
    });
    return parseResponse<{ deleted: boolean; id: number }>(res);
  },

  // POST /jlpt/admin/mondais/:mondaiId/questions — Tạo câu hỏi mới (4 đáp án và đáp án đúng)
  async createQuestion(
    mondaiId: number,
    payload: CreateJlptQuestionPayload,
  ): Promise<unknown> {
    const res = await fetch(
      `${API_BASE}/jlpt/admin/mondais/${mondaiId}/questions`,
      {
        method: "POST",
        headers: getAdminHeaders(),
        body: JSON.stringify(payload),
      },
    );
    return parseResponse<unknown>(res);
  },

  // PATCH /jlpt/admin/questions/:questionId — Chỉnh sửa câu hỏi, 4 đáp án, đáp án đúng hoặc giải thích
  async updateQuestion(
    questionId: number,
    payload: UpdateJlptQuestionPayload,
  ): Promise<unknown> {
    const res = await fetch(`${API_BASE}/jlpt/admin/questions/${questionId}`, {
      method: "PATCH",
      headers: getAdminHeaders(),
      body: JSON.stringify(payload),
    });
    return parseResponse<unknown>(res);
  },

  // DELETE /jlpt/admin/questions/:questionId — Xóa câu hỏi
  async deleteQuestion(
    questionId: number,
  ): Promise<{ deleted: boolean; id: number }> {
    const res = await fetch(`${API_BASE}/jlpt/admin/questions/${questionId}`, {
      method: "DELETE",
      headers: getAdminHeaders(),
    });
    return parseResponse<{ deleted: boolean; id: number }>(res);
  },
};
