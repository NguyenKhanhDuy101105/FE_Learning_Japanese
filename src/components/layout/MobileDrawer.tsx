"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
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
  const [keepVisible, setKeepVisible] = useState(open);
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleRequestClose = useCallback(() => {
    setExpandedGroup(null);
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    hideTimerRef.current = setTimeout(() => {
      setKeepVisible(false);
      hideTimerRef.current = null;
    }, DRAWER_DURATION_MS);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleRequestClose();
    };
    document.addEventListener("keydown", handleEsc);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open, handleRequestClose]);

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
    };
  }, []);

  if (!mounted) return null;

  const isShown = open || keepVisible;

  return createPortal(
    <div
      aria-hidden={!open}
      className={`fixed inset-0 z-50 flex h-dvh justify-end transition-[visibility] duration-300 lg:hidden ${
        isShown ? "visible" : "invisible pointer-events-none"
      }`}
    >
      <button
        type="button"
        aria-label="Đóng menu"
        onClick={handleRequestClose}
        className={`fixed inset-0 h-full w-full cursor-pointer bg-black/50 transition-opacity duration-300 ease-out ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        className={`relative z-10 flex h-full max-h-dvh w-[84vw] max-w-sm shrink-0 flex-col overflow-y-auto overscroll-contain border-l border-[#E6DFD0] bg-white p-4 shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="shrink-0 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E6DFD0] pb-3">
            <span className="text-sm font-extrabold text-[#1F2233]">
              Điều hướng
            </span>
            <button
              type="button"
              aria-label="Đóng menu"
              onClick={handleRequestClose}
              className="cursor-pointer rounded-xl p-2 text-[#506078] transition hover:bg-[#ECEEFB]/70 hover:text-[#3C4BB4]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {user ? (
            <div className="space-y-2.5 rounded-2xl border border-[#E6DFD0] bg-[#FAF6EE] p-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#3C4BB4] text-xs font-extrabold text-white">
                  {getInitials(user.fullName)}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-xs font-extrabold text-[#1F2233]">
                    {user.fullName}
                  </div>
                  <div className="truncate text-[11px] text-[#506078]">
                    {user.email}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-1 border-t border-[#E6DFD0] pt-1 text-xs font-bold">
                <Link
                  href="/minna/saved"
                  onClick={handleRequestClose}
                  className="flex items-center justify-between rounded-lg px-2 py-1.5 hover:bg-white"
                >
                  <span className="flex items-center gap-2">
                    <Bookmark className="h-3.5 w-3.5 text-[#A9540B]" />
                    <span>Từ vựng đã lưu</span>
                  </span>
                  <span className="text-[11px] font-extrabold text-[#A9540B]">
                    {savedVocabs.length}
                  </span>
                </Link>
                <Link
                  href="/profile"
                  onClick={handleRequestClose}
                  className="flex items-center justify-between rounded-lg px-2 py-1.5 hover:bg-white"
                >
                  <span className="flex items-center gap-2">
                    <TrendingUp className="h-3.5 w-3.5 text-[#2E7D5B]" />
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
                    onClick={handleRequestClose}
                    className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[#A9540B] hover:bg-white"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Quản trị hệ thống</span>
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/login"
                onClick={handleRequestClose}
                className="rounded-xl border border-[#C7CEF5] bg-[#ECEEFB]/60 py-2.5 text-center text-xs font-extrabold text-[#3C4BB4]"
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                onClick={handleRequestClose}
                className="rounded-xl bg-[#3C4BB4] py-2.5 text-center text-xs font-extrabold text-white"
              >
                Đăng ký
              </Link>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/minna/vocab"
              onClick={handleRequestClose}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#F5C2D5] bg-[#FDEAF1] px-3 py-2.5 text-xs font-extrabold text-[#CC3A6F]"
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              <span>50 bài Từ vựng</span>
            </Link>
            <Link
              href="/minna/grammar"
              onClick={handleRequestClose}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#C7CEFA] bg-[#ECEEFB] px-3 py-2.5 text-xs font-extrabold text-[#3C4BB4]"
            >
              <FileText className="h-3.5 w-3.5 shrink-0" />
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
                    onClick={handleRequestClose}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-bold transition ${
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
                  className="overflow-hidden rounded-xl border border-[#E6DFD0]/80"
                >
                  <div
                    className={`flex items-center justify-between ${
                      isActive ? "bg-[#ECEEFB]" : "bg-[#FAF6EE]/60"
                    }`}
                  >
                    <Link
                      href={item.href}
                      onClick={handleRequestClose}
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
                      className="cursor-pointer px-3 py-2.5 text-[#506078] hover:text-[#3C4BB4]"
                    >
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  </div>

                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                      isExpanded
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="space-y-1 bg-white p-1.5">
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
                                handleRequestClose();
                              }}
                              className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs transition ${
                                isSubActive
                                  ? "bg-[#ECEEFB] font-extrabold text-[#3C4BB4]"
                                  : "font-bold text-[#1F2233] hover:bg-[#ECEEFB]/60"
                              }`}
                            >
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md ${
                                  isSubActive
                                    ? "bg-[#3C4BB4] text-white"
                                    : item.label === "Minna"
                                      ? "bg-[#ECEEFB] text-[#3C4BB4]"
                                      : "bg-[#FDEBE7] text-[#C93A25]"
                                }`}
                              >
                                {item.label === "Minna" ? (
                                  <BookOpen className="h-3 w-3" />
                                ) : (
                                  <Repeat className="h-3 w-3" />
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

            <div className="overflow-hidden rounded-xl border border-[#E6DFD0]/80">
              <div
                className={`flex items-center justify-between ${
                  currentPath.startsWith("/jlpt")
                    ? "bg-[#ECEEFB]"
                    : "bg-[#FAF6EE]/60"
                }`}
              >
                <Link
                  href="/jlpt"
                  onClick={handleRequestClose}
                  className={`flex-1 px-3.5 py-2.5 text-sm font-bold ${
                    currentPath.startsWith("/jlpt")
                      ? "text-[#3C4BB4]"
                      : "text-[#1F2233]"
                  }`}
                >
                  JLPT
                </Link>
                <button
                  type="button"
                  aria-label="Mở danh mục JLPT"
                  aria-expanded={expandedGroup === "JLPT"}
                  onClick={() =>
                    setExpandedGroup((prev) =>
                      prev === "JLPT" ? null : "JLPT",
                    )
                  }
                  className="cursor-pointer px-3 py-2.5 text-[#506078] hover:text-[#3C4BB4]"
                >
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-200 ${
                      expandedGroup === "JLPT" ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </div>

              <div
                className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                  expandedGroup === "JLPT"
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="space-y-1 bg-white p-1.5">
                    {(["N5", "N4", "N3", "N2", "N1"] as const).map((level) => (
                      <Link
                        key={level}
                        href={`/jlpt?level=${level}`}
                        onClick={handleRequestClose}
                        className="flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-bold text-[#1F2233] hover:bg-[#ECEEFB]/60"
                      >
                        <span>Luyện đề {level}</span>
                        <span className="text-[10px] font-extrabold text-[#3C4BB4]">
                          {level}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </nav>
        </div>

        <div className="mt-auto shrink-0 space-y-3 border-t border-[#E6DFD0] pt-4">
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#506078]">
              Giọng đọc luyện nghe
            </div>
            <VoiceSelector variant="drawer" drawerOpen={open} />
          </div>

          {user && (
            <button
              type="button"
              onClick={() => {
                handleRequestClose();
                logout();
              }}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FDEBE7] py-2.5 text-xs font-extrabold text-[#C93A25]"
            >
              <LogOut className="h-4 w-4" />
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
      key={open ? "open" : "closed"}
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
