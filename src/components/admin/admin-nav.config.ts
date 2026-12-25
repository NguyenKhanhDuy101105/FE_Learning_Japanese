import type { LucideIcon } from "lucide-react";
import { Users, FileSpreadsheet } from "lucide-react";

export interface AdminNavItem {
  id: "users" | "jlpt";
  label: string;
  href: string;
  icon: LucideIcon;
  description: string;
  badge?: string;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    id: "users",
    label: "Tài khoản & Tiến độ",
    href: "/admin",
    icon: Users,
    description: "Học viên và tiến độ Minna",
  },
  {
    id: "jlpt",
    label: "Quản lý đề JLPT",
    href: "/admin/managementJlpt",
    icon: FileSpreadsheet,
    description: "Tạo đề N5–N1, import JSON",
    badge: "N5–N1",
  },
];
