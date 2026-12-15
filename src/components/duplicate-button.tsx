import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";

export function DuplicateButton({ eventId }: { eventId: number }) {
  async function duplicate() {
    "use server";
    const user = await getCurrentUser();
    if (!user || user.role === "attendee") redirect("/");
    const [row] = await sql`
      INSERT INTO events (title, category, organizer, organizer_id, location, start_time, end_time,
        register_deadline, contact, description, image_url, status, price, seats,
        format, agenda, rules, refund_policy, payment_guide)
      SELECT title || ' (bản sao)', category, organizer, ${user.id}::int, location, start_time, end_time,
        register_deadline, contact, description, image_url, 'draft', price, seats,
        format, agenda, rules, refund_policy, payment_guide
      FROM events WHERE id = ${eventId} AND (${user.role === "admin"} OR organizer_id = ${user.id})
      RETURNING id`;
    if (!row) redirect("/admin");
    await sql`INSERT INTO ticket_types (event_id, name, price, quantity)
      SELECT ${row.id}::int, name, price, quantity FROM ticket_types WHERE event_id = ${eventId}`;
    await sql`INSERT INTO event_links (event_id, url)
      SELECT ${row.id}::int, url FROM event_links WHERE event_id = ${eventId}`;
    redirect(`/admin/events/${row.id}/edit`);
  }

  return (
    <form action={duplicate}>
      <button className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium">Tạo bản sao</button>
    </form>
  );
}