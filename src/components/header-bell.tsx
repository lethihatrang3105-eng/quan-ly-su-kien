import Link from "next/link";
import { Bell } from "lucide-react";
import { Dropdown } from "@/components/dropdown";
import { sql } from "@/lib/db";
import { formatDate } from "@/lib/format";

type Item = { id: number; title: string; line: string; tone: string };

export async function HeaderBell({ userId }: { userId: number }) {
  const [soon, freed] = await Promise.all([
    sql`
      SELECT DISTINCT e.id, e.title, e.start_time, e.status
      FROM registrations r JOIN events e ON e.id = r.event_id
      WHERE r.user_id = ${userId}
        AND ((e.status = 'published' AND e.start_time >= now() AND e.start_time < now() + interval '48 hours')
          OR (e.status = 'cancelled' AND e.start_time >= now()))
      LIMIT 5`,
    sql`
      SELECT e.id, e.title
      FROM waitlist w JOIN events e ON e.id = w.event_id
      WHERE w.user_id = ${userId} AND w.notified_at IS NOT NULL
        AND e.status = 'published' AND e.start_time >= now()
        AND e.seats > (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id)
      LIMIT 5`,
  ]);

  const items: Item[] = [
    ...freed.map((r) => ({
      id: r.id as number,
      title: r.title as string,
      line: "Có chỗ trống, đăng ký ngay!",
      tone: "text-emerald-600",
    })),
    ...soon.map((r) =>
      r.status === "cancelled"
        ? { id: r.id as number, title: r.title as string, line: "Sự kiện đã bị hủy", tone: "text-red-600" }
        : {
            id: r.id as number,
            title: r.title as string,
            line: `Sắp diễn ra: ${formatDate(r.start_time as Date, true)}`,
            tone: "text-indigo-600",
          },
    ),
  ];

  return (
    <Dropdown>
      <summary
        aria-label={`Thông báo: ${items.length}`}
        className="relative flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 [&::-webkit-details-marker]:hidden"
      >
        <Bell className="h-5 w-5" />
        {items.length > 0 && <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-fuchsia-600" />}
      </summary>
      <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
        <p className="px-3 py-2 text-sm font-semibold text-slate-900">Thông báo</p>
        {items.length === 0 && <p className="px-3 pb-3 text-sm text-slate-500">Chưa có thông báo nào.</p>}
        {items.map((r) => (
          <Link key={`${r.id}-${r.line}`} href={`/events/${r.id}`} className="block rounded-xl px-3 py-2.5 hover:bg-slate-50">
            <p className={`text-xs font-medium ${r.tone}`}>{r.line}</p>
            <p className="line-clamp-2 text-sm font-medium text-slate-900">{r.title}</p>
          </Link>
        ))}
      </div>
    </Dropdown>
  );
}