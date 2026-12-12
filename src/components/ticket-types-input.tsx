"use client";
import { useState } from "react";

export type TicketInput = { id: number; name: string; price: number | ""; quantity: number | ""; sold: number };

export function TicketTypesInput({ initial, className }: { initial: TicketInput[]; className: string }) {
  const [rows, setRows] = useState(initial.map((t) => ({ ...t, key: t.id })));
  const add = () =>
    setRows([...rows, { key: -Date.now(), id: 0, name: "", price: "", quantity: "", sold: 0 }]);

  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-medium">Loại vé (không bắt buộc)</legend>
      {rows.map((t) => (
        <div key={t.key} className="grid grid-cols-2 gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
          <input type="hidden" name="t_id" value={t.id} />
          <input name="t_name" required defaultValue={t.name} placeholder="Tên (Thường, VIP...)" className={className} />
          <input name="t_price" type="number" required min={0} defaultValue={t.price} placeholder="Giá" className={className} />
          <input name="t_qty" type="number" required min={Math.max(1, t.sold)} defaultValue={t.quantity} placeholder="Số lượng" className={className} />
          {t.sold > 0 ? (
            <span className="self-center text-xs text-slate-500">Đã có {t.sold} vé</span>
          ) : (
            <button type="button" onClick={() => setRows(rows.filter((r) => r.key !== t.key))} className="text-sm text-red-600">
              Xóa
            </button>
          )}
        </div>
      ))}
      <button type="button" onClick={add} className="rounded-lg border border-dashed border-indigo-400 px-4 py-2 text-sm font-medium text-indigo-600">
        + Thêm loại vé
      </button>
    </fieldset>
  );
}