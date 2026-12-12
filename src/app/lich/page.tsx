import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getEvents, type EventRow } from "@/lib/db";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function CalendarPage() {
  const events = (await getEvents()).filter(
    (e) => e.status === "published" && new Date(e.start_time).getTime() >= Date.now(),
  );

  const months = new Map<string, EventRow[]>();
  for (const e of events) {
    const key = new Date(e.start_time).toLocaleDateString("vi-VN", {
      timeZone: "Asia/Ho_Chi_Minh",
      month: "long",
      year: "numeric",
    });
    months.set(key, [...(months.get(key) ?? []), e]);
  }

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-3xl font-bold">Lịch sự kiện</h1>
        {events.length === 0 && <p className="mt-6 text-slate-500">Chưa có sự kiện sắp tới.</p>}
        {[...months].map(([month, list]) => (
          <section key={month} className="mt-8">
            <h2 className="mb-3 text-lg font-semibold first-letter:uppercase">{month}</h2>
            <div className="divide-y rounded-2xl border border-slate-200 bg-white">
              {list.map((e) => (
                <Link key={e.id} href={`/events/${e.id}`} className="block p-4 hover:bg-indigo-50">
                  <p className="text-sm text-indigo-600">{formatDate(e.start_time, true)}</p>
                  <p className="font-semibold">{e.title}</p>
                  <p className="text-sm text-slate-500">{e.location}</p>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
      <SiteFooter />
    </main>
  );
}