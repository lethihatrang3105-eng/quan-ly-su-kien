import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { approveRequestAction, rejectRequestAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function RequestsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin/requests");
  if (user.role !== "admin") redirect("/");

  const pending = await sql`
    SELECT q.id, q.org_name, q.phone, q.purpose, q.created_at, u.name, u.email
    FROM organizer_requests q JOIN users u ON u.id = q.user_id
    WHERE q.status = 'pending' ORDER BY q.created_at`;
  const done = await sql`
    SELECT q.org_name, q.status, q.decided_at, u.email
    FROM organizer_requests q JOIN users u ON u.id = q.user_id
    WHERE q.status <> 'pending' ORDER BY q.decided_at DESC LIMIT 10`;

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-4xl px-4 py-10">
        <Link href="/admin/overview" className="text-sm text-indigo-600">Về tổng quan</Link>
        <h1 className="mt-3 text-2xl font-bold">Đơn làm ban tổ chức</h1>
        <p className="text-sm text-slate-500">{pending.length} đơn đang chờ duyệt</p>

        {pending.length === 0 && (
          <p className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
            Không có đơn nào cần duyệt.
          </p>
        )}

        <div className="mt-6 space-y-4">
          {pending.map((r) => (
            <div key={r.id as number} className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-lg font-semibold">{r.org_name as string}</p>
              <p className="text-sm text-slate-600">
                {r.name as string}, {r.email as string}
                {r.phone ? `, ${r.phone as string}` : ""}
              </p>
              <p className="text-xs text-slate-500">Gửi lúc {formatDate(r.created_at as Date, true)}</p>
              {r.purpose && <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{r.purpose as string}</p>}

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <form action={approveRequestAction}>
                  <input type="hidden" name="id" value={r.id as number} />
                  <button className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700">Duyệt</button>
                </form>
                <form action={rejectRequestAction} className="flex flex-1 gap-2">
                  <input type="hidden" name="id" value={r.id as number} />
                  <input name="note" maxLength={300} placeholder="Lý do từ chối (không bắt buộc)" className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <button className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50">Từ chối</button>
                </form>
              </div>
            </div>
          ))}
        </div>

        {done.length > 0 && (
          <div className="mt-10">
            <h2 className="mb-3 font-semibold">Đã xử lý gần đây</h2>
            <ul className="divide-y rounded-2xl border border-slate-200 bg-white text-sm">
              {done.map((d, i) => (
                <li key={i} className="flex justify-between gap-3 p-4">
                  <span>{d.org_name as string} <span className="text-slate-500">({d.email as string})</span></span>
                  <span className={d.status === "approved" ? "text-green-700" : "text-red-600"}>
                    {d.status === "approved" ? "Đã duyệt" : "Từ chối"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </main>
  );
}