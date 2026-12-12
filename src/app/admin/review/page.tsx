import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { formatDate, formatPrice } from "@/lib/format";
import { approveEventAction, rejectEventAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function ReviewPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin/review");
  if (user.role !== "admin") redirect("/");

  const rows = await sql`
    SELECT e.id, e.title, e.location, e.start_time, e.description, e.price, e.seats,
           COALESCE(u.name, e.organizer) AS owner
    FROM events e LEFT JOIN users u ON u.id = e.organizer_id
    WHERE e.status = 'pending'
    ORDER BY e.created_at ASC`;

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-4xl px-4 py-10">
        <Link href="/admin" className="text-sm text-indigo-600">Về trang quản lý</Link>
        <h1 className="mt-3 text-2xl font-bold">Duyệt sự kiện</h1>
        <p className="text-sm text-slate-500">{rows.length} sự kiện đang chờ duyệt</p>

        {rows.length === 0 && (
          <p className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
            Không có sự kiện nào cần duyệt.
          </p>
        )}

        <div className="mt-6 space-y-4">
          {rows.map((e) => (
            <div key={e.id as number} className="rounded-2xl border border-slate-200 bg-white p-5">
              <Link href={`/events/${e.id}`} className="text-lg font-semibold text-indigo-600 hover:underline">
                {e.title as string}
              </Link>
              <p className="mt-1 text-sm text-slate-600">
                {formatDate(e.start_time as Date, true)}, {e.location as string}
              </p>
              <p className="text-sm text-slate-500">
                Gửi bởi {e.owner as string}. {formatPrice(e.price as number)}, {e.seats as number} chỗ.
              </p>
              {e.description && (
                <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm text-slate-700">{e.description as string}</p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <form action={approveEventAction}>
                  <input type="hidden" name="id" value={e.id as number} />
                  <button className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700">
                    Duyệt và xuất bản
                  </button>
                </form>
                <form action={rejectEventAction} className="flex flex-1 gap-2">
                  <input type="hidden" name="id" value={e.id as number} />
                  <input
                    name="note"
                    maxLength={300}
                    placeholder="Lý do từ chối (không bắt buộc)"
                    className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <button className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50">
                    Từ chối
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}