"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  BookOpen,
  Repeat,
  X,
  Bookmark,
  TrendingUp,
  LogOut,
  ShieldCheck,
  FileText,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { VoiceSelector } from "@/components/layout/VoiceSelector";
import {
  NAV_ITEMS,
  checkSubItemActive,
  getInitials,
} from "@/components/layout/nav.config";

const DRAWER_DURATION_MS = 300;
const emptySubscribe = () => () => {};

function MobileDrawer({
  open,
  onClose,
  currentPath,
  currentHash,
  onSelectHash,
}: {
  open: boolean;
  onClose: () => void;
  currentPath: string;
  currentHash: string;
  onSelectHash: (hash: string) => void;
}) {
  const { user, logout, savedVocabs, progress } = useAuth();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [keepVisible, setKeepVisible] = useState(false);
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!open) return;

    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEsc);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleEsc);
      setExpandedGroup(null);
      setKeepVisible(true);
      hideTimerRef.current = setTimeout(() => {
        setKeepVisible(false);
        hideTimerRef.current = null;
      }, DRAWER_DURATION_MS);
    };
  }, [open, onClose]);

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
      }
    };
  }, []);

  if (!mounted) return null;

  const isShown = open || keepVisible;

  return createPortal(
    <div
      aria-hidden={!open}
      className={`lg:hidden fixed inset-0 w-screen h-dvh z-50 flex justify-end ${
        isShown ? "visible" : "invisible pointer-events-none"
      }`}
    >
      <button
        type="button"
        aria-label="Đóng menu"
        onClick={onClose}
        className={`fixed inset-0 w-full h-full bg-black/50 cursor-pointer transition-opacity duration-300 ease-out ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />

      <aside
        className={`relative z-10 w-[82vw] max-w-sm h-full max-h-dvh bg-white border-l border-[#E6DFD0] shadow-2xl flex flex-col p-4 overflow-y-auto overscroll-contain shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="space-y-4 shrink-0">
          <div className="flex items-center justify-between pb-3 border-b border-[#E6DFD0]">
            <span className="text-sm font-extrabold text-[#1F2233]">
              Điều hướng
            </span>
            <button
              type="button"
              aria-label="Đóng menu"
              onClick={onClose}
              className="p-2 rounded-xl text-[#506078] hover:bg-[#ECEEFB]/70 hover:text-[#3C4BB4] transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {user ? (
            <div className="rounded-2xl bg-[#FAF6EE] border border-[#E6DFD0] p-3 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#3C4BB4] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                  {getInitials(user.fullName)}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-[#1F2233] truncate">
                    {user.fullName}
                  </div>
                  <div className="text-[11px] text-[#506078] truncate">
                    {user.email}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-1 pt-1 border-t border-[#E6DFD0] text-xs font-bold">
                <Link
                  href="/minna/saved"
                  onClick={onClose}
                  className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-white"
                >
                  <span className="flex items-center gap-2">
                    <Bookmark className="w-3.5 h-3.5 text-[#A9540B]" />
                    <span>Từ vựng đã lưu</span>
                  </span>
                  <span className="text-[11px] font-extrabold text-[#A9540B]">
                    {savedVocabs.length}
                  </span>
                </Link>
                <Link
                  href="/profile"
                  onClick={onClose}
                  className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-white"
                >
                  <span className="flex items-center gap-2">
                    <TrendingUp className="w-3.5 h-3.5 text-[#2E7D5B]" />
                    <span>Tiến độ học</span>
                  </span>
                  <span className="text-[11px] font-extrabold text-[#506078]">
                    N5: {Math.round(progress.N5)}% · N4:{" "}
                    {Math.round(progress.N4)}%
                  </span>
                </Link>
                {user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={onClose}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-[#A9540B] hover:bg-white"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Quản trị hệ thống</span>
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/login"
                onClick={onClose}
                className="py-2.5 rounded-xl border border-[#C7CEF5] bg-[#ECEEFB]/60 text-center text-xs font-extrabold text-[#3C4BB4]"
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                onClick={onClose}
                className="py-2.5 rounded-xl bg-[#3C4BB4] text-center text-xs font-extrabold text-white"
              >
                Đăng ký
              </Link>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/minna/vocab"
              onClick={onClose}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#FDEAF1] border border-[#F5C2D5] text-xs font-extrabold text-[#CC3A6F]"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>50 bài Từ vựng</span>
            </Link>
            <Link
              href="/minna/grammar"
              onClick={onClose}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#ECEEFB] border border-[#C7CEFA] text-xs font-extrabold text-[#3C4BB4]"
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span>50 bài Ngữ pháp</span>
            </Link>
          </div>

          <nav className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const prefix = item.matchPrefix || item.href;
              const isActive =
                item.href === "/"
                  ? currentPath === "/"
                  : currentPath.startsWith(prefix);

              if (!item.children) {
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={onClose}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-bold transition ${
                      isActive
                        ? "bg-[#ECEEFB] text-[#3C4BB4]"
                        : "text-[#1F2233] hover:bg-[#ECEEFB]/60"
                    }`}
                  >
                    <span>{item.label}</span>
                  </Link>
                );
              }

              const isExpanded = expandedGroup === item.label;

              return (
                <div
                  key={item.label}
                  className="rounded-xl border border-[#E6DFD0]/80 overflow-hidden"
                >
                  <div
                    className={`flex items-center justify-between ${
                      isActive ? "bg-[#ECEEFB]" : "bg-[#FAF6EE]/60"
                    }`}
                  >
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className={`flex-1 px-3.5 py-2.5 text-sm font-bold ${
                        isActive ? "text-[#3C4BB4]" : "text-[#1F2233]"
                      }`}
                    >
                      {item.label}
                    </Link>
                    <button
                      type="button"
                      aria-label={`Mở danh mục ${item.label}`}
                      aria-expanded={isExpanded}
                      onClick={() =>
                        setExpandedGroup((prev) =>
                          prev === item.label ? null : item.label,
                        )
                      }
                      className="px-3 py-2.5 text-[#506078] hover:text-[#3C4BB4] cursor-pointer"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  </div>

                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out ${
                      isExpanded
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="p-1.5 space-y-1 bg-white">
                        {item.children.map((sub) => {
                          const isSubActive = checkSubItemActive(
                            sub,
                            currentPath,
                            currentHash,
                          );
                          return (
                            <Link
                              key={sub.href}
                              href={sub.href}
                              onClick={() => {
                                onSelectHash(sub.part ? `#${sub.part}` : "");
                                onClose();
                              }}
                              className={`flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs transition ${
                                isSubActive
                                  ? "bg-[#ECEEFB] text-[#3C4BB4] font-extrabold"
                                  : "font-bold text-[#1F2233] hover:bg-[#ECEEFB]/60"
                              }`}
                            >
                              <span
                                className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                                  isSubActive
                                    ? "bg-[#3C4BB4] text-white"
                                    : item.label === "Minna"
                                      ? "bg-[#ECEEFB] text-[#3C4BB4]"
                                      : "bg-[#FDEBE7] text-[#C93A25]"
                                }`}
                              >
                                {item.label === "Minna" ? (
                                  <BookOpen className="w-3 h-3" />
                                ) : (
                                  <Repeat className="w-3 h-3" />
                                )}
                              </span>
                              <span className="truncate">{sub.label}</span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 mt-auto border-t border-[#E6DFD0] space-y-3 shrink-0">
          <div className="space-y-2">
            <div className="text-[11px] font-bold text-[#506078] uppercase tracking-wider">
              Giọng đọc luyện nghe
            </div>
            <VoiceSelector variant="drawer" drawerOpen={open} />
          </div>

          {user && (
            <button
              type="button"
              onClick={() => {
                onClose();
                logout();
              }}
              className="w-full py-2.5 rounded-xl bg-[#FDEBE7] text-[#C93A25] text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Đăng xuất</span>
            </button>
          )}
        </div>
      </aside>
    </div>,
    document.body,
  );
}

export function MobileDrawerContainer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname() || "";
  const prevPathRef = useRef(pathname);
  const [hashState, setHashState] = useState<{ path: string; hash: string }>({
    path: pathname,
    hash: "",
  });

  useEffect(() => {
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;
      onClose();
    }
  }, [pathname, onClose]);

  const currentHash = hashState.path === pathname ? hashState.hash : "";

  return (
    <MobileDrawer
      open={open}
      onClose={onClose}
      currentPath={pathname}
      currentHash={currentHash}
      onSelectHash={(nextHash) =>
        setHashState({ path: pathname, hash: nextHash })
      }
    />
  );
}
