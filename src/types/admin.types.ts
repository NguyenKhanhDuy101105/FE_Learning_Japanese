import type { Role, UserStatus } from "./auth.types";

export interface AdminUserSummary {
  totalUsers: number;
  activeUsers: number;
  lockedUsers: number;
  adminUsers: number;
}

export interface AdminUserItem {
  id: number;
  email: string;
  fullName: string;
  role: Role;
  status: UserStatus;
  lastLoginAt: string | null;
  createdAt: string;
  n5Percent: number;
  n4Percent: number;
  savedVocabCount: number;
}

export interface AdminUsersOverviewResponse {
  summary: AdminUserSummary;
  users: AdminUserItem[];
}
