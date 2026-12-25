import { apiFetch } from "@/lib/api-client";
import type {
  LoginPayload,
  LoginResponse,
  RegisterPayload,
  RegisterResponse,
  UserProfile,
} from "@/types/auth.types";

export const authService = {
  // POST /auth/register — Đăng ký tài khoản mới
  register(payload: RegisterPayload) {
    return apiFetch<RegisterResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  // POST /auth/login — Đăng nhập và nhận access token
  login(payload: LoginPayload) {
    return apiFetch<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  // GET /auth/me — Lấy thông tin hồ sơ người dùng hiện tại
  getMe() {
    return apiFetch<{ user: UserProfile }>("/auth/me");
  },
};
