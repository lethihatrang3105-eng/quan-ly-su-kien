import Link from "next/link";
import { redirect } from "next/navigation";
import { ScanLine } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function StaffHome() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/staff");

  const events = await sql`
    SELECT e.id, e.title, e.location, e.start_time
    FROM event_staff s JOIN events e ON e.id = s.event_id
    WHERE s.user_id = ${user.id} AND e.status = 'published'
      AND COALESCE(e.end_time, e.start_time) >= now() - interval '1 day'
    ORDER BY e.start_time`;

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-2xl px-4 py-10">
        <h1 className="text-2xl font-bold">Check-in cho nhân viên</h1>
        <p className="text-sm text-slate-500">Các sự kiện bạn được giao quét vé.</p>

        <div className="mt-6 space-y-3">
          {events.map((e) => (
            <Link
              key={e.id as number}
              href={`/admin/events/${e.id}/checkin`}
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 hover:shadow-md"
            >
              <span>
                <span className="block font-semibold">{e.title as string}</span>
                <span className="block text-sm text-slate-500">
                  {formatDate(e.start_time as Date, true)}, {e.location as string}
                </span>
              </span>
              <ScanLine className="h-6 w-6 shrink-0 text-indigo-600" />
            </Link>
          ))}
          {events.length === 0 && (
            <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
              Bạn chưa được giao sự kiện nào.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}