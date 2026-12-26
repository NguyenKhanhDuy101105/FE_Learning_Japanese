export type JlptLevel = "N5" | "N4" | "N3" | "N2" | "N1";

export type JlptSectionKey =
  | "vocab"
  | "grammar"
  | "reading"
  | "grammar_reading"
  | "language_reading"
  | "listening";

export type JlptScoringGroup = "language" | "reading" | "listening";

export type JlptAttemptStatus = "in_progress" | "submitted" | "expired";

export interface JlptExamSummary {
  id: number;
  code: string;
  level: JlptLevel;
  title: string;
  description: string | null;
  totalScore: number;
  passTotalScore: number;
  isPublished: boolean;
  totalDurationSeconds: number;
  totalQuestions: number;
}

export interface JlptStimulusDto {
  id: number;
  title: string | null;
  passageText: string | null;
  passageTextB: string | null;
  audioUrl: string | null;
  imageUrl: string | null;
  transcript?: string | null;
  orderIndex: number;
}

export interface JlptQuestionDto {
  id: number;
  stimulusGroupId: number | null;
  questionNumber: number;
  prompt: string;
  option1: string;
  option2: string;
  option3: string;
  option4: string;
  correctIndex?: number | null;
  points: number | string;
  explanation?: string | null;
}

export interface JlptMondaiDto {
  id: number;
  mondaiCode: string;
  title: string;
  instruction: string | null;
  orderIndex: number;
  stimuli: JlptStimulusDto[];
  questions: JlptQuestionDto[];
}

export interface JlptSectionDto {
  id: number;
  sectionKey: JlptSectionKey;
  scoringGroup: JlptScoringGroup;
  title: string;
  durationSeconds: number;
  orderIndex: number;
  mondais: JlptMondaiDto[];
}

export interface JlptExamDetail {
  id: number;
  code: string;
  level: JlptLevel;
  title: string;
  description: string | null;
  totalScore: number;
  passTotalScore: number;
  isPublished: boolean;
  sections: JlptSectionDto[];
}

export interface JlptAnswerDraft {
  questionId: number;
  selectedIndex: number | null;
}

export interface JlptAttemptDto {
  id: number;
  examId: number;
  userId: number;
  status: JlptAttemptStatus;
  startedAt: string;
  submittedAt: string | null;
  answers: Array<{
    questionId: number;
    selectedIndex: number | null;
  }>;
}

export interface JlptSubmitDetail {
  questionId: number;
  selectedIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string | null;
  transcript: string | null;
}

export interface JlptSubmitResult {
  attemptId: number;
  status: "submitted";
  scoreLanguage: number;
  scoreReading: number;
  scoreListening: number;
  totalScore: number;
  isPassed: boolean;
  details: JlptSubmitDetail[];
}

export interface CreateJlptExamPayload {
  code: string;
  level: JlptLevel;
  title: string;
  description?: string;
  totalScore?: number;
  passTotalScore?: number;
}

export interface ImportQuestionPayload {
  stimulusGroupIndex?: number | null;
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

export interface ImportStimulusPayload {
  title?: string | null;
  passageText?: string | null;
  passageTextB?: string | null;
  audioUrl?: string | null;
  imageUrl?: string | null;
  transcript?: string | null;
  orderIndex?: number;
}

export interface ImportMondaiPayload {
  sectionKey: JlptSectionKey;
  mondaiCode: string;
  title: string;
  instruction?: string | null;
  orderIndex?: number;
  stimuli?: ImportStimulusPayload[];
  questions: ImportQuestionPayload[];
}

export interface ImportJlptContentPayload {
  replaceExisting?: boolean;
  mondais: ImportMondaiPayload[];
}

export interface ImportJlptContentResult {
  examId: number;
  importedMondais: number;
  importedStimuli: number;
  importedQuestions: number;
}

export type DraftAnswerItem = JlptAnswerDraft;
export type SectionKey = JlptSectionKey;

export interface JlptExamAttemptSummary {
  attemptId: number;
  status: "IN_PROGRESS" | "SUBMITTED";
  answeredCount: number;
  score?: number;
  passed?: boolean;
}

export interface JlptReviewItem {
  questionId: number;
  number: number;
  sectionLabel: string;
  prompt: string;
  isCorrect: boolean;
  userAnswerLabel: string;
  correctAnswerLabel: string;
  explanation?: string;
  transcript?: string;
}

export interface JlptAttemptResult {
  attemptId: number;
  examTitle: string;
  totalScore: number;
  passScore: number;
  passed: boolean;
  sectionScores: { label: string; score: number; max: number }[];
  items: JlptReviewItem[];
}
