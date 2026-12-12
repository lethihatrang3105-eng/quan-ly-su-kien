"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function saveReviewAction(formData: FormData) {
  const eventId = Number(formData.get("event_id"));
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/events/${eventId}`);

  const rating = Number(formData.get("rating"));
  const comment = String(formData.get("comment") ?? "").trim().slice(0, 1000);
  if (!Number.isInteger(eventId) || !Number.isInteger(rating) || rating < 1 || rating > 5) return;

  // Chỉ người đã đăng ký, sau khi sự kiện bắt đầu, mới được đánh giá
  await sql`
    INSERT INTO reviews (event_id, user_id, rating, comment)
    SELECT ${eventId}::int, ${user.id}::int, ${rating}::int, ${comment}::text
    WHERE EXISTS (
      SELECT 1 FROM registrations r JOIN events e ON e.id = r.event_id
      WHERE r.event_id = ${eventId} AND r.user_id = ${user.id}
        AND e.start_time <= now() AND e.status = 'published')
    ON CONFLICT (event_id, user_id)
    DO UPDATE SET rating = EXCLUDED.rating, comment = EXCLUDED.comment`;

  revalidatePath(`/events/${eventId}`);
}