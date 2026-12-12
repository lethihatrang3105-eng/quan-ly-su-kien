import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

const statusLabel: Record<string, string> = {
  draft: "Nháp",
  pending: "Chờ duyệt",
  published: "Đang mở",
  cancelled: "Đã hủy",
  rejected: "Bị từ chối",
};

const box = "rounded-2xl border border-slate-200 bg-white p-5";

export default async function OverviewPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin/overview");
  if (user.role !== "admin") redirect("/");

  const [t] = await sql`
    SELECT
      (SELECT COUNT(*)::int FROM events) AS events,
      (SELECT COUNT(*)::int FROM events WHERE status = 'pending') AS pending,
      (SELECT COUNT(*)::int FROM users) AS users,
      (SELECT COUNT(*)::int FROM registrations) AS regs,
      (SELECT COUNT(*)::int FROM registrations WHERE checked_in_at IS NOT NULL) AS checked,
      (SELECT COALESCE(SUM(price), 0)::int FROM registrations) AS revenue,
      (SELECT COUNT(*)::int FROM waitlist) AS waiting`;

  const daily = await sql`
    SELECT to_char(g.d, 'DD/MM') AS d, COALESCE(c.n, 0)::int AS n
    FROM generate_series(
      (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date - 13,
      (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date,
      interval '1 day') AS g(d)
    LEFT JOIN (
      SELECT (created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AS day, COUNT(*)::int AS n
      FROM registrations GROUP BY 1
    ) c ON c.day = g.d::date
    ORDER BY g.d`;

  const byStatus = await sql`SELECT status, COUNT(*)::int AS n FROM events GROUP BY status ORDER BY n DESC`;
  const top = await sql`
    SELECT e.id, e.title, COUNT(r.id)::int AS regs, COALESCE(SUM(r.price), 0)::int AS revenue
    FROM events e LEFT JOIN registrations r ON r.event_id = e.id
    GROUP BY e.id ORDER BY regs DESC, e.id DESC LIMIT 5`;

  const max = Math.max(1, ...daily.map((d) => d.n as number));
  const rate = (t.regs as number) ? Math.round(((t.checked as number) / (t.regs as number)) * 100) : 0;

  const cards = [
    ["Sự kiện", t.events],
    ["Người dùng", t.users],
    ["Lượt đăng ký", t.regs],
    ["Doanh thu dự kiến", `${(t.revenue as number).toLocaleString("vi-VN")}đ`],
    ["Tỷ lệ check-in", `${rate}%`],
    ["Đang trong danh sách chờ", t.waiting],
  ];

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">Tổng quan hệ thống</h1>
          <div className="flex gap-2 text-sm font-medium">
            <Link href="/admin/review" className="rounded-lg border border-slate-300 bg-white px-4 py-2 hover:bg-slate-50">
              Duyệt sự kiện{(t.pending as number) > 0 ? ` (${t.pending})` : ""}
            </Link>
            <Link href="/admin/logs" className="rounded-lg border border-slate-300 bg-white px-4 py-2 hover:bg-slate-50">
              Nhật ký hoạt động
            </Link>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(([label, value]) => (
            <div key={label as string} className={box}>
              <p className="text-sm text-slate-500">{label as string}</p>
              <p className="text-2xl font-bold">{typeof value === "number" ? value.toLocaleString("vi-VN") : (value as string)}</p>
            </div>
          ))}
        </div>

        <div className={box}>
          <h2 className="mb-3 font-semibold">Đăng ký 14 ngày gần nhất</h2>
          <div className="flex items-end gap-1.5 overflow-x-auto">
            {daily.map((d) => (
              <div key={d.d as string} className="min-w-9 flex-1 text-center text-[11px] text-slate-500">
                {d.n as number}
                <div
                  className="rounded-t bg-gradient-to-t from-indigo-600 to-fuchsia-500"
                  style={{ height: Math.max(4, ((d.n as number) / max) * 100) }}
                />
                {d.d as string}
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className={box}>
            <h2 className="mb-3 font-semibold">Sự kiện theo trạng thái</h2>
            <ul className="space-y-2 text-sm">
              {byStatus.map((s) => (
                <li key={s.status as string} className="flex justify-between">
                  <span className="text-slate-600">{statusLabel[s.status as string] ?? (s.status as string)}</span>
                  <span className="font-semibold">{s.n as number}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className={box}>
            <h2 className="mb-3 font-semibold">Top sự kiện nhiều đăng ký</h2>
            <ul className="space-y-2 text-sm">
              {top.map((e) => (
                <li key={e.id as number} className="flex items-center justify-between gap-3">
                  <Link href={`/admin/events/${e.id}`} className="truncate text-indigo-600 hover:underline">
                    {e.title as string}
                  </Link>
                  <span className="shrink-0 text-slate-600">
                    {e.regs as number} vé, {(e.revenue as number).toLocaleString("vi-VN")}đ
                  </span>
                </li>
              ))}
              {top.length === 0 && <li className="text-slate-500">Chưa có dữ liệu.</li>}
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}