import * as wanakana from "wanakana";
import { VocabItem } from "@/types/vocab.types";
import { SavedVocabStatus, SavedVocabularyItem } from "@/types/auth.types";
import { VocabMemoryStatus } from "@/features/minna-vocab/VocabCard";

export type SortOption = "newest" | "oldest" | "lesson-asc" | "alpha";

export interface EnrichedSavedEntry {
  saved: SavedVocabularyItem;
  vocab: VocabItem;
  status: VocabMemoryStatus;
}

export const FRONT_TO_BACKEND_STATUS: Record<
  VocabMemoryStatus,
  SavedVocabStatus
> = {
  unlearned: "UNLEARNED",
  learning: "LEARNING",
  mastered: "MASTERED",
};

export const BACKEND_TO_FRONT_STATUS: Record<
  SavedVocabStatus,
  VocabMemoryStatus
> = {
  UNLEARNED: "unlearned",
  LEARNING: "learning",
  MASTERED: "mastered",
};

export const BADGE_PALETTE = [
  "bg-[#3C4BB4]",
  "bg-[#CC3A6F]",
  "bg-[#A9540B]",
  "bg-[#2E7D5B]",
];

export function mapSavedToVocabItem(saved: SavedVocabularyItem): VocabItem {
  const reading = String(saved.reading || saved.word || "");
  return {
    id: saved.vocabularyId ?? saved.id,
    lesson: saved.lesson,
    level: saved.level,
    hiragana: reading,
    kanji: saved.word !== reading ? saved.word : "",
    romaji: wanakana.toRomaji(reading),
    hanViet: saved.vocabulary?.hanViet ?? null,
    partOfSpeech: saved.vocabulary?.partOfSpeech ?? null,
    meaning: saved.meaning,
    exampleJp: saved.vocabulary?.exampleJp ?? null,
    exampleReading: saved.vocabulary?.exampleReading ?? null,
    exampleMeaning: saved.vocabulary?.exampleMeaning ?? null,
  };
}
