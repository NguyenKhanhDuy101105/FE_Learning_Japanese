"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  User,
  Bookmark,
  TrendingUp,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getInitials } from "@/components/layout/nav.config";

const emptySubscribe = () => () => {};

export function UserAccountMenu() {
  const pathname = usePathname() || "";
  const { user, loading, logout, savedVocabs, progress } = useAuth();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const open = openForPath === pathname;
  const setOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    setOpenForPath((prev) => {
      const currentOpen = prev === pathname;
      const targetOpen = typeof next === "function" ? next(currentOpen) : next;
      return targetOpen ? pathname : null;
    });
  };

  useEffect(() => {
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenForPath(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenForPath(null);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  if (!mounted || loading) {
    return (
      <div className="hidden lg:block w-28 h-9 rounded-full bg-[#FAF6EE]" />
    );
  }

  if (!user) {
    return (
      <div className="hidden lg:flex items-center gap-2">
        <Link
          href="/login"
          className="px-3.5 py-2 rounded-xl text-xs font-extrabold text-[#3C4BB4] hover:bg-[#ECEEFB]/70 transition"
        >
          Đăng nhập
        </Link>
        <Link
          href="/register"
          className="px-3.5 py-2 rounded-xl bg-[#3C4BB4] hover:bg-[#232C73] text-white text-xs font-extrabold transition"
        >
          Đăng ký
        </Link>
      </div>
    );
  }

  const initial = getInitials(user.fullName);

  return (
    <div ref={menuRef} className="relative hidden lg:block group">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-[#E6DFD0] bg-[#FAF6EE]/80 hover:bg-[#ECEEFB]/70 hover:border-[#C7CEF5] group-hover:bg-[#ECEEFB]/70 group-hover:border-[#C7CEF5] transition cursor-pointer"
      >
        <span className="w-7 h-7 rounded-full bg-[#3C4BB4] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
          {initial}
        </span>
        <span className="max-w-32 truncate text-xs font-extrabold text-[#1F2233]">
          {user.fullName}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#506078] transition-transform duration-150 lg:group-hover:rotate-180 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <div
        className={`absolute right-0 top-full pt-2 w-68 z-50 transition-all duration-150 ${
          open
            ? "visible opacity-100"
            : "invisible opacity-0 lg:group-hover:visible lg:group-hover:opacity-100"
        }`}
      >
        <div className="rounded-2xl bg-white border border-[#E6DFD0] shadow-lg overflow-hidden">
          <div className="p-3.5 bg-[#FAF6EE]/70 border-b border-[#E6DFD0] flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#3C4BB4] text-white text-sm font-extrabold flex items-center justify-center shrink-0">
              {initial}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-extrabold text-[#1F2233] truncate">
                {user.fullName}
              </div>
              <div className="text-xs text-[#506078] truncate">
                {user.email}
              </div>
            </div>
          </div>

          <div className="p-1.5 space-y-0.5 text-xs font-bold text-[#1F2233]">
            <Link
              href="/profile"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[#ECEEFB]/70 hover:text-[#3C4BB4] transition"
            >
              <User className="w-4 h-4 text-[#3C4BB4]" />
              <span>Hồ sơ cá nhân</span>
            </Link>

            <Link
              href="/minna/saved"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[#ECEEFB]/70 hover:text-[#3C4BB4] transition"
            >
              <span className="flex items-center gap-2.5">
                <Bookmark className="w-4 h-4 text-[#A9540B]" />
                <span>Từ vựng đã lưu</span>
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#FFF1D6] text-[#A9540B] text-[11px] font-extrabold">
                {savedVocabs.length}
              </span>
            </Link>

            <Link
              href="/profile#progress"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[#ECEEFB]/70 hover:text-[#3C4BB4] transition"
            >
              <span className="flex items-center gap-2.5">
                <TrendingUp className="w-4 h-4 text-[#2E7D5B]" />
                <span>Tiến độ học</span>
              </span>
              <span className="text-[11px] font-extrabold text-[#506078]">
                N5: {Math.round(progress.N5)}% · N4: {Math.round(progress.N4)}%
              </span>
            </Link>

            {user.role === "ADMIN" && (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[#FFF1D6]/70 text-[#A9540B] transition"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Quản trị hệ thống</span>
              </Link>
            )}
          </div>

          <div className="p-1.5 border-t border-[#E6DFD0]">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                logout();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-extrabold text-[#C93A25] hover:bg-[#FDEBE7] transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
