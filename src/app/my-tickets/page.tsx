import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, MapPin, Ticket } from "lucide-react";
import { ConfirmButton } from "@/components/confirm-button";
import { Qr } from "@/components/qr";
import { SiteHeader } from "@/components/site-header";
import { TicketDownload } from "@/components/ticket-download";
import { getCurrentUser } from "@/lib/auth";
import { getUserTickets, type MyTicket } from "@/lib/db";
import { DEFAULT_IMAGE, formatDate, formatPrice } from "@/lib/format";
import { cancelRegistrationAction } from "@/app/actions";

export const dynamic = "force-dynamic";

function TicketCard({ t, past, name }: { t: MyTicket; past: boolean; name: string }) {
  return (
    <div
      className={`flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 sm:flex-row ${
        past ? "opacity-70" : ""
      }`}
    >
      <div className="relative h-36 bg-slate-200 sm:h-auto sm:w-44">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={t.image_url || DEFAULT_IMAGE}
          alt={t.title}
          className={`h-full w-full object-cover ${past ? "grayscale" : ""}`}
        />
      </div>

      <div className="flex-1 space-y-2 p-5">
        <Link
          href={`/events/${t.event_id}`}
          className="line-clamp-2 text-lg font-semibold text-slate-900 hover:text-indigo-600"
        >
          {t.title}
        </Link>
        <p className="flex items-center gap-2 text-sm text-slate-600">
          <CalendarDays className="h-4 w-4 shrink-0 text-indigo-500" />
          {formatDate(t.start_time, true)}
        </p>
        <p className="flex items-center gap-2 text-sm text-slate-600">
          <MapPin className="h-4 w-4 shrink-0 text-indigo-500" />
          {t.location}
        </p>
        <p className="text-xs text-slate-500">
          {t.ticket_name ?? "Vé chung"}: {formatPrice(t.price)}, đăng ký lúc {formatDate(t.created_at, true)}
        </p>

        {!past && !t.checked_in_at && (
          <form action={cancelRegistrationAction} className="pt-1">
            <input type="hidden" name="id" value={t.id} />
            <ConfirmButton
              message="Bạn chắc chắn muốn hủy đăng ký sự kiện này?"
              className="text-sm text-red-600 hover:underline"
            >
              Hủy đăng ký
            </ConfirmButton>
          </form>
        )}
      </div>

      <div className="flex flex-col items-center justify-center gap-2 border-t border-dashed border-slate-200 bg-slate-50 p-5 sm:border-l sm:border-t-0">
        <Qr value={t.code} size={110} />
        <p className="font-mono text-[11px] text-slate-600">{t.code}</p>
        <TicketDownload
          title={t.title}
          when={formatDate(t.start_time, true)}
          location={t.location}
          name={name}
          code={t.code}
        />
      </div>
    </div>
  );
}

export default async function MyTicketsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/my-tickets");

  const tickets = await getUserTickets(user.id);
  const now = Date.now();
  const upcoming = tickets.filter((t) => new Date(t.start_time).getTime() >= now);
  const past = tickets.filter((t) => new Date(t.start_time).getTime() < now).reverse();

  return (
    <main className="min-h-screen">
      <SiteHeader />

      <div className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Vé của tôi</h1>
        <p className="mt-1 text-slate-500">Mang mã QR này đến sự kiện để check-in.</p>

        {tickets.length === 0 ? (
          <div className="mt-10 rounded-3xl border-2 border-dashed border-slate-300 bg-white p-14 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
              <Ticket className="h-7 w-7" />
            </div>
            <p className="text-lg font-semibold text-slate-800">Bạn chưa đăng ký sự kiện nào</p>
            <Link
              href="/#su-kien"
              className="mt-6 inline-block rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Khám phá sự kiện
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-10">
            {upcoming.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-lg font-semibold">Sắp diễn ra ({upcoming.length})</h2>
                {upcoming.map((t) => (
                  <TicketCard key={t.id} t={t} past={false} name={user.name} />
                ))}
              </section>
            )}
            {past.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-lg font-semibold text-slate-600">Đã diễn ra</h2>
                {past.map((t) => (
                  <TicketCard key={t.id} t={t} past name={user.name} />
                ))}
              </section>
            )}
          </div>
        )}
      </div>
    </main>
  );
}