import Link from "next/link";
import { ScanLine, Search, Ticket } from "lucide-react";
import { EmptyEvents } from "@/components/empty-events";
import { EventCard } from "@/components/event-card";
import { Hero } from "@/components/hero";
import { HomeCalendar } from "@/components/home-calendar";
import { HomeNews } from "@/components/home-news";
import { HomeOrganizers } from "@/components/home-organizers";
import { HomeStats } from "@/components/home-stats";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";
import { getEvents, type EventRow } from "@/lib/db";

export const dynamic = "force-dynamic";

const steps = [
  {
    icon: Search,
    title: "Tìm sự kiện",
    text: "Duyệt danh sách, lọc theo danh mục hoặc tìm theo tên và địa điểm.",
  },
  {
    icon: Ticket,
    title: "Đăng ký nhận vé QR",
    text: "Đăng nhập, bấm đăng ký và nhận ngay vé điện tử kèm mã QR, lưu sẵn trong mục Vé của tôi.",
  },
  {
    icon: ScanLine,
    title: "Check-in tại cửa",
    text: "Đưa mã QR cho ban tổ chức quét, vào cửa chỉ trong vài giây.",
  },
];

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q = "", category = "" } = await searchParams;
  const user = await getCurrentUser();
  const manager = !!user && user.role !== "attendee";

  const all = await getEvents();
  const now = Date.now();
  const isUpcoming = (e: EventRow) =>
    new Date((e as EventRow & { end_time?: Date }).end_time ?? e.start_time).getTime() >= now;
  const upcomingAll = all.filter(isUpcoming);
  const categories = Array.from(new Set(all.map((e) => e.category)));

  const keyword = q.toLowerCase();
  const matches = (e: EventRow) =>
    (!keyword ||
      e.title.toLowerCase().includes(keyword) ||
      e.location.toLowerCase().includes(keyword)) &&
    (!category || e.category === category);

  const upcoming = upcomingAll.filter(matches);
  const past = all.filter((e) => !isUpcoming(e)).filter(matches).reverse();

  const chip = "rounded-full px-4 py-2 text-sm font-medium transition";
  const chipOn = "bg-slate-900 text-white";
  const chipOff = "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100";

  return (
    <main className="min-h-screen">
      <SiteHeader />

      <Hero events={upcomingAll} q={q} canCreate={manager} />
      <HomeStats />

      {/* ===== SỰ KIỆN ===== */}
      <section id="su-kien" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">Sự kiện sắp diễn ra</h2>
            <p className="mt-1 text-slate-500">Chọn sự kiện bạn quan tâm và đăng ký ngay.</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link href="/#su-kien" className={`${chip} ${!category ? chipOn : chipOff}`}>
              Tất cả
            </Link>
            {categories.map((c) => (
              <Link
                key={c}
                href={`/?category=${encodeURIComponent(c)}#su-kien`}
                className={`${chip} ${category === c ? chipOn : chipOff}`}
              >
                {c}
              </Link>
            ))}
          </div>
        </div>

        {q && (
          <p className="mb-6 text-sm text-slate-500">
            Kết quả cho “{q}”,{" "}
            <Link href="/#su-kien" className="font-medium text-indigo-600 hover:underline">
              xóa tìm kiếm
            </Link>
          </p>
        )}

        {upcoming.length === 0 ? (
          <EmptyEvents hasAny={all.length > 0} manager={manager} />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
          </div>
        )}

        {past.length > 0 && (
          <div className="mt-16">
            <h3 className="mb-6 text-xl font-bold text-slate-900">Sự kiện đã diễn ra</h3>
            <div className="grid gap-6 opacity-80 sm:grid-cols-2 lg:grid-cols-3">
              {past.slice(0, 3).map((e) => (
                <EventCard key={e.id} event={e} past />
              ))}
            </div>
          </div>
        )}
      </section>

      <HomeCalendar />
      <HomeNews />
      <HomeOrganizers />

      {/* ===== CÁCH HOẠT ĐỘNG ===== */}
      <section id="cach-hoat-dong" className="scroll-mt-20 bg-white py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Tham dự sự kiện chỉ với 3 bước
            </h2>
            <p className="mt-2 text-slate-500">Nhanh gọn, không cần cài đặt gì thêm.</p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <div key={s.title} className="relative rounded-3xl bg-slate-50 p-8 ring-1 ring-slate-200">
                <span className="absolute right-6 top-5 text-5xl font-bold text-slate-200">{i + 1}</span>
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-fuchsia-600 text-white shadow-lg shadow-indigo-500/30">
                  <s.icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-slate-600">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}