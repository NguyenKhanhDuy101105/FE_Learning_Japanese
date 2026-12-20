export interface VocabItem {
  id: number;
  lesson: number;
  level?: string;
  topic?: string;
  hiragana: string;
  kanji: string;
  romaji: string;
  hanViet?: string | null;
  partOfSpeech?: string | null;
  meaning: string;
  exampleJp?: string | null;
  exampleReading?: string | null;
  exampleMeaning?: string | null;
}

export interface MinnaLessonMeta {
  lesson: number;
  level: "N5" | "N4";
  title: string;
  totalWords: number;
  learnedCount: number;
}

export type VocabTabKey =
  | "list"
  | "flashcard"
  | "matching"
  | "quiz"
  | "typing"
  | "listening";
