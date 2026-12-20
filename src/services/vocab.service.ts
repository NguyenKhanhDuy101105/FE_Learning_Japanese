import * as wanakana from "wanakana";
import { MinnaLessonMeta, VocabItem } from "@/types/vocab.types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

function mapApiToVocabItem(raw: any): VocabItem {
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
  const json = await res.json();
  if (!json.success) return [];

  return json.data.map((item: any) => ({
    lesson: item.lesson,
    level: item.level,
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
  const json = await res.json();
  if (!json.success) {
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
  const json = await res.json();
  if (!json.success) return [];
  return json.data.map(mapApiToVocabItem);
}
