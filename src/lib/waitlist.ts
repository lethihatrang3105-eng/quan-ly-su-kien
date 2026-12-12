import { sql } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { siteUrl } from "@/lib/site";

// Báo cho người đầu danh sách chờ khi sự kiện còn chỗ trống
export async function notifyWaitlist(eventId: number) {
  // Người đã được báo quá 24 giờ mà không đăng ký thì nhường chỗ cho người sau
  await sql`DELETE FROM waitlist WHERE event_id = ${eventId} AND notified_at < now() - interval '24 hours'`;

  const [ev] = await sql`
    SELECT title, seats, status, start_time,
      (SELECT COUNT(*)::int FROM registrations WHERE event_id = ${eventId}) AS n
    FROM events WHERE id = ${eventId}`;
  if (!ev || ev.status !== "published" || new Date(ev.start_time as Date).getTime() < Date.now()) return;

  const free = (ev.seats as number) - (ev.n as number);
  if (free <= 0) return;

  const [pending] = await sql`
    SELECT COUNT(*)::int AS c FROM waitlist WHERE event_id = ${eventId} AND notified_at IS NOT NULL`;
  const slots = free - (pending.c as number);
  if (slots <= 0) return;

  const rows = await sql`
    UPDATE waitlist w SET notified_at = now()
    FROM users u
    WHERE u.id = w.user_id AND w.event_id = ${eventId}
      AND w.user_id IN (
        SELECT user_id FROM waitlist
        WHERE event_id = ${eventId} AND notified_at IS NULL
        ORDER BY created_at LIMIT ${slots})
    RETURNING u.email, u.name`;

  for (const r of rows) {
    await sendEmail(
      r.email as string,
      `Có chỗ trống: ${ev.title}`,
      `<p>Chào ${String(r.name).replace(/</g, "&lt;")},</p>
       <p>Sự kiện <b>${String(ev.title).replace(/</g, "&lt;")}</b> vừa có chỗ trống.
       Bạn có 24 giờ để đăng ký trước khi chỗ được chuyển cho người tiếp theo.</p>
       <p><a href="${siteUrl()}/events/${eventId}">Đăng ký ngay</a></p>`,
    );
  }
}