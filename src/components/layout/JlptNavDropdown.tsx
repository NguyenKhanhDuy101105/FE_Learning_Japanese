"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Layers } from "lucide-react";

const JLPT_LEVELS = [
  {
    level: "N5",
    label: "Đề thi JLPT N5",
    desc: "Sơ cấp cơ bản · Từ vựng, ngữ pháp, nghe",
    href: "/jlpt?level=N5",
    badgeClass: "bg-[#FDEAF1] text-[#CC3A6F]",
  },
  {
    level: "N4",
    label: "Đề thi JLPT N4",
    desc: "Sơ cấp nâng cao · Đọc hiểu & hội thoại",
    href: "/jlpt?level=N4",
    badgeClass: "bg-[#ECEEFB] text-[#3C4BB4]",
  },
  {
    level: "N3",
    label: "Đề thi JLPT N3",
    desc: "Trung cấp · Sắc thái & bài nghe dài",
    href: "/jlpt?level=N3",
    badgeClass: "bg-[#E6F4EC] text-[#2E7D5B]",
  },
  {
    level: "N2",
    label: "Đề thi JLPT N2",
    desc: "Trung cao cấp · Báo chí & ngữ cảnh chuẩn",
    href: "/jlpt?level=N2",
    badgeClass: "bg-[#FFF1D6] text-[#A9540B]",
  },
  {
    level: "N1",
    label: "Đề thi JLPT N1",
    desc: "Cao cấp · Tổng hợp toàn diện",
    href: "/jlpt?level=N1",
    badgeClass: "bg-[#FDEBE7] text-[#C93A25]",
  },
] as const;

export function JlptNavDropdown() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [isTouchOrTablet, setIsTouchOrTablet] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const isJlptActive = pathname?.startsWith("/jlpt");

  useEffect(() => {
    const updateDeviceMode = () => {
      if (typeof window === "undefined") return;
      const coarse = window.matchMedia(
        "(hover: none), (pointer: coarse)",
      ).matches;
      const belowDesktop = window.innerWidth < 1024;
      setIsTouchOrTablet(coarse || belowDesktop);
    };

    updateDeviceMode();
    window.addEventListener("resize", updateDeviceMode);
    return () => window.removeEventListener("resize", updateDeviceMode);
  }, []);

  useEffect(() => {
    const handleOutside = (event: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleTriggerClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (isTouchOrTablet) {
      event.preventDefault();
      setOpen((prev) => !prev);
      return;
    }
    setOpen(false);
  };

  return (
    <div
      ref={containerRef}
      className="relative shrink-0"
      onMouseEnter={() => {
        if (!isTouchOrTablet) setOpen(true);
      }}
      onMouseLeave={() => {
        if (!isTouchOrTablet) setOpen(false);
      }}
    >
      <Link
        href="/jlpt"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={handleTriggerClick}
        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-semibold transition whitespace-nowrap ${
          isJlptActive || open
            ? "bg-[#ECEEFB]/70 text-[#3C4BB4]"
            : "text-[#506078] hover:bg-[#FAF6EE] hover:text-[#3C4BB4]"
        }`}
      >
        <span>JLPT</span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </Link>

      <div
        role="menu"
        className={`transition-all duration-200 ease-out absolute left-0 lg:left-1/2 lg:-translate-x-1/2 top-full pt-2 w-76 max-w-[calc(100vw-2rem)] z-50 ${
          open
            ? "visible opacity-100 translate-y-0"
            : "invisible opacity-0 -translate-y-1.5 pointer-events-none"
        }`}
      >
        <div className="bg-white text-[#1F2233] rounded-2xl shadow-2xl border border-[#E6DFD0] p-2 space-y-1">
          <Link
            href="/jlpt"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#FAF6EE] hover:bg-[#ECEEFB] text-xs font-extrabold text-[#232C73] transition"
          >
            <span className="flex items-center gap-2 min-w-0">
              <Layers className="w-4 h-4 text-[#3C4BB4] shrink-0" />
              <span className="truncate">Tất cả đề thi (N5 – N1)</span>
            </span>
            <span className="px-1.5 py-0.5 rounded-md bg-white border border-[#E6DFD0] text-[10px] text-[#506078] shrink-0">
              Tổng hợp
            </span>
          </Link>

          <div className="h-px bg-[#E6DFD0]/70 my-1" />

          {JLPT_LEVELS.map((item) => (
            <Link
              key={item.level}
              href={item.href}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-start gap-2.5 px-3 py-2 rounded-xl hover:bg-[#FAF6EE] transition group"
            >
              <span
                className={`mt-0.5 px-2 py-0.5 rounded-md text-[11px] font-extrabold shrink-0 ${item.badgeClass}`}
              >
                {item.level}
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#1F2233] group-hover:text-[#3C4BB4] truncate">
                  {item.label}
                </div>
                <div className="text-[11px] text-[#506078] truncate">
                  {item.desc}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
