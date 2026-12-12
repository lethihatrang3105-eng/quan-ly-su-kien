"use server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";

// Trả về true nếu vừa lưu, false nếu vừa bỏ lưu, null nếu chưa đăng nhập
export async function toggleFavoriteAction(eventId: number): Promise<boolean | null> {
  const user = await getCurrentUser();
  if (!user || !Number.isInteger(eventId)) return null;

  const removed = await sql`DELETE FROM favorites WHERE user_id = ${user.id} AND event_id = ${eventId} RETURNING 1 AS x`;
  if (removed.length) {
    revalidatePath("/yeu-thich");
    return false;
  }
  await sql`INSERT INTO favorites (user_id, event_id)
    SELECT ${user.id}::int, e.id FROM events e
    WHERE e.id = ${eventId} AND e.status IN ('published', 'cancelled')
    ON CONFLICT DO NOTHING`;
  revalidatePath("/yeu-thich");
  return true;
}