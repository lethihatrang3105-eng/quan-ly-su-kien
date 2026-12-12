"use client";

import Link from "next/link";
import { useState } from "react";
import { formatPrice } from "@/lib/format";

type Day = { key: string; wd: string; day: string; month: string };
type Ev = { id: number; title: string; location: string; day: string; time: string; price: number };

export function CalendarStrip({ days, events }: { days: Day[]; events: Ev[] }) {
  const first = days.find((d) => events.some((e) => e.day === d.key))?.key ?? days[0].key;
  const [selected, setSelected] = useState(first);
  const list = events.filter((e) => e.day === selected);

  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <h2 className="text-3xl font-bold tracking-tight text-slate-900">Lịch 14 ngày tới</h2>
      <p className="mt-1 text-slate-500">Chọn một ngày để xem các sự kiện diễn ra hôm đó.</p>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
        {days.map((d) => {
          const n = events.filter((e) => e.day === d.key).length;
          const active = d.key === selected;
          return (
            <button
              key={d.key}
              onClick={() => setSelected(d.key)}
              aria-pressed={active}
              className={`flex min-w-[72px] shrink-0 flex-col items-center rounded-2xl border px-3 py-3 ${
                active
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <span className="text-xs">{d.wd}</span>
              <span className="text-xl font-bold">{d.day}</span>
              <span className="text-xs opacity-70">Th{Number(d.month)}</span>
              <span className={`mt-1 h-1.5 w-1.5 rounded-full ${n ? "bg-fuchsia-500" : "bg-transparent"}`} />
            </button>
          );
        })}
      </div>

      <div className="mt-4 space-y-3">
        {list.length === 0 && (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
            Ngày này chưa có sự kiện. Các ngày có dấu chấm tím là ngày có sự kiện.
          </p>
        )}
        {list.map((e) => (
          <Link
            key={e.id}
            href={`/events/${e.id}`}
            className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 hover:shadow-md"
          >
            <span className="w-16 shrink-0 text-center text-lg font-bold text-indigo-600">{e.time}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold text-slate-900">{e.title}</span>
              <span className="block truncate text-sm text-slate-500">{e.location}</span>
            </span>
            <span className="shrink-0 text-sm font-medium text-slate-700">{formatPrice(e.price)}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}