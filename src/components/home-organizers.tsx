import { sql } from "@/lib/db";

export async function HomeOrganizers() {
  const rows = await sql`
    SELECT e.organizer AS name,
           COUNT(DISTINCT e.id)::int AS events,
           COUNT(r.id)::int AS regs
    FROM events e
    LEFT JOIN registrations r ON r.event_id = e.id
    WHERE e.status = 'published' AND e.organizer <> ''
    GROUP BY e.organizer
    ORDER BY events DESC, regs DESC
    LIMIT 4`;
  if (!rows.length) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <h2 className="text-3xl font-bold tracking-tight text-slate-900">Ban tổ chức nổi bật</h2>
      <p className="mt-1 text-slate-500">Những đơn vị đang tổ chức nhiều sự kiện nhất trên EventHub.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {rows.map((o) => (
          <div key={o.name as string} className="rounded-2xl border border-slate-200 bg-white p-5">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-fuchsia-600 text-lg font-bold text-white">
              {(o.name as string).trim().charAt(0).toUpperCase()}
            </span>
            <p className="mt-4 line-clamp-2 font-semibold text-slate-900">{o.name as string}</p>
            <p className="mt-1 text-sm text-slate-500">
              {o.events as number} sự kiện, {(o.regs as number).toLocaleString("vi-VN")} lượt đăng ký
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}