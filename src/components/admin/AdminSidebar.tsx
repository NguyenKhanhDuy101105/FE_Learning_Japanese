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
  ChevronsLeft,
  ChevronsRight,
  ChevronLeft,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ADMIN_NAV_ITEMS } from "./admin-nav.config";

const DRAWER_DURATION_MS = 300;
const emptySubscribe = () => () => {};

interface AdminSidebarProps {
  totalUsersCount?: number;
}

export function AdminSidebar({ totalUsersCount }: AdminSidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [keepVisible, setKeepVisible] = useState(false);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const setDrawerOpen = useCallback((nextOpen: boolean) => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }

    if (nextOpen) {
      setKeepVisible(true);
      setMobileOpen(true);
      return;
    }

    setMobileOpen(false);
    hideTimerRef.current = setTimeout(() => {
      setKeepVisible(false);
      hideTimerRef.current = null;
    }, DRAWER_DURATION_MS);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    document.addEventListener("keydown", handleEsc);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleEsc);
    };
  }, [mobileOpen, setDrawerOpen]);

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
    };
  }, []);

  const toggleButton = (
    <button
      type="button"
      onClick={() => setCollapsed((prev) => !prev)}
      title={collapsed ? "Phóng to sidebar" : "Thu gọn sidebar"}
      aria-label={collapsed ? "Phóng to sidebar" : "Thu gọn sidebar"}
      aria-expanded={!collapsed}
      className="hidden h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#E6DFD0] bg-white text-[#506078] shadow-[0_2px_0_#E6DFD0] transition hover:bg-[#FAF6EE] hover:text-[#3C4BB4] lg:inline-flex"
    >
      {collapsed ? (
        <ChevronsRight className="h-4 w-4" />
      ) : (
        <ChevronsLeft className="h-4 w-4" />
      )}
    </button>
  );

  const renderNavContent = (isCompact: boolean, isMobileDrawer = false) => (
    <div className="flex flex-1 flex-col justify-between gap-4">
      <div className="space-y-2">
        <div
          className={`flex items-center ${
            isCompact ? "justify-center pb-1" : "justify-between px-1"
          }`}
        >
          {!isCompact && (
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7A8699]">
              Quản lý
            </span>
          )}
          {toggleButton}
          {isMobileDrawer && (
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Đóng menu quản trị"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#E6DFD0] bg-[#FAF6EE] text-[#506078] transition hover:bg-[#ECEEFB]/70 hover:text-[#3C4BB4]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav className="space-y-1.5">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            const badgeText =
              item.id === "users" && typeof totalUsersCount === "number"
                ? String(totalUsersCount)
                : item.badge;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                title={isCompact ? item.label : undefined}
                className={`group flex items-start gap-2.5 rounded-2xl px-3 py-2.5 transition focus-visible:ring-2 focus-visible:ring-[#3C4BB4] focus-visible:outline-none ${
                  isCompact ? "items-center justify-center px-2" : ""
                } ${
                  active
                    ? "bg-[#3C4BB4] text-white shadow-[0_3px_0_#232C73]"
                    : "border border-[#E6DFD0]/80 bg-white/80 text-[#1F2233] hover:border-[#D8CBB6] hover:bg-[#FAF6EE]"
                }`}
              >
                <div
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                    active
                      ? "bg-white/15 text-white"
                      : "bg-[#ECEEFB] text-[#3C4BB4]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>

                {!isCompact && (
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="truncate text-xs font-extrabold">
                        {item.label}
                      </span>
                      {badgeText && (
                        <span
                          className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                            active
                              ? "bg-white text-[#232C73]"
                              : "border border-[#E8C98E] bg-[#FAF6EE] text-[#A9540B]"
                          }`}
                        >
                          {badgeText}
                        </span>
                      )}
                    </div>
                    <p
                      className={`mt-0.5 line-clamp-2 text-[11px] leading-snug ${
                        active ? "text-white/80" : "text-[#506078]"
                      }`}
                    >
                      {item.description}
                    </p>
                  </div>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {user && (
        <div className="space-y-2.5 border-t border-[#E6DFD0] pt-3">
          <Link
            href="/"
            onClick={() => setDrawerOpen(false)}
            title={isCompact ? "Về trang học" : undefined}
            className={`flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#F5C2D5] bg-[#FDEAF1] px-3 py-2 text-xs font-extrabold text-[#CC3A6F] transition hover:bg-[#FAD6E3] ${
              isCompact ? "px-2" : ""
            }`}
          >
            <ChevronLeft className="h-3.5 w-3.5 shrink-0" />
            {!isCompact && <span>Về trang học</span>}
          </Link>
        </div>
      )}
    </div>
  );

  const isDrawerShown = mobileOpen || keepVisible;

  return (
    <>
      <div className="flex items-center justify-end rounded-3xl border border-[#E6DFD0] bg-white/95 px-4 py-2.5 shadow-[0_6px_20px_rgba(35,44,115,0.05)] lg:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen(!mobileOpen)}
          aria-label="Mở menu quản trị"
          aria-expanded={mobileOpen}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E6DFD0] bg-[#FAF6EE] px-3 py-1.5 text-xs font-bold text-[#1F2233] shadow-[0_2px_0_#E6DFD0] transition hover:bg-[#ECEEFB]/70 hover:text-[#3C4BB4]"
        >
          {mobileOpen ? (
            <>
              <X className="h-4 w-4" />
              <span>Đóng</span>
            </>
          ) : (
            <>
              <Menu className="h-4 w-4" />
              <span>Danh mục</span>
            </>
          )}
        </button>
      </div>

      {mounted &&
        createPortal(
          <div
            aria-hidden={!mobileOpen}
            className={`fixed inset-0 z-50 flex h-dvh justify-start transition-[visibility] duration-300 lg:hidden ${
              isDrawerShown ? "visible" : "invisible pointer-events-none"
            }`}
          >
            <button
              type="button"
              aria-label="Đóng lớp phủ"
              onClick={() => setDrawerOpen(false)}
              className={`fixed inset-0 h-full w-full cursor-pointer bg-black/50 transition-opacity duration-300 ease-out ${
                mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            />
            <aside
              className={`relative z-10 flex h-full max-h-dvh w-72 max-w-[84vw] shrink-0 flex-col overflow-y-auto overscroll-contain rounded-none border-r border-[#E6DFD0] bg-white p-4 shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
                mobileOpen ? "translate-x-0" : "-translate-x-full"
              }`}
            >
              {renderNavContent(false, true)}
            </aside>
          </div>,
          document.body,
        )}

      <aside
        className={`hidden shrink-0 flex-col transition-[width] duration-200 ease-out lg:flex ${
          collapsed ? "w-19" : "w-1/5 min-w-57.5 max-w-71.25"
        }`}
      >
        <div className="sticky top-19 flex h-[calc(100dvh-5.75rem)] flex-col rounded-3xl border border-[#E6DFD0] bg-white/95 p-3.5 shadow-[0_6px_20px_rgba(35,44,115,0.06)]">
          {renderNavContent(collapsed)}
        </div>
      </aside>
    </>
  );
}
