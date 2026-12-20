export type GrammarExerciseType =
  | "CUE_WRITING"
  | "REORDER"
  | "TRANSLATE_VI_JP"
  | "TRANSLATE_JP_VI";

export interface BreakdownRow {
  col1: string;
  col2: string;
  col3: string;
}

export interface DialogueRow {
  jp: string;
  vi: string;
}

export interface ExampleRow {
  jp: string;
  vi: string;
}

export interface GrammarPoint {
  id: number;
  lesson: number;
  level: string;
  order: number;
  pattern: string;
  meaning: string;
  formula?: string | null;
  explanation?: string | null;
  breakdown?: BreakdownRow[] | null;
  dialogues?: DialogueRow[] | null;
  note?: string | null;
  examples: ExampleRow[];
}

export interface GrammarExercise {
  id: number;
  lesson: number;
  grammarPointId?: number | null;
  type: GrammarExerciseType;
  prompt: string;
  tokens?: string[] | null;
  answer: string;
  acceptedAnswers?: string[] | null;
  explanation?: string | null;
}

export interface GrammarLessonSummary {
  lesson: number;
  level: string;
  title: string;
  totalPatterns: number;
}

export interface GrammarLessonDetail {
  lesson: number;
  level: string;
  title: string;
  points: GrammarPoint[];
  exercises: GrammarExercise[];
}

export interface GradeResult {
  isCorrect: boolean;
  score: number;
  feedback: string;
  suggestedAnswer: string;
}
