import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import type { EventRow } from "@/lib/db";
import { categoryMeta } from "@/lib/category";
import { DEFAULT_IMAGE, dayMonth, formatDate, formatPrice } from "@/lib/format";

export function EventCard({
  event,
  past = false,
}: {
  event: EventRow;
  past?: boolean;
}) {
  const cancelled = event.status === "cancelled";
  const left = event.seats - event.registered;
  const percent = Math.min(100, Math.round((event.registered / event.seats) * 100));
  const { day, month } = dayMonth(event.start_time);
  const meta = categoryMeta(event.category);
  const Icon = meta.icon;

  let status = { text: `Còn ${left} chỗ`, cls: "text-emerald-600", bar: "from-indigo-500 to-fuchsia-500" };
  if (cancelled) status = { text: "Đã hủy", cls: "text-red-600", bar: "from-red-300 to-red-400" };
  else if (past) status = { text: "Đã kết thúc", cls: "text-slate-500", bar: "from-slate-300 to-slate-400" };
  else if (left <= 0) status = { text: "Hết chỗ", cls: "text-red-600", bar: "from-red-400 to-red-500" };
  else if (percent >= 90) status = { text: `Sắp hết chỗ (còn ${left})`, cls: "text-amber-600", bar: "from-amber-400 to-orange-500" };

  return (
    <Link href={`/events/${event.id}`} className="group block h-full">
      <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
        <div className="relative h-48 overflow-hidden bg-slate-200">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={event.image_url || DEFAULT_IMAGE}
            alt={event.title}
            className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
              past || cancelled ? "grayscale" : ""
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

          {cancelled && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-900/50">
              <span className="rounded-lg bg-red-600 px-4 py-2 text-sm font-bold uppercase tracking-wide text-white">
                Đã hủy
              </span>
            </div>
          )}

          <div className="absolute left-3 top-3 rounded-xl bg-white px-3 py-1.5 text-center shadow-md">
            <p className="text-lg font-bold leading-none text-slate-900">{day}</p>
            <p className="mt-0.5 text-[11px] font-semibold uppercase text-indigo-600">{month}</p>
          </div>

          <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-800 shadow">
            {formatPrice(event.price)}
          </span>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <span
            className={`mb-3 inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${meta.color}`}
          >
            <Icon className="h-3.5 w-3.5" />
            {event.category}
          </span>

          <h3 className="line-clamp-2 text-lg font-semibold leading-snug text-slate-900 transition group-hover:text-indigo-600">
            {event.title}
          </h3>

          <div className="mt-3 space-y-1.5 text-sm text-slate-600">
            <p className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 shrink-0 text-slate-400" />
              {formatDate(event.start_time, true)}
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
              <span className="line-clamp-1">{event.location}</span>
            </p>
          </div>

          <div className="mt-auto pt-5">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="text-slate-500">
                {event.registered}/{event.seats} đã đăng ký
              </span>
              <span className={`font-medium ${status.cls}`}>{status.text}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${status.bar}`}
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}