export type SubNavItem = {
  label: string;
  href: string;
  section: "vocab" | "grammar" | "verbs";
  part?: "part-1" | "part-2";
};

export type NavItem = {
  label: string;
  href: string;
  matchPrefix?: string;
  children?: SubNavItem[];
};

export const NAV_ITEMS: NavItem[] = [
  { label: "Trang chủ", href: "/" },
  {
    label: "Minna",
    href: "/minna/vocab",
    matchPrefix: "/minna",
    children: [
      {
        label: "Từ vựng N5 (Bài 1–25)",
        href: "/minna/vocab#part-1",
        section: "vocab",
        part: "part-1",
      },
      {
        label: "Từ vựng N4 (Bài 26–50)",
        href: "/minna/vocab#part-2",
        section: "vocab",
        part: "part-2",
      },
      {
        label: "Ngữ pháp N5 (Bài 1–25)",
        href: "/minna/grammar#part-1",
        section: "grammar",
        part: "part-1",
      },
      {
        label: "Ngữ pháp N4 (Bài 26–50)",
        href: "/minna/grammar#part-2",
        section: "grammar",
        part: "part-2",
      },
    ],
  },
  {
    label: "Luyện tập",
    href: "/practice/verbs",
    matchPrefix: "/practice",
    children: [
      {
        label: "Chia động từ (N5–N1)",
        href: "/practice/verbs",
        section: "verbs",
      },
    ],
  },
];

export function checkSubItemActive(
  sub: SubNavItem,
  currentPath: string,
  currentHash: string,
): boolean {
  if (sub.section === "verbs") {
    return currentPath.startsWith("/practice/verbs");
  }

  const basePath = `/minna/${sub.section}`;
  if (!currentPath.startsWith(basePath)) return false;

  const lessonMatch = currentPath.match(
    new RegExp(`^/minna/${sub.section}/(\\d+)`),
  );
  if (lessonMatch) {
    const lessonNum = Number(lessonMatch[1]);
    return sub.part === "part-1" ? lessonNum <= 25 : lessonNum >= 26;
  }

  if (currentHash === "#part-2") {
    return sub.part === "part-2";
  }

  return sub.part === "part-1";
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return "U";
  return parts[parts.length - 1].charAt(0).toUpperCase();
}
