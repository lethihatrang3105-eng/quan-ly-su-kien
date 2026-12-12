"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function applyOrganizerAction(f: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/to-chuc");
  if (user.role !== "attendee") redirect("/admin");

  const text = (k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);
  const org = text("org_name", 100);
  const phone = text("phone", 20);
  const purpose = text("purpose", 500);
  if (org.length < 2 || !/^[0-9+\s.()-]*$/.test(phone)) redirect("/to-chuc?error=1");

  // Mỗi tài khoản chỉ có 1 đơn đang chờ
  await sql`INSERT INTO organizer_requests (user_id, org_name, phone, purpose)
    VALUES (${user.id}, ${org}, ${phone}, ${purpose}) ON CONFLICT DO NOTHING`;
  revalidatePath("/to-chuc");
  redirect("/to-chuc");
}