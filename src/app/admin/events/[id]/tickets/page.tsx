import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";
import { getEvent, sql } from "@/lib/db";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

async function check(id: number) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  const event = Number.isInteger(id) ? await getEvent(id) : null;
  if (!event || user.role === "attendee") notFound();
  if (user.role !== "admin" && event.organizer_id !== user.id) notFound();
  return event;
}

async function save(formData: FormData) {
  "use server";
  const eventId = Number(formData.get("event_id"));
  await check(eventId);
  const remove = Number(formData.get("remove"));

  if (remove) {
    // Chỉ xóa được loại vé chưa ai đăng ký
    await sql`DELETE FROM ticket_types WHERE id = ${remove} AND event_id = ${eventId}
      AND NOT EXISTS (SELECT 1 FROM registrations WHERE ticket_type_id = ${remove})`;
  } else {
    const name = String(formData.get("name") ?? "").trim();
    const price = Math.max(0, Math.floor(Number(formData.get("price")) || 0));
    const quantity = Math.max(1, Math.floor(Number(formData.get("quantity")) || 1));
    if (!name) return;
    await sql`INSERT INTO ticket_types (event_id, name, price, quantity)
      VALUES (${eventId}, ${name}, ${price}, ${quantity})`;
  }
  // Giá hiện ở trang chủ là giá vé thấp nhất
  await sql`UPDATE events SET price = COALESCE(
    (SELECT MIN(price) FROM ticket_types WHERE event_id = ${eventId}), price)
    WHERE id = ${eventId}`;
  revalidatePath(`/admin/events/${eventId}/tickets`);
}

export default async function TicketsPage({ params }: { params: Promise<{ id: string }> }) {
  const event = await check(Number((await params).id));
  const types = await sql`SELECT * FROM ticket_types WHERE event_id = ${event.id} ORDER BY price`;
  const input = "rounded-lg border border-slate-300 px-3 py-2 text-sm";

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-2xl px-4 py-10">
        <Link href={`/admin/events/${event.id}`} className="text-sm text-indigo-600">Quay lại</Link>
        <h1 className="mt-3 text-2xl font-bold">Loại vé: {event.title}</h1>
        <p className="text-sm text-slate-500">Tổng vé bán ra không vượt quá {event.seats} chỗ của sự kiện.</p>

        {types.map((t) => (
          <form key={t.id} action={save} className="mt-3 flex justify-between rounded-xl border bg-white p-4">
            <input type="hidden" name="event_id" value={event.id} />
            <span>{t.name}: {formatPrice(t.price)}, {t.quantity} vé</span>
            <button name="remove" value={t.id} className="text-sm text-red-600">Xóa</button>
          </form>
        ))}

        <form action={save} className="mt-6 grid gap-3 sm:grid-cols-4">
          <input type="hidden" name="event_id" value={event.id} />
          <input name="name" required placeholder="Tên (VIP)" className={input} />
          <input name="price" type="number" min={0} required placeholder="Giá" className={input} />
          <input name="quantity" type="number" min={1} required placeholder="Số lượng" className={input} />
          <button className="rounded-lg bg-indigo-600 py-2 text-sm font-medium text-white">Thêm</button>
        </form>
      </div>
    </main>
  );
}