"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Mail,
  Lock,
  Sparkles,
  BookOpen,
  Bookmark,
  Flame,
} from "lucide-react";
import { authService } from "@/services/auth.service";
import { ApiError } from "@/lib/api-client";
import { showToast } from "@/lib/toast";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await authService.register({ fullName, email, password });
      showToast.success(res.message || "Đăng ký tài khoản thành công!");
      router.push("/login");
    } catch (err) {
      if (err instanceof ApiError) {
        showToast.error(err.message);
      } else {
        showToast.error("Không thể đăng ký tài khoản lúc này.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-60px)] bg-[#FAF6EE] bg-[radial-gradient(#E6DFD0_1px,transparent_1px)] bg-size-[20px_20px] flex items-center justify-center py-8 px-4 sm:px-6">
      <div className="w-full max-w-5xl rounded-3xl bg-white border border-[#E6DFD0] shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 relative overflow-hidden bg-linear-to-br from-[#232C73] via-[#2F3C96] to-[#3C4BB4] text-white p-7 sm:p-9 flex flex-col justify-between">
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute -bottom-6 -right-4 text-[140px] font-black text-white/5 leading-none"
          >
            日本語
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-14 -right-14 w-52 h-52 rounded-full bg-[#F4A4C0]/15 blur-2xl"
          />

          <div className="relative z-10 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/12 border border-white/20 text-xs font-bold text-[#FFF1D6]">
              <Sparkles className="w-3.5 h-3.5 text-[#F4A4C0]" />
              <span>いっしょに日本語</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              Cùng Duy học tiếng Nhật mỗi ngày
            </h2>

            <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
              Tạo tài khoản để lưu tiến độ và quay lại đúng chỗ bạn đang học.
            </p>

            <ul className="space-y-3 pt-2 text-xs sm:text-sm font-semibold text-white/90">
              <li className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-xl bg-white/12 flex items-center justify-center shrink-0">
                  <BookOpen className="w-3.5 h-3.5 text-[#F8BBD0]" />
                </span>
                <span>Lưu tiến độ từng bài học</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-xl bg-white/12 flex items-center justify-center shrink-0">
                  <Bookmark className="w-3.5 h-3.5 text-[#FFF1D6]" />
                </span>
                <span>Ôn lại từ vựng đã lưu</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-xl bg-white/12 flex items-center justify-center shrink-0">
                  <Flame className="w-3.5 h-3.5 text-[#F4A4C0]" />
                </span>
                <span>Giữ chuỗi ngày học liên tục</span>
              </li>
            </ul>
          </div>

          <div className="relative z-10 pt-8 text-xs font-bold text-white/70">
            Minna no Nihongo · N5 & N4
          </div>
        </div>

        <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-extrabold text-[#1F2233]">
              Tạo tài khoản
            </h1>
            <p className="text-xs sm:text-sm text-[#506078]">
              Miễn phí, chỉ mất chưa đến một phút.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="register-name"
                className="block text-xs font-extrabold text-[#1F2233]"
              >
                Họ và tên
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#506078] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="register-name"
                  type="text"
                  required
                  minLength={2}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nguyễn Khánh Duy"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E6DFD0] bg-[#FAF6EE]/50 text-sm text-[#1F2233] placeholder:text-[#506078]/60 focus:outline-none focus:border-[#3C4BB4] focus:bg-white transition"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="register-email"
                className="block text-xs font-extrabold text-[#1F2233]"
              >
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#506078] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="register-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="duy@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E6DFD0] bg-[#FAF6EE]/50 text-sm text-[#1F2233] placeholder:text-[#506078]/60 focus:outline-none focus:border-[#3C4BB4] focus:bg-white transition"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="register-password"
                className="block text-xs font-extrabold text-[#1F2233]"
              >
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#506078] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="register-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Tối thiểu 6 ký tự"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E6DFD0] bg-[#FAF6EE]/50 text-sm text-[#1F2233] placeholder:text-[#506078]/60 focus:outline-none focus:border-[#3C4BB4] focus:bg-white transition"
                />
              </div>
              <p className="text-[11px] font-medium text-[#506078]">
                Dùng ít nhất 6 ký tự.
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-2xl bg-[#3C4BB4] hover:bg-[#232C73] disabled:opacity-60 text-white text-sm font-extrabold transition cursor-pointer"
            >
              {submitting ? "Đang tạo tài khoản..." : "Đăng ký"}
            </button>
          </form>

          <p className="text-center text-xs font-semibold text-[#506078]">
            Đã có tài khoản?{" "}
            <Link
              href="/login"
              className="font-extrabold text-[#3C4BB4] hover:underline"
            >
              Đăng nhập
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
