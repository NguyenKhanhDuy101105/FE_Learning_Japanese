export type Role = "USER" | "ADMIN";
export type UserStatus = "ACTIVE" | "LOCKED";

export interface UserProfile {
  id: number;
  email: string;
  fullName: string;
  role: Role;
  status: UserStatus;
  preferredVoiceUri?: string | null;
  lastLoginAt?: string | null;
  createdAt: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  fullName: string;
}

export interface RegisterResponse {
  message: string;
  user: UserProfile;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: UserProfile;
}

// Re-export tạm để tương thích ngược với các file đang import từ auth.types
export type {
  SavedVocabStatus,
  SavedVocabularyItem,
  ToggleSavedVocabPayload,
  UpdateSavedVocabStatusPayload,
  LessonProgressItem,
  UserProgressSummary,
} from "./user.type";
export type {
  AdminUserSummary,
  AdminUserItem,
  AdminUsersOverviewResponse,
} from "./admin.types";
