import { CalendarDays, Clock, MapPin, Ticket } from "lucide-react";
import { sql } from "@/lib/db";
import { formatDate, formatPrice, mapsUrl } from "@/lib/format";

const TZ = "Asia/Ho_Chi_Minh";

type Props = {
  event: {
    id: number;
    start_time: Date;
    end_time: Date | null;
    register_deadline: Date | null;
    location: string;
    price: number;
    organizer: string;
    contact: string;
  };
  fromPrice: boolean;
};

const day = (d: Date) => new Date(d).toLocaleDateString("vi-VN", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric" });
const hour = (d: Date) => new Date(d).toLocaleTimeString("vi-VN", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false });

export async function QuickFacts({ event, fromPrice }: Props) {
  const [s] = await sql`
    SELECT COUNT(*)::int AS n,
      to_char(MIN((start_time AT TIME ZONE 'Asia/Ho_Chi_Minh')::time), 'HH24:MI') AS open,
      to_char(MAX((end_time AT TIME ZONE 'Asia/Ho_Chi_Minh')::time), 'HH24:MI') AS close
    FROM event_sessions WHERE event_id = ${event.id}`;
  const hasSessions = (s?.n as number) > 0;

  const startDay = day(event.start_time);
  const endDay = event.end_time ? day(event.end_time) : startDay;
  const dateText = startDay === endDay ? startDay : `${startDay} - ${endDay}`;

  const timeText = hasSessions
    ? `${s.open as string} - ${s.close as string}`
    : event.end_time
      ? `${hour(event.start_time)} - ${hour(event.end_time)}`
      : `Từ ${hour(event.start_time)}`;
  const timeNote = hasSessions ? `${s.n as number} suất tham quan` : null;

  const cards = [
    { icon: CalendarDays, label: "Ngày", value: dateText, note: null, href: null },
    { icon: Clock, label: "Giờ mở cửa", value: timeText, note: timeNote, href: null },
    { icon: Ticket, label: fromPrice ? "Giá vé từ" : "Giá vé", value: formatPrice(event.price), note: null, href: null },
    { icon: MapPin, label: "Địa điểm", value: event.location, note: "Xem bản đồ", href: mapsUrl(event.location) },
  ];

  const extra = [
    event.register_deadline && ["Hạn đăng ký", formatDate(event.register_deadline, true)],
    event.organizer && ["Ban tổ chức", event.organizer],
    event.contact && ["Liên hệ", event.contact],
  ].filter(Boolean) as string[][];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {cards.map((c) => {
          const body = (
            <>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <c.icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-medium uppercase tracking-wide text-slate-500">{c.label}</span>
                <span className="block break-words font-semibold text-slate-900">{c.value}</span>
                {c.note && <span className={`block text-xs ${c.href ? "text-indigo-600" : "text-slate-500"}`}>{c.note}</span>}
              </span>
            </>
          );
          const cls = "flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4";
          return c.href ? (
            <a key={c.label} href={c.href} target="_blank" rel="noopener noreferrer" className={`${cls} hover:border-indigo-300 hover:shadow-md`}>
              {body}
            </a>
          ) : (
            <div key={c.label} className={cls}>{body}</div>
          );
        })}
      </div>

      {extra.length > 0 && (
        <p className="flex flex-wrap gap-x-6 gap-y-1 px-1 text-sm text-slate-500">
          {extra.map(([label, value]) => (
            <span key={label}>
              {label}: <span className="font-medium text-slate-700">{value}</span>
            </span>
          ))}
        </p>
      )}
    </div>
  );
}