export type VerbFormKey =
  | "masu"
  | "dictionary"
  | "nai"
  | "te"
  | "ta"
  | "potential"
  | "volitional"
  | "imperative"
  | "prohibitive"
  | "conditional"
  | "passive"
  | "causative"
  | "causativePassive";

export type QuizResultStatus = "idle" | "correct" | "wrong";

export type DisplayMode = "kanji-furigana" | "kanji" | "hiragana";

export interface VerbQuestion {
  id: number;
  level: string;
  lesson: string;
  group: number;
  meaning: string;
  particle?: string;
  prompt: string;
  promptReading?: string;
  reading: string;
  expectedAnswers: string[];
}

export interface PracticeFilterParams {
  sourceForm: string;
  targetForm: VerbFormKey;
  group: string;
  level: string;
  limit?: number;
}
