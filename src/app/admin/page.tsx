"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  UserCheck,
  UserX,
  ShieldCheck,
  Lock,
  Unlock,
  Bookmark,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { adminService } from "@/services/admin.service";
import type {
  AdminUserItem,
  AdminUserSummary,
  UserStatus,
} from "@/types/auth.types";
import { ApiError } from "@/lib/api-client";

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [summary, setSummary] = useState<AdminUserSummary | null>(null);
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== "ADMIN") {
      router.replace("/");
      return;
    }

    adminService
      .getUsersOverview()
      .then((res) => {
        setSummary(res.summary);
        setUsers(res.users);
      })
      .finally(() => setLoading(false));
  }, [user, authLoading, router]);

  const handleToggleStatus = async (target: AdminUserItem) => {
    const nextStatus: UserStatus =
      target.status === "ACTIVE" ? "LOCKED" : "ACTIVE";
    setUpdatingId(target.id);

    try {
      await adminService.updateUserStatus(target.id, nextStatus);
      setUsers((prev) =>
        prev.map((u) =>
          u.id === target.id ? { ...u, status: nextStatus } : u,
        ),
      );
      setSummary((prev) => {
        if (!prev) return prev;
        const delta = nextStatus === "LOCKED" ? 1 : -1;
        return {
          ...prev,
          activeUsers: prev.activeUsers - delta,
          lockedUsers: prev.lockedUsers + delta,
        };
      });
    } catch (err) {
      alert(
        err instanceof ApiError
          ? err.message
          : "Không thể cập nhật trạng thái.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (authLoading || loading) {
    return (
      <main className="min-h-[calc(100dvh-3.75rem)] bg-[#FAF6EE] bg-[radial-gradient(#E6DFD0_1px,transparent_1px)] bg-size-[20px_20px] p-6 flex items-center justify-center text-sm font-bold text-[#506078]">
        Đang tải dữ liệu quản trị...
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100dvh-3.75rem)] bg-[#FAF6EE] bg-[radial-gradient(#E6DFD0_1px,transparent_1px)] bg-size-[20px_20px] py-6 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto min-h-[calc(100dvh-6.75rem)] rounded-2xl sm:rounded-3xl bg-white/90 backdrop-blur-xs border border-[#E6DFD0] shadow-xs p-4 sm:p-6 flex flex-col gap-6">
        <div className="pb-4 border-b border-[#E6DFD0]/80 shrink-0">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F2233] mt-2">
            Quản lý tài khoản & Tiến độ học viên
          </h1>
        </div>

        {summary && (
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 shrink-0">
            {[
              {
                label: "Tổng tài khoản",
                value: summary.totalUsers,
                icon: Users,
                bg: "bg-[#ECEEFB]",
                text: "text-[#3C4BB4]",
              },
              {
                label: "Đang hoạt động",
                value: summary.activeUsers,
                icon: UserCheck,
                bg: "bg-[#E6F4EC]",
                text: "text-[#2E7D5B]",
              },
              {
                label: "Đang bị khóa",
                value: summary.lockedUsers,
                icon: UserX,
                bg: "bg-[#FDEBE7]",
                text: "text-[#C93A25]",
              },
              {
                label: "Quản trị viên",
                value: summary.adminUsers,
                icon: ShieldCheck,
                bg: "bg-[#FFF1D6]",
                text: "text-[#A9540B]",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="rounded-2xl bg-white border border-[#E6DFD0] p-4 flex items-center gap-3.5 shadow-2xs"
                >
                  <div
                    className={`w-11 h-11 rounded-xl ${card.bg} ${card.text} flex items-center justify-center shrink-0`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xl font-extrabold text-[#1F2233]">
                      {card.value}
                    </div>
                    <div className="text-xs font-bold text-[#506078]">
                      {card.label}
                    </div>
                  </div>
                </div>
              );
            })}
          </section>
        )}

        <section className="rounded-2xl bg-white border border-[#E6DFD0] shadow-2xs overflow-hidden">
          <div className="h-97 overflow-auto">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 z-10 bg-[#FAF6EE] shadow-[0_1px_0_0_#E6DFD0]">
                <tr className="text-[11px] font-extrabold uppercase text-[#506078]">
                  <th className="py-3.5 px-4">Học viên</th>
                  <th className="py-3.5 px-4">Vai trò</th>
                  <th className="py-3.5 px-4">Tiến độ N5</th>
                  <th className="py-3.5 px-4">Tiến độ N4</th>
                  <th className="py-3.5 px-4">Từ đã lưu</th>
                  <th className="py-3.5 px-4">Trạng thái</th>
                  <th className="py-3.5 px-4 text-right w-36 min-w-36">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DFD0] text-sm">
                {users.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FAF6EE]/40">
                    <td className="py-3.5 px-4">
                      <div className="font-extrabold text-[#1F2233]">
                        {item.fullName}
                      </div>
                      <div className="text-xs text-[#506078]">{item.email}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-lg text-xs font-extrabold ${
                          item.role === "ADMIN"
                            ? "bg-[#FFF1D6] text-[#A9540B]"
                            : "bg-[#ECEEFB] text-[#3C4BB4]"
                        }`}
                      >
                        {item.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 min-w-36">
                      <div className="flex items-center justify-between text-xs font-bold mb-1">
                        <span>N5</span>
                        <span className="text-[#CC3A6F]">
                          {item.n5Percent}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#FDEAF1] overflow-hidden">
                        <div
                          className="h-full bg-[#CC3A6F]"
                          style={{
                            width: `${Math.min(item.n5Percent, 100)}%`,
                          }}
                        />
                      </div>
                    </td>
                    <td className="py-3.5 px-4 min-w-36">
                      <div className="flex items-center justify-between text-xs font-bold mb-1">
                        <span>N4</span>
                        <span className="text-[#3C4BB4]">
                          {item.n4Percent}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#ECEEFB] overflow-hidden">
                        <div
                          className="h-full bg-[#3C4BB4]"
                          style={{
                            width: `${Math.min(item.n4Percent, 100)}%`,
                          }}
                        />
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1F2233]">
                        <Bookmark className="w-3.5 h-3.5 text-[#A9540B]" />
                        {item.savedVocabCount}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-extrabold whitespace-nowrap ${
                          item.status === "ACTIVE"
                            ? "bg-[#E6F4EC] text-[#2E7D5B]"
                            : "bg-[#FDEBE7] text-[#C93A25]"
                        }`}
                      >
                        {item.status === "ACTIVE" ? "Hoạt động" : "Đã khóa"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right w-36 min-w-36">
                      {item.id !== user?.id && (
                        <button
                          type="button"
                          disabled={updatingId === item.id}
                          onClick={() => handleToggleStatus(item)}
                          className={`inline-flex items-center justify-center gap-1.5 w-26 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition cursor-pointer disabled:opacity-50 ${
                            item.status === "ACTIVE"
                              ? "bg-[#FDEBE7] hover:bg-[#F4C5BD]/60 text-[#C93A25]"
                              : "bg-[#E6F4EC] hover:bg-[#B8DFCA]/60 text-[#2E7D5B]"
                          }`}
                        >
                          {item.status === "ACTIVE" ? (
                            <>
                              <Lock className="w-3.5 h-3.5 shrink-0" />
                              <span>Khóa</span>
                            </>
                          ) : (
                            <>
                              <Unlock className="w-3.5 h-3.5 shrink-0" />
                              <span>Mở khóa</span>
                            </>
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
