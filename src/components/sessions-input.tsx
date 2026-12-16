"use client";
import { useState } from "react";

export type SessionInput = { id: number; start: string; end: string; seats: number | ""; sold: number };

const pad = (n: number) => String(n).padStart(2, "0");
const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};
const fromMin = (n: number) => `${pad(Math.floor(n / 60))}:${pad(n % 60)}`;

export function SessionsInput({ initial, className }: { initial: SessionInput[]; className: string }) {
  const [rows, setRows] = useState(initial.map((s) => ({ ...s, key: s.id })));
  const [gen, setGen] = useState({ date: "", from: "08:00", to: "17:00", len: 60, seats: "" });

  const blank = () => ({ key: -Date.now() - Math.random(), id: 0, start: "", end: "", seats: "" as number | "", sold: 0 });

  function generate() {
    if (!gen.date || !gen.len || toMin(gen.to) <= toMin(gen.from)) return;
    const made = [];
    for (let t = toMin(gen.from); t + gen.len <= toMin(gen.to); t += gen.len) {
      made.push({
        ...blank(),
        key: -Date.now() - t,
        start: `${gen.date}T${fromMin(t)}`,
        end: `${gen.date}T${fromMin(t + gen.len)}`,
        seats: (gen.seats === "" ? "" : Number(gen.seats)) as number | "",
      });
    }
    setRows([...rows, ...made]);
  }

  return (
    <fieldset className="space-y-3">
      <legend className="mb-1 text-sm font-medium">Các suất theo ngày và giờ (không bắt buộc)</legend>
      <p className="text-xs text-slate-500">
        Dùng khi sự kiện có nhiều khung giờ (triển lãm, workshop lặp lại). Người đăng ký sẽ chọn ngày và giờ trên lịch.
      </p>

      <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 sm:grid-cols-6">
        <input type="date" value={gen.date} onChange={(e) => setGen({ ...gen, date: e.target.value })} className={`${className} sm:col-span-2`} />
        <input type="time" value={gen.from} onChange={(e) => setGen({ ...gen, from: e.target.value })} className={className} />
        <input type="time" value={gen.to} onChange={(e) => setGen({ ...gen, to: e.target.value })} className={className} />
        <input type="number" min={15} step={15} value={gen.len} onChange={(e) => setGen({ ...gen, len: Number(e.target.value) })} className={className} title="Phút mỗi suất" />
        <input type="number" min={1} placeholder="Chỗ/suất" value={gen.seats} onChange={(e) => setGen({ ...gen, seats: e.target.value })} className={className} />
        <button type="button" onClick={generate} className="col-span-2 rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white sm:col-span-6">
          Tạo các suất cho ngày này (từ giờ, đến giờ, số phút mỗi suất)
        </button>
      </div>

      {rows.map((s) => (
        <div key={s.key} className="grid grid-cols-2 gap-2 sm:grid-cols-[1fr_1fr_100px_auto]">
          <input type="hidden" name="s_id" value={s.id} />
          <input type="datetime-local" name="s_start" required defaultValue={s.start} className={className} />
          <input type="datetime-local" name="s_end" required defaultValue={s.end} className={className} />
          <input type="number" name="s_seats" min={1} defaultValue={s.seats} placeholder="Số chỗ" className={className} />
          {s.sold > 0 ? (
            <span className="self-center text-xs text-slate-500">Đã có {s.sold} vé</span>
          ) : (
            <button type="button" onClick={() => setRows(rows.filter((r) => r.key !== s.key))} className="text-sm text-red-600">
              Xóa
            </button>
          )}
        </div>
      ))}

      <button type="button" onClick={() => setRows([...rows, blank()])} className="rounded-lg border border-dashed border-indigo-400 px-4 py-2 text-sm font-medium text-indigo-600">
        + Thêm một suất
      </button>
    </fieldset>
  );
}