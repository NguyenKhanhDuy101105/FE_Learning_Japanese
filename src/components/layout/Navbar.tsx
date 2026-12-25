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
import { JlptNavDropdown } from "@/components/layout/JlptNavDropdown";
import { UserAccountMenu } from "@/components/layout/UserAccountMenu";
import { MobileDrawerContainer } from "@/components/layout/MobileDrawer";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleCloseMobile = useCallback(() => {
    setMobileOpen(false);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full overflow-x-clip border-b border-[#E6DFD0] bg-white/95 text-[#1F2233] backdrop-blur-md">
      <div className="mx-auto flex h-15 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link href="/" className="min-w-0 shrink-0">
          <BrandLogo />
        </Link>

        <div className="hidden min-w-0 items-center gap-1 lg:flex">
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

          <JlptNavDropdown />
        </div>

        <div className="flex shrink-0 items-center gap-2 lg:gap-2.5">
          <div className="hidden items-center gap-2.5 lg:flex">
            <VoiceSelector />
            <Suspense
              fallback={<div className="h-9 w-28 rounded-full bg-[#FAF6EE]" />}
            >
              <UserAccountMenu />
            </Suspense>
            <MinnaQuickSwitcher />
          </div>

          <button
            type="button"
            aria-label="Mở menu điều hướng"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="cursor-pointer rounded-xl p-2 text-[#506078] transition hover:bg-[#ECEEFB]/70 hover:text-[#3C4BB4] lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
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
