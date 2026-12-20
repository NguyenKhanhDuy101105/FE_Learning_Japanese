"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, BookOpen, Repeat } from "lucide-react";
import { NAV_ITEMS, checkSubItemActive } from "@/components/layout/nav.config";

export function NavMenuContent({
  currentPath,
  currentHash,
  onSelectHash,
}: {
  currentPath: string;
  currentHash: string;
  onSelectHash: (hash: string) => void;
}) {
  return (
    <nav className="hidden lg:flex items-center gap-1.5">
      {NAV_ITEMS.map((item) => {
        const prefix = item.matchPrefix || item.href;
        const isActive =
          item.href === "/"
            ? currentPath === "/"
            : currentPath.startsWith(prefix);

        if (item.children) {
          return (
            <div key={item.label} className="relative group">
              <Link
                href={item.href}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition ${
                  isActive
                    ? "bg-[#ECEEFB] text-[#3C4BB4]"
                    : "text-[#506078] hover:bg-[#ECEEFB]/60 hover:text-[#3C4BB4]"
                }`}
              >
                <span>{item.label}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-75 transition-transform duration-150 group-hover:rotate-180" />
              </Link>

              <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-150 absolute left-0 top-full pt-2 w-60 z-50">
                <div className="bg-white text-[#1F2233] rounded-2xl shadow-lg border border-[#E6DFD0] p-1.5 space-y-1">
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
                        onClick={() =>
                          onSelectHash(sub.part ? `#${sub.part}` : "")
                        }
                        className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs transition ${
                          isSubActive
                            ? "bg-[#ECEEFB] text-[#3C4BB4] font-extrabold ring-1 ring-[#C7CEF5]"
                            : "font-bold text-[#1F2233] hover:bg-[#ECEEFB]/65 hover:text-[#3C4BB4]"
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition ${
                            isSubActive
                              ? "bg-[#3C4BB4] text-white"
                              : item.label === "Minna"
                                ? "bg-[#ECEEFB] text-[#3C4BB4]"
                                : "bg-[#FDEBE7] text-[#C93A25]"
                          }`}
                        >
                          {item.label === "Minna" ? (
                            <BookOpen className="w-3.5 h-3.5" />
                          ) : (
                            <Repeat className="w-3.5 h-3.5" />
                          )}
                        </span>
                        <span className="truncate">{sub.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`px-3.5 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition ${
              isActive
                ? "bg-[#ECEEFB] text-[#3C4BB4]"
                : "text-[#506078] hover:bg-[#ECEEFB]/60 hover:text-[#3C4BB4]"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function ActiveNavMenu() {
  const pathname = usePathname() || "";
  const [hash, setHash] = useState("");

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash || "");
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  return (
    <NavMenuContent
      currentPath={pathname}
      currentHash={hash}
      onSelectHash={setHash}
    />
  );
}
