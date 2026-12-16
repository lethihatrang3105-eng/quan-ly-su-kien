import { FeaturedButton } from "@/components/featured-button";
import { Suspense } from "react";
import { SavedNotice } from "@/components/saved-notice";
import { DuplicateButton } from "@/components/duplicate-button";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { StatusBadge } from "@/components/status-badge";
import { ConfirmButton } from "@/components/confirm-button";
import { getCurrentUser } from "@/lib/auth";
import { getDailyRegistrations, getEvent, getRegistrations, sql } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { setEventStatusAction, toggleCheckInAction, togglePaymentAction} from "@/app/actions";

export const dynamic = "force-dynamic";

const btn = "rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50";
const box = "rounded-2xl border border-slate-200 bg-white p-5";

export default async function ManageEventPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  const id = Number((await params).id);
  const event = Number.isInteger(id) ? await getEvent(id) : null;
  if (!event || user.role === "attendee" || (user.role !== "admin" && event.organizer_id !== user.id)) notFound();

  const [regs, daily, [money]] = await Promise.all([
    getRegistrations(id),
    getDailyRegistrations(id),
    sql`SELECT COALESCE(SUM(price), 0)::int AS total FROM registrations WHERE event_id = ${id}, AND payment_status = 'paid'`,
  ]);
  const checked = regs.filter((r) => r.checked_in_at).length;
  const max = Math.max(1, ...daily.map((d) => d.n));
  const next = event.status === "published" ? "draft" : "published";
  const admin = user.role === "admin";
  const base = `/admin/events/${id}`;

  const status = (value: string, label: string) => (
    <form action={setEventStatusAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={value} />
      <ConfirmButton message={`${label}?`} className={btn}>{label}</ConfirmButton>
    </form>
  );

  return (
    <main className="min-h-screen">
      <SiteHeader />
            <Suspense><SavedNotice /></Suspense>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
        <Link href="/admin" className="text-sm text-indigo-600">Về trang quản lý</Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold">{event.title}</h1>
          <StatusBadge status={event.status} />
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`${base}/checkin`} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white">Check-in</Link>
          <Link href={`${base}/edit`} className={btn}>Sửa</Link>
                    <DuplicateButton eventId={id} />
                    <FeaturedButton eventId={id} />
          <Link href={`${base}/tickets`} className={btn}>Loại vé</Link>
          <Link href={`${base}/staff`} className={btn}>Nhân viên</Link>
          <a href={`${base}/export`} className={btn}>Xuất CSV</a>
          <Link href={`/events/${id}`} className={btn}>Trang công khai</Link>
          {event.status !== "pending" && status(next, next === "draft" ? "Chuyển về nháp" : admin ? "Xuất bản" : "Gửi duyệt")}          {event.status !== "cancelled" && status("cancelled", "Hủy sự kiện")}
        </div>

                {event.status === "pending" && (
          <p className="rounded-xl bg-sky-50 p-4 text-sm text-sky-800">Sự kiện đang chờ quản trị viên duyệt.</p>
        )}
        {event.status === "rejected" && (
          <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            Sự kiện bị từ chối{event.review_note ? `: ${event.review_note}` : "."} Hãy sửa lại rồi gửi duyệt lần nữa.
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-4">
          {[
            ["Đã đăng ký", `${regs.length}/${event.seats}`],
            ["Đã check-in", checked],
            ["Tỷ lệ tham dự", `${regs.length ? Math.round((checked / regs.length) * 100) : 0}%`],
            ["Doanh thu dự kiến", `${(money.total as number).toLocaleString("vi-VN")}đ`],
          ].map(([label, value]) => (
            <div key={label} className={box}><p className="text-sm text-slate-500">{label}</p><p className="text-2xl font-bold">{value}</p></div>
          ))}
        </div>

        <div className={box}>
          <h2 className="mb-3 font-semibold">Lượt đăng ký theo ngày</h2>
          <div className="flex items-end gap-2 overflow-x-auto">
            {daily.map((d) => (
              <div key={d.d} className="min-w-10 flex-1 text-center text-xs">
                {d.n}
                <div className="rounded-t bg-indigo-500" style={{ height: (d.n / max) * 90 }} />
                {d.d}
              </div>
            ))}
            {!daily.length && <p className="text-sm text-slate-500">Chưa có dữ liệu.</p>}
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50">
              <tr>{["Họ tên", "Email", "Loại vé", "Suất", "Thanh toán", "Mã vé", "Đăng ký lúc", "Check-in"].map((h) => <th key={h} className="p-3">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y">
              {regs.map((r) => (
                <tr key={r.id}>
                  <td className="p-3 font-medium">{r.full_name}</td>
                  <td className="p-3">{r.email}</td>
                  <td className="p-3">{r.ticket_name ?? "Vé chung"}</td>
                  <td className="whitespace-nowrap p-3">{r.session_start ? formatDate(r.session_start, true) : "Cả sự kiện"}</td>
                                    <td className="p-3">
                    {r.price === 0 ? (
                      <span className="text-slate-500">Miễn phí</span>
                    ) : (
                      <form action={togglePaymentAction}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="event_id" value={id} />
                        <button className={r.payment_status === "paid" ? "text-green-700" : "font-medium text-amber-700"}>
                          {r.payment_status === "paid" ? "Đã thanh toán (hoàn tác)" : "Chờ thanh toán: xác nhận"}
                        </button>
                      </form>
                    )}
                  </td>
                  <td className="p-3 font-mono text-xs">{r.code}</td>
                  <td className="p-3">{formatDate(r.created_at, true)}</td>
                  <td className="p-3">
                    <form action={toggleCheckInAction}>
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="event_id" value={id} />
                      <button className="text-indigo-600">{r.checked_in_at ? "Đã vào (hoàn tác)" : "Check-in"}</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}