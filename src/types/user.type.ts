import type { VocabMemoryStatus } from "@/features/minna-vocab/VocabCard";

export type SavedVocabStatus = "UNLEARNED" | "LEARNING" | "MASTERED";
export type VocabMemoryStatusApi = "UNLEARNED" | "LEARNING" | "MASTERED";

export interface SavedVocabularyItem {
  id: number;
  userId: number;
  vocabularyId: number | null;
  vocabKey: string;
  level: "N5" | "N4";
  lesson: number;
  word: string;
  reading: string;
  meaning: string;
  status: SavedVocabStatus;
  createdAt: string;
  updatedAt?: string;
  vocabulary?: {
    hanViet: string | null;
    partOfSpeech: string | null;
    exampleJp: string | null;
    exampleReading: string | null;
    exampleMeaning: string | null;
  } | null;
}

export interface ToggleSavedVocabPayload {
  vocabularyId?: number;
  vocabKey: string;
  level: "N5" | "N4";
  lesson: number;
  word: string;
  reading: string;
  meaning: string;
}

export interface UpdateSavedVocabStatusPayload {
  vocabKey: string;
  status: SavedVocabStatus;
}

export interface LessonProgressItem {
  level: "N5" | "N4";
  lesson: number;
  completedWords?: number;
  totalWords?: number;
  progressPct: string | number;
  isCompleted: boolean;
}

export interface UserProgressSummary {
  N5: number;
  N4: number;
  lessons: LessonProgressItem[];
}

export interface LessonProgressDetail {
  id?: number;
  userId?: number;
  level: "N5" | "N4" | string;
  lesson: number;
  completedWords: number;
  totalWords: number;
  progressPct: number | string;
  isCompleted: boolean;
  updatedAt?: string;
}

export interface LessonWordProgressResponse {
  lesson: number;
  level: "N5" | "N4" | string;
  progress: LessonProgressDetail;
  statusMap: Record<string, VocabMemoryStatus>;
}

export interface UpdateWordProgressPayload {
  status: VocabMemoryStatusApi;
}

export interface UpdateWordProgressResponse {
  vocabularyId: number;
  status: VocabMemoryStatus;
  lessonProgress: LessonProgressDetail;
}
