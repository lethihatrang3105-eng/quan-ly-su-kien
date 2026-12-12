import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, Plus, Ticket, Wallet } from "lucide-react";
import { ConfirmButton } from "@/components/confirm-button";
import { SiteHeader } from "@/components/site-header";
import { StatusBadge } from "@/components/status-badge";
import { getCurrentUser, roleLabel } from "@/lib/auth";
import { getManagedEvents } from "@/lib/db";
import { formatDate, formatPrice } from "@/lib/format";
import { deleteEventAction } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role === "attendee") redirect("/to-chuc");

  const isAdmin = user.role === "admin";
  const events = await getManagedEvents(user.id, isAdmin);
  const now = Date.now();
  const totalRegistered = events.reduce((s, e) => s + e.registered, 0);
  const revenue = events.reduce((s, e) => s + (e.revenue ?? 0), 0);

  const stats = [
    { label: "Sự kiện", value: events.length.toString(), icon: CalendarDays, color: "bg-indigo-100 text-indigo-600" },
    { label: "Lượt đăng ký", value: totalRegistered.toLocaleString("vi-VN"), icon: Ticket, color: "bg-fuchsia-100 text-fuchsia-600" },
    { label: "Doanh thu", value: `${revenue.toLocaleString("vi-VN")}đ`, icon: Wallet, color: "bg-emerald-100 text-emerald-600" },
  ];

  const soft = "rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50";

  return (
    <main className="min-h-screen">
      <SiteHeader />

      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Quản lý sự kiện</h1>
            <p className="text-sm text-slate-500">
              {roleLabel(user.role)} ·{" "}
              {isAdmin ? "Bạn thấy tất cả sự kiện trên hệ thống" : "Bạn thấy các sự kiện do bạn tạo"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {isAdmin && (
              <>
                <Link href="/admin/overview" className={soft}>Tổng quan</Link>
                <Link href="/admin/review" className={soft}>Duyệt sự kiện</Link>
                <Link href="/admin/requests" className={soft}>Đơn làm ban tổ chức</Link>
              </>
            )}
            <Link
              href="/admin/events/new"
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Tạo sự kiện
            </Link>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm">
              <div className={`rounded-xl p-3 ${s.color}`}>
                <s.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-slate-500">{s.label}</p>
                <p className="text-xl font-bold">{s.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 space-y-3">
          {events.length === 0 && (
            <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-12 text-center">
              <p className="font-semibold text-slate-800">Bạn chưa có sự kiện nào</p>
              <p className="mt-1 text-sm text-slate-500">Bấm &quot;Tạo sự kiện&quot; để bắt đầu.</p>
            </div>
          )}

          {events.map((e) => {
            const past = new Date(e.start_time).getTime() < now;
            return (
              <div
                key={e.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/admin/events/${e.id}`}
                      className="truncate font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {e.title}
                    </Link>
                    <StatusBadge status={e.status} past={past} />
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {formatDate(e.start_time, true)} · {e.location}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {e.registered}/{e.seats} đã đăng ký · {formatPrice(e.price)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-4 text-sm">
                  <Link href={`/admin/events/${e.id}`} className="font-medium text-indigo-600 hover:underline">
                    Quản lý
                  </Link>
                  <Link href={`/admin/events/${e.id}/edit`} className="text-slate-600 hover:underline">
                    Sửa
                  </Link>
                  <form action={deleteEventAction}>
                    <input type="hidden" name="id" value={e.id} />
                    <ConfirmButton
                      message="Xóa sự kiện này và toàn bộ lượt đăng ký của nó? Không thể hoàn tác."
                      className="text-red-600 hover:underline"
                    >
                      Xóa
                    </ConfirmButton>
                  </form>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}