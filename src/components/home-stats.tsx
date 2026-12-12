import { sql } from "@/lib/db";

export async function HomeStats() {
  const [s] = await sql`
    SELECT
      (SELECT COUNT(*)::int FROM events WHERE status = 'published') AS events,
      (SELECT COUNT(*)::int FROM registrations r JOIN events e ON e.id = r.event_id
        WHERE e.status = 'published') AS regs,
      (SELECT COUNT(DISTINCT organizer)::int FROM events
        WHERE status = 'published' AND organizer <> '') AS orgs,
      (SELECT COUNT(*)::int FROM users) AS users`;
  if (!s || s.events === 0) return null;

  const items = [
    ["Sự kiện đã đăng", s.events],
    ["Lượt đăng ký", s.regs],
    ["Đơn vị tổ chức", s.orgs],
    ["Thành viên", s.users],
  ] as [string, number][];

  return (
    <div className="border-b border-slate-200 bg-white">
      <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-6 md:grid-cols-4">
        {items.map(([label, value]) => (
          <div key={label} className="text-center">
            <dd className="text-2xl font-bold text-slate-900">{value.toLocaleString("vi-VN")}</dd>
            <dt className="text-sm text-slate-500">{label}</dt>
          </div>
        ))}
      </dl>
    </div>
  );
}