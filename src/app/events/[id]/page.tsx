import { FeaturedButton } from "@/components/featured-button";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EventCard } from "@/components/event-card";
import { EventDetails } from "@/components/event-details";
import { FavoriteButton } from "@/components/favorite-button";
import { QuickFacts } from "@/components/quick-facts";
import { RegisterForm } from "@/components/register-form";
import { Reviews } from "@/components/reviews";
import { RichText } from "@/components/rich-text";
import { ShareButton } from "@/components/share-button";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";
import { getEvent, getRelatedEvents, sql, type EventRow } from "@/lib/db";
import { DEFAULT_IMAGE, formatPrice, googleCalendarUrl } from "@/lib/format";

export const dynamic = "force-dynamic";

type FullEvent = EventRow & { end_time: Date | null; register_deadline: Date | null; contact: string };

export default async function EventDetail({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const event = (await getEvent(id)) as FullEvent | null;
  if (!event) notFound();

  const user = await getCurrentUser();
  const isOwner = !!user && (user.role === "admin" || event.organizer_id === user.id);
  const visible = ["published", "cancelled"].includes(event.status);
  if (!visible && !isOwner) notFound();

  const [ticketRows, related, typeRows, favRows, waitRows] = await Promise.all([
    user
      ? sql`SELECT code, is_guest, price, payment_status FROM registrations WHERE event_id = ${id} AND user_id = ${user.id} ORDER BY id`      : Promise.resolve([]),
    getRelatedEvents(event.category, id),
    sql`SELECT t.id, t.name, t.price,
      t.quantity - (SELECT COUNT(*)::int FROM registrations r WHERE r.ticket_type_id = t.id) AS remaining
      FROM ticket_types t WHERE t.event_id = ${id} ORDER BY t.price`,
    user ? sql`SELECT 1 FROM favorites WHERE user_id = ${user.id} AND event_id = ${id}` : Promise.resolve([]),
    user
      ? sql`SELECT (SELECT COUNT(*)::int FROM waitlist w2 WHERE w2.event_id = ${id} AND w2.created_at <= w.created_at) AS pos
            FROM waitlist w WHERE w.event_id = ${id} AND w.user_id = ${user.id}`
      : Promise.resolve([]),
  ]);

  const existing = ticketRows.map((r) => ({
    code: r.code as string,
    guest: r.is_guest as boolean,
    price: r.price as number,
    paid: r.payment_status === "paid",
  }));
  const bank =
    process.env.BANK_ID && process.env.BANK_ACCOUNT
      ? { id: process.env.BANK_ID, account: process.env.BANK_ACCOUNT, name: process.env.BANK_ACCOUNT_NAME ?? "" }
      : null;
      const types = typeRows as { id: number; name: string; price: number; remaining: number }[];
  const sessionRows = await sql`
    SELECT s.id, s.start_time, s.end_time,
      CASE WHEN s.seats IS NULL THEN NULL
        ELSE s.seats - (SELECT COUNT(*)::int FROM registrations r WHERE r.session_id = s.id) END AS remaining
    FROM event_sessions s
    WHERE s.event_id = ${id} AND s.start_time >= now()
    ORDER BY s.start_time`;
  const sessions = sessionRows.map((s) => ({
    id: s.id as number,
    start: new Date(s.start_time as Date).toISOString(),
    end: new Date(s.end_time as Date).toISOString(),
    remaining: s.remaining as number | null,
  }));

  const now = Date.now();
  const passed = (d: Date | null) => !!d && new Date(d).getTime() < now;
  const closed =
    event.status === "cancelled" ? "Sự kiện đã bị hủy."
    : passed(event.end_time) ? "Sự kiện đã kết thúc."
    : passed(event.start_time) ? "Sự kiện đã bắt đầu."
    : passed(event.register_deadline) ? "Đã hết hạn đăng ký."
    : null;
  const left = event.seats - event.registered;
  const soldOut = types.length > 0 && types.every((t) => t.remaining <= 0);

  const btn = "rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium hover:bg-slate-50";
  const box = "rounded-2xl border border-slate-200 bg-white p-6";

  const notice =
    event.status === "draft" ? "Bản nháp, chỉ bạn nhìn thấy."
    : event.status === "pending" ? "Đang chờ quản trị viên duyệt, chỉ bạn nhìn thấy."
    : event.status === "rejected" ? "Sự kiện bị từ chối, chỉ bạn nhìn thấy."
    : null;

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-6xl px-4 py-8">
        <Link href="/" className="text-sm text-indigo-600">Quay lại danh sách</Link>
        {notice && <p className="mt-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">{notice}</p>}
        {event.status === "cancelled" && (
          <p className="mt-3 rounded-xl bg-red-50 p-4 text-sm font-medium text-red-700">Sự kiện này đã bị hủy.</p>
        )}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={event.image_url || DEFAULT_IMAGE}
          alt={event.title}
          className={`mt-4 h-72 w-full rounded-2xl object-cover md:h-96 ${event.status === "cancelled" ? "grayscale" : ""}`}
        />

        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div>
              <p className="text-sm font-medium text-indigo-600">{event.category}</p>
              <h1 className="mt-1 text-3xl font-bold">{event.title}</h1>
            </div>

            <QuickFacts event={event} fromPrice={types.length > 1} />

            <div className="flex flex-wrap gap-3">
              <a
                href={googleCalendarUrl({
                  title: event.title,
                  start: event.start_time,
                  end: event.end_time,
                  location: event.location,
                  description: event.description,
                })}
                target="_blank"
                rel="noopener noreferrer"
                className={btn}
              >
                Thêm vào Google Calendar
              </a>
              <FavoriteButton eventId={id} initial={favRows.length > 0} loggedIn={!!user} />
              <ShareButton title={event.title} />
            </div>

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="bg-gradient-to-r from-slate-900 to-indigo-900 px-6 py-4">
                <h2 className="text-lg font-bold text-white">Về sự kiện</h2>
              </div>
              <div className="p-6 sm:p-8">
                {event.description ? (
                  <RichText text={event.description} />
                ) : (
                  <p className="text-slate-500">Chưa có mô tả.</p>
                )}
              </div>
            </section>
          </div>

          <aside>
            <div className={`${box} sticky top-24 space-y-4`}>
              <div>
                <p className="text-sm text-slate-500">{types.length > 1 ? "Giá vé từ" : "Giá vé"}</p>
                <p className="text-3xl font-bold text-indigo-600">{formatPrice(event.price)}</p>
                <p className="mt-1 text-sm text-slate-600">
                                    Còn {Math.max(0, left)} chỗ
                </p>
              </div>
              {existing.length > 0 || (!closed && visible) ? (
                <RegisterForm
                  eventId={id}
                  full={left <= 0 || soldOut}
                  loggedIn={!!user}
                  existing={existing}
                  types={types}
                  sessions={sessions}
                  bank={bank}
                  price={event.price}
                  seatsLeft={Math.max(0, left)}
                  waiting={waitRows.length > 0}
                  position={waitRows.length ? (waitRows[0].pos as number) : null}
                />
              ) : (
                <p className="rounded-lg bg-slate-100 p-4 text-center font-medium text-slate-600">
                  {closed ?? "Sự kiện chưa mở đăng ký."}
                </p>
              )}
            </div>
          </aside>
        </div>

        <EventDetails eventId={id} />
        <Reviews eventId={id} />

        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-6 text-xl font-bold">Sự kiện liên quan</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((e) => <EventCard key={e.id} event={e} />)}
            </div>
          </section>
        )}
      </div>
      <SiteFooter />
                <FeaturedButton eventId={id} />
    </main>
  );
}