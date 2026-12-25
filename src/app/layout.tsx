import type { Metadata } from "next";
import { Plus_Jakarta_Sans, M_PLUS_Rounded_1c } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { AppProviders } from "@/components/providers/AppProviders";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-vietnam",
  display: "swap",
});

const mPlusRounded = M_PLUS_Rounded_1c({
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
  variable: "--font-jp",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nihongo App - Tự học tiếng Nhật",
  description: "Luyện chia động từ N5–N1 và từ vựng Minna no Nihongo N5–N4",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${mPlusRounded.variable}`}
    >
      <body
        suppressHydrationWarning
        className="overflow-x-clip font-sans text-[#1F2233] antialiased"
      >
        <AppProviders>
          <Navbar />
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
