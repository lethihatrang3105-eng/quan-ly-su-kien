"use client";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type SessionItem = { id: number; start: string; end: string; remaining: number | null };

const TZ = "Asia/Ho_Chi_Minh";
const dayKey = (iso: string) => new Date(iso).toLocaleDateString("sv-SE", { timeZone: TZ });
const hm = (iso: string) =>
  new Date(iso).toLocaleTimeString("vi-VN", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false });

export function SessionPicker({
  sessions,
  value,
  onChange,
}: {
  sessions: SessionItem[];
  value: number | null;
  onChange: (id: number) => void;
}) {
  const days = useMemo(() => {
    const m = new Map<string, SessionItem[]>();
    for (const s of sessions) m.set(dayKey(s.start), [...(m.get(dayKey(s.start)) ?? []), s]);
    return m;
  }, [sessions]);

  const first = [...days.keys()].sort()[0] ?? "";
  const [day, setDay] = useState(first);
  const [month, setMonth] = useState((first || dayKey(new Date().toISOString())).slice(0, 7));
  const [y, mo] = month.split("-").map(Number);
  const offset = (new Date(Date.UTC(y, mo - 1, 1)).getUTCDay() + 6) % 7;
  const total = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  const cells: (number | null)[] = [...Array(offset).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  const go = (d: number) => setMonth(new Date(Date.UTC(y, mo - 1 + d, 1)).toISOString().slice(0, 7));
  const list = days.get(day) ?? [];

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <p className="text-sm font-medium text-slate-800">Chọn ngày và giờ</p>

      <div className="flex items-center justify-between">
        <button type="button" onClick={() => go(-1)} aria-label="Tháng trước" className="rounded-lg p-1.5 hover:bg-white">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-sm font-semibold">Tháng {mo}/{y}</span>
        <button type="button" onClick={() => go(1)} aria-label="Tháng sau" className="rounded-lg p-1.5 hover:bg-white">
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((d) => (
          <span key={d} className="py-1 text-slate-500">{d}</span>
        ))}
        {cells.map((n, i) => {
          if (!n) return <span key={i} />;
          const key = `${month}-${String(n).padStart(2, "0")}`;
          const has = days.has(key);
          const active = key === day;
          return (
            <button
              key={i}
              type="button"
              disabled={!has}
              onClick={() => setDay(key)}
              className={`h-8 rounded-full text-sm ${
                active ? "bg-indigo-600 font-semibold text-white" : has ? "bg-white font-medium text-slate-900 hover:bg-indigo-50" : "text-slate-300"
              }`}
            >
              {n}
            </button>
          );
        })}
      </div>

      {list.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {list.map((s) => {
            const full = s.remaining !== null && s.remaining <= 0;
            const on = value === s.id;
            return (
              <button
                key={s.id}
                type="button"
                disabled={full}
                onClick={() => onChange(s.id)}
                className={`rounded-lg border px-2 py-2 text-sm ${
                  on ? "border-indigo-600 bg-indigo-50 font-semibold text-indigo-700"
                  : full ? "border-slate-200 bg-slate-100 text-slate-400 line-through"
                  : "border-slate-200 bg-white hover:border-indigo-400"
                }`}
              >
                {hm(s.start)} - {hm(s.end)}
                <span className="block text-[11px] font-normal text-slate-500">
                  {full ? "Hết chỗ" : s.remaining === null ? "Còn chỗ" : `Còn ${s.remaining} chỗ`}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}