import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, MapPin } from "lucide-react";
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
    <div className={`flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 sm:flex-row ${past ? "opacity-70" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={t.image_url || DEFAULT_IMAGE} alt="" className="h-36 object-cover sm:h-auto sm:w-44" />

      <div className="flex-1 space-y-2 p-5">
        <Link href={`/events/${t.event_id}`} className="text-lg font-semibold hover:text-indigo-600">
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
          {t.ticket_name ?? "Vé chung"}: {formatPrice(t.price)}
        </p>
        {!past && !t.checked_in_at && (
          <form action={cancelRegistrationAction}>
            <input type="hidden" name="id" value={t.id} />
            <ConfirmButton message="Bạn chắc chắn muốn hủy đăng ký?" className="text-sm text-red-600">
              Hủy đăng ký
            </ConfirmButton>
          </form>
        )}
      </div>

      <div className="flex flex-col items-center justify-center gap-2 border-t border-dashed bg-slate-50 p-5 sm:border-l sm:border-t-0">
        {t.payment_status === "unpaid" ? (
          <Link href={`/events/${t.event_id}`} className="text-sm font-medium text-amber-700">
            Chờ thanh toán: xem mã QR
          </Link>
        ) : (
          <>
            <Qr value={t.code} size={110} />
            <p className="font-mono text-[11px] text-slate-600">{t.code}</p>
            <TicketDownload
              title={t.title}
              when={formatDate(t.start_time, true)}
              location={t.location}
              name={name}
              code={t.code}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default async function MyTicketsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/my-tickets");
  const tickets = await getUserTickets(user.id);
  const now = Date.now();
  const isPast = (t: MyTicket) => new Date(t.start_time).getTime() < now;

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-4xl space-y-4 px-4 py-12">
        <h1 className="text-3xl font-bold">Vé của tôi</h1>
        {tickets.length === 0 && (
          <p className="text-slate-500">
            Bạn chưa đăng ký sự kiện nào. <Link href="/#su-kien" className="text-indigo-600">Khám phá sự kiện</Link>
          </p>
        )}
        {[...tickets].sort((a, b) => Number(isPast(a)) - Number(isPast(b))).map((t) => (
          <TicketCard key={t.id} t={t} past={isPast(t)} name={user.name} />
        ))}
      </div>
    </main>
  );
}