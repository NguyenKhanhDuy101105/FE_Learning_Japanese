import * as wanakana from "wanakana";
import { MinnaLessonMeta, VocabItem } from "@/types/vocab.types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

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

export async function fetchMinnaLessons(): Promise<MinnaLessonMeta[]> {
  const res = await fetch(`${API_BASE_URL}/vocab/lessons`);
  const json = (await res.json()) as {
    success: boolean;
    data?: RawLessonSummaryItem[];
  };
  if (!json.success || !Array.isArray(json.data)) return [];

  return json.data.map((item) => ({
    lesson: item.lesson,
    level: item.level === "N4" ? "N4" : "N5",
    title: item.title,
    totalWords: item.totalWords,
    learnedCount: 0,
  }));
}

export async function fetchLessonDetail(lesson: number): Promise<{
  lesson: number;
  level: string;
  title: string;
  items: VocabItem[];
}> {
  const res = await fetch(`${API_BASE_URL}/vocab/lesson/${lesson}`);
  const json = (await res.json()) as {
    success: boolean;
    data?: {
      lesson: number;
      level: string;
      title: string;
      items?: RawApiVocabItem[];
    };
  };

  if (!json.success || !json.data) {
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

export async function fetchRandomVocabList(
  level = "all",
  limit = 20,
): Promise<VocabItem[]> {
  const res = await fetch(
    `${API_BASE_URL}/vocab/random?level=${level}&limit=${limit}`,
  );
  const json = (await res.json()) as {
    success: boolean;
    data?: RawApiVocabItem[];
  };
  if (!json.success || !Array.isArray(json.data)) return [];
  return json.data.map(mapApiToVocabItem);
}
