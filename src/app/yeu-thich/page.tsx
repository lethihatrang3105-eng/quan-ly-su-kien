import Link from "next/link";
import { redirect } from "next/navigation";
import { EventCard } from "@/components/event-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";
import { getFavoriteEvents } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function FavoritesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/yeu-thich");
  const events = await getFavoriteEvents(user.id);
  const now = Date.now();

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-6xl px-4 py-12">
        <h1 className="text-3xl font-bold">Sự kiện đã lưu</h1>
        <p className="mt-1 text-slate-500">Những sự kiện bạn muốn xem lại sau.</p>

        {events.length === 0 ? (
          <div className="mt-8 rounded-3xl border-2 border-dashed border-slate-300 bg-white p-14 text-center">
            <p className="font-semibold text-slate-800">Bạn chưa lưu sự kiện nào</p>
            <p className="mt-1 text-sm text-slate-500">Bấm &quot;Lưu sự kiện&quot; ở trang chi tiết để lưu vào đây.</p>
            <Link href="/#su-kien" className="mt-6 inline-block rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white">
              Khám phá sự kiện
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((e) => (
              <EventCard key={e.id} event={e} past={new Date(e.start_time).getTime() < now} />
            ))}
          </div>
        )}
      </div>
      <SiteFooter />
    </main>
  );
}