"use client";

import { Suspense, useCallback, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/common/BrandLogo";
import { VoiceSelector } from "@/components/layout/VoiceSelector";
import { MinnaQuickSwitcher } from "@/components/layout/MinnaQuickSwitcher";
import {
  ActiveNavMenu,
  NavMenuContent,
} from "@/components/layout/DesktopNavMenu";
import { UserAccountMenu } from "@/components/layout/UserAccountMenu";
import { MobileDrawerContainer } from "@/components/layout/MobileDrawer";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleCloseMobile = useCallback(() => {
    setMobileOpen(false);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-[#E6DFD0] text-[#1F2233]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-3">
        <Link href="/" className="shrink-0">
          <BrandLogo />
        </Link>

        <Suspense
          fallback={
            <NavMenuContent
              currentPath=""
              currentHash=""
              onSelectHash={() => {}}
            />
          }
        >
          <ActiveNavMenu />
        </Suspense>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Hiện nút chọn giọng đọc từ màn hình tablet (sm+) trở lên */}
          <div className="hidden sm:block">
            <VoiceSelector />
          </div>

          {/* Chỉ hiện cụm tài khoản & 50 bài Minna trên Desktop (lg+) để không vỡ layout tablet */}
          <div className="hidden lg:flex items-center gap-2.5">
            <Suspense
              fallback={<div className="w-28 h-9 rounded-full bg-[#FAF6EE]" />}
            >
              <UserAccountMenu />
            </Suspense>
            <MinnaQuickSwitcher />
          </div>

          {/* Nút Hamburger dùng cho cả Mobile và Tablet (< 1024px) */}
          <button
            type="button"
            aria-label="Mở menu điều hướng"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-xl text-[#506078] hover:bg-[#ECEEFB]/70 hover:text-[#3C4BB4] transition cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      <Suspense fallback={null}>
        <MobileDrawerContainer open={mobileOpen} onClose={handleCloseMobile} />
      </Suspense>
    </header>
  );
}
