import * as wanakana from "wanakana";
import { getStoredToken } from "@/lib/api-client";
import type { MinnaLessonMeta, VocabItem } from "@/types/vocab.types";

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

interface RawApiVocabItem {
  id: number;
  lesson: number;
  level: string;
  topic: string;
  word: string;
  reading: string;
  hanViet?: string | null;
  partOfSpeech?: string | null;
  meaning: string;
  exampleJp?: string | null;
  exampleReading?: string | null;
  exampleMeaning?: string | null;
}

interface RawLessonSummaryItem {
  lesson: number;
  level: string;
  title: string;
  totalWords: number;
}

function mapApiToVocabItem(raw: RawApiVocabItem): VocabItem {
  const reading = String(raw.reading || raw.word || "");
  return {
    id: raw.id,
    lesson: raw.lesson,
    level: raw.level,
    topic: raw.topic,
    hiragana: reading,
    kanji: raw.word !== reading ? raw.word : "",
    romaji: wanakana.toRomaji(reading),
    hanViet: raw.hanViet ?? null,
    partOfSpeech: raw.partOfSpeech ?? null,
    meaning: raw.meaning,
    exampleJp: raw.exampleJp ?? null,
    exampleReading: raw.exampleReading ?? null,
    exampleMeaning: raw.exampleMeaning ?? null,
  };
}

// GET /vocab/lessons — Lấy danh sách bài Minna no Nihongo và số lượng từ
export async function fetchMinnaLessons(): Promise<MinnaLessonMeta[]> {
  const res = await fetch(`${API_BASE_URL}/vocab/lessons`, {
    headers: getAuthHeaders(),
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as {
    success?: boolean;
    data?: RawLessonSummaryItem[];
    message?: string;
  };
  if (!res.ok) {
    throw new Error(json?.message || "Không thể tải danh sách bài từ vựng");
  }
  if (!json.success || !Array.isArray(json.data)) return [];

  return json.data.map((item) => ({
    lesson: item.lesson,
    level: item.level === "N4" ? "N4" : "N5",
    title: item.title,
    totalWords: item.totalWords,
    learnedCount: 0,
  }));
}

// GET /vocab/lesson/:lesson — Lấy chi tiết từ vựng của một bài học
export async function fetchLessonDetail(lesson: number): Promise<{
  lesson: number;
  level: string;
  title: string;
  items: VocabItem[];
}> {
  const res = await fetch(`${API_BASE_URL}/vocab/lesson/${lesson}`, {
    headers: getAuthHeaders(),
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as {
    success?: boolean;
    data?: {
      lesson: number;
      level: string;
      title: string;
      items?: RawApiVocabItem[];
    };
    message?: string;
  };

  if (!res.ok || !json.success || !json.data) {
    return {
      lesson,
      level: lesson <= 25 ? "N5" : "N4",
      title: `Bài ${lesson}`,
      items: [],
    };
  }

  return {
    lesson: json.data.lesson,
    level: json.data.level,
    title: json.data.title,
    items: (json.data.items || []).map(mapApiToVocabItem),
  };
}

// GET /vocab/random — Lấy danh sách từ vựng ngẫu nhiên để ôn tập
export async function fetchRandomVocabList(
  level = "all",
  limit = 20,
): Promise<VocabItem[]> {
  const query = new URLSearchParams({
    level,
    limit: String(limit),
  });
  const res = await fetch(`${API_BASE_URL}/vocab/random?${query.toString()}`, {
    headers: getAuthHeaders(),
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as {
    success?: boolean;
    data?: RawApiVocabItem[];
    message?: string;
  };
  if (!res.ok) {
    throw new Error(json?.message || "Không thể tải từ vựng ngẫu nhiên");
  }
  if (!json.success || !Array.isArray(json.data)) return [];
  return json.data.map(mapApiToVocabItem);
}
