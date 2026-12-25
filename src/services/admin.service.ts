import { apiFetch } from "@/lib/api-client";
import type {
  AdminUsersOverviewResponse,
  UserProfile,
  UserStatus,
} from "@/types/auth.types";

export const adminService = {
  // GET /admin/users — Lấy tổng quan và danh sách người dùng
  getUsersOverview() {
    return apiFetch<AdminUsersOverviewResponse>("/admin/users");
  },

  // PATCH /admin/users/:userId/status — Cập nhật trạng thái tài khoản người dùng
  updateUserStatus(userId: number, status: UserStatus) {
    return apiFetch<{ user: UserProfile }>(`/admin/users/${userId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },
};
