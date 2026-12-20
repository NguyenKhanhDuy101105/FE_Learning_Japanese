import { apiFetch } from "@/lib/api-client";
import type {
  AdminUsersOverviewResponse,
  UserProfile,
  UserStatus,
} from "@/types/auth.types";

export const adminService = {
  getUsersOverview() {
    return apiFetch<AdminUsersOverviewResponse>("/admin/users");
  },

  updateUserStatus(userId: number, status: UserStatus) {
    return apiFetch<{ user: UserProfile }>(`/admin/users/${userId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },
};
