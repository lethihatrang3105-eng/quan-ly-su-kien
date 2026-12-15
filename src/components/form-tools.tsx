"use client";

import { useEffect, useRef, useState } from "react";

const KEY = "eventhub-draft";
const FIELDS = [
  "title", "organizer", "location", "contact", "start_time", "end_time", "register_deadline",
  "price", "seats", "description", "agenda", "rules", "refund_policy", "payment_guide", "format", "status",
];

type Preview = { title: string; when: string; location: string; price: string; description: string; image: string };

export function FormTools({ isNew }: { isNew: boolean }) {
  const anchor = useRef<HTMLDivElement>(null);
  const [saved, setSaved] = useState<Record<string, string> | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);

  const getForm = () => anchor.current?.closest("form") ?? null;
  const field = (form: HTMLFormElement, name: string) =>
    form.querySelector<HTMLInputElement>(`[name="${name}"]`);

  useEffect(() => {
    const form = getForm();
    if (!form || !isNew) return;

    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setSaved(JSON.parse(raw));
    } catch {}

    let timer: ReturnType<typeof setTimeout>;
    const save = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const data: Record<string, string> = {};
        FIELDS.forEach((n) => {
          const v = field(form, n)?.value;
          if (v) data[n] = v;
        });
        try {
          if (Object.keys(data).length) localStorage.setItem(KEY, JSON.stringify(data));
        } catch {}
      }, 800);
    };
    const clear = () => {
      clearTimeout(timer);
      try { localStorage.removeItem(KEY); } catch {}
    };
    form.addEventListener("input", save);
    form.addEventListener("submit", clear);
    return () => {
      clearTimeout(timer);
      form.removeEventListener("input", save);
      form.removeEventListener("submit", clear);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isNew]);

  function restore() {
    const form = getForm();
    if (!form || !saved) return;
    for (const [name, value] of Object.entries(saved)) {
      const el = field(form, name);
      if (!el) continue;
      const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype
        : el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(el, value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
    setSaved(null);
  }

  function discard() {
    try { localStorage.removeItem(KEY); } catch {}
    setSaved(null);
  }

  function openPreview() {
    const form = getForm();
    if (!form) return;
    const v = (n: string) => field(form, n)?.value ?? "";
    const start = v("start_time");
    const price = Number(v("price")) || 0;
    setPreview({
      title: v("title") || "(Chưa có tên sự kiện)",
      when: start ? new Date(start).toLocaleString("vi-VN", { dateStyle: "full", timeStyle: "short" }) : "Chưa chọn thời gian",
      location: v("location") || "Chưa có địa điểm",
      price: price === 0 ? "Miễn phí" : `${price.toLocaleString("vi-VN")}đ`,
      description: v("description"),
      image: v("image_url"),
    });
  }

  return (
    <div ref={anchor} className="space-y-3">
      {saved && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          <span>Có bản nháp chưa lưu từ lần điền trước.</span>
          <span className="flex gap-3">
            <button type="button" onClick={restore} className="font-semibold text-indigo-700 hover:underline">Khôi phục</button>
            <button type="button" onClick={discard} className="text-slate-600 hover:underline">Bỏ qua</button>
          </span>
        </div>
      )}

      <button
        type="button"
        onClick={openPreview}
        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50"
      >
        Xem trước
      </button>

      {preview && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/60 p-4" onClick={() => setPreview(null)}>
          <div className="my-8 w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            {preview.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview.image} alt="" className="h-52 w-full object-cover" />
            )}
            <div className="space-y-3 p-6">
              <p className="text-xs font-semibold uppercase text-indigo-600">Xem trước</p>
              <h2 className="text-2xl font-bold">{preview.title}</h2>
              <p className="text-sm text-slate-600">{preview.when}</p>
              <p className="text-sm text-slate-600">{preview.location}</p>
              <p className="text-lg font-bold text-indigo-600">{preview.price}</p>
              {preview.description && <p className="whitespace-pre-line text-sm text-slate-700">{preview.description}</p>}
              <button type="button" onClick={() => setPreview(null)} className="mt-2 w-full rounded-lg bg-slate-900 py-2.5 text-sm font-medium text-white">
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}