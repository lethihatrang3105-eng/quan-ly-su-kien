"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { EventRow } from "@/lib/db";
import { DEFAULT_IMAGE, formatDate, formatPrice } from "@/lib/format";

export function Hero({
  events,
  q,
  canCreate = false,
}: {
  events: EventRow[];
  q: string;
  canCreate?: boolean;
}) {
  const open = events.filter((e) => e.status === "published");
  const slides = open.slice(0, 4);
  const categories = Array.from(new Set(open.map((e) => e.category))).slice(0, 5);
  const [index, setIndex] = useState(0);
  const current = slides[index % Math.max(1, slides.length)];

  // Tự chuyển ảnh sau 6 giây
  useEffect(() => {
    if (slides.length < 2) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % slides.length), 6000);
    return () => clearTimeout(timer);
  }, [index, slides.length]);

  return (
    <section className="bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 text-white">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 lg:grid-cols-2">
        <div>
          <h1 className="text-4xl font-bold leading-tight lg:text-[2.6rem]">
            Tìm sự kiện, nhận vé, <br />
            check-in trong vài giây.
          </h1>
          <p className="mt-4 max-w-md text-lg text-slate-300">
            Khám phá hội thảo, đêm nhạc, giải đấu và đăng ký chỉ với một cú nhấp.
          </p>

          <form action="/#su-kien" className="mt-8 flex gap-2 rounded-2xl bg-white p-2">
            <input
              name="q"
              defaultValue={q}
              placeholder="Tên sự kiện, địa điểm..."
              className="min-w-0 flex-1 px-3 text-slate-900 outline-none"
            />
            <button className="rounded-xl bg-indigo-600 px-5 py-2.5 font-medium hover:bg-indigo-700">
              Tìm kiếm
            </button>
          </form>

          <div className="mt-4 flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link
                key={c}
                href={`/?category=${encodeURIComponent(c)}#su-kien`}
                className="rounded-full border border-white/20 px-4 py-1.5 text-sm hover:bg-white/10"
              >
                {c}
              </Link>
            ))}
          </div>
        </div>

        {current ? (
          <div>
            <Link href={`/events/${current.id}`} className="relative block h-96 overflow-hidden rounded-3xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={current.image_url || DEFAULT_IMAGE} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-6 pt-20">
                <p className="text-sm text-indigo-200">{formatDate(current.start_time, true)}</p>
                <p className="mt-1 line-clamp-2 text-2xl font-bold">{current.title}</p>
                <p className="line-clamp-1 text-sm text-slate-300">{current.location}</p>
                <span className="mt-3 inline-block rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-900">
                  Xem và đăng ký ({formatPrice(current.price)})
                </span>
              </div>
            </Link>
            <div className="mt-3 flex justify-center gap-2">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  onClick={() => setIndex(i)}
                  aria-label={`Xem ${s.title}`}
                  className={`h-2.5 rounded-full ${i === index ? "w-8 bg-white" : "w-2.5 bg-white/30"}`}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-white/30 p-12 text-center">
            <p className="text-lg font-semibold">Chưa có sự kiện sắp diễn ra</p>
            <p className="mt-2 text-sm text-slate-300">
              {canCreate ? "Hãy tạo sự kiện đầu tiên." : "Hãy quay lại sau hoặc xem tin tức mới nhất."}
            </p>
            <Link
              href={canCreate ? "/admin/events/new" : "/tin-tuc"}
              className="mt-4 inline-block rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-slate-900"
            >
              {canCreate ? "Tạo sự kiện" : "Xem tin tức"}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}