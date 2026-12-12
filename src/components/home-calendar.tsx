import { sql } from "@/lib/db";
import { CalendarStrip } from "@/components/calendar-strip";

const TZ = "Asia/Ho_Chi_Minh";

export async function HomeCalendar() {
  const todayKey = new Date().toLocaleDateString("sv-SE", { timeZone: TZ });
  const base = new Date(`${todayKey}T12:00:00Z`).getTime();

  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(base + i * 86400000);
    const key = d.toISOString().slice(0, 10);
    return {
      key,
      wd: i === 0 ? "Hôm nay" : d.toLocaleDateString("vi-VN", { weekday: "short", timeZone: "UTC" }),
      day: key.slice(8),
      month: key.slice(5, 7),
    };
  });

  const rows = await sql`
    SELECT id, title, location, start_time, price FROM events
    WHERE status = 'published' AND start_time >= now() AND start_time < now() + interval '15 days'
    ORDER BY start_time`;

  const keys = new Set(days.map((d) => d.key));
  const events = rows
    .map((e) => ({
      id: e.id as number,
      title: e.title as string,
      location: e.location as string,
      price: e.price as number,
      day: new Date(e.start_time as Date).toLocaleDateString("sv-SE", { timeZone: TZ }),
      time: new Date(e.start_time as Date).toLocaleTimeString("vi-VN", {
        timeZone: TZ,
        hour: "2-digit",
        minute: "2-digit",
      }),
    }))
    .filter((e) => keys.has(e.day));

  if (!events.length) return null;
  return <CalendarStrip days={days} events={events} />;
}