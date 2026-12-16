"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { DEFAULT_IMAGE } from "@/lib/format";

export function FeaturedFloat({ items }: { items: { id: number; title: string; image_url: string | null }[] }) {
  const [i, setI] = useState(0);
  const [closed, setClosed] = useState(false);
  const path = usePathname();
  if (closed || !items.length || /^\/(admin|login|register|events)/.test(path)) return null;
  const e = items[i % items.length];
  const move = (d: number) => setI((i + d + items.length) % items.length);

  return (
    <div className="fixed bottom-5 left-4 z-30 w-[min(16rem,calc(100vw-6.5rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
      <div className="flex items-center justify-between px-3 py-1.5 text-xs font-semibold text-amber-600">
        ★ Sự kiện nổi bật
        <button onClick={() => setClosed(true)} aria-label="Đóng" className="text-slate-400">✕</button>
      </div>
      <Link href={`/events/${e.id}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={e.image_url || DEFAULT_IMAGE} alt="" className="h-28 w-full object-cover" />
        <p className="line-clamp-2 px-3 py-2 text-sm font-medium">{e.title}</p>
      </Link>
      {items.length > 1 && (
        <div className="flex justify-between border-t px-3 py-1">
          <button onClick={() => move(-1)} aria-label="Trước" className="px-3">‹</button>
          <button onClick={() => move(1)} aria-label="Sau" className="px-3">›</button>
        </div>
      )}
    </div>
  );
}