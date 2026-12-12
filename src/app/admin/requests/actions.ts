"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { logActivity } from "@/lib/log";

async function requireAdmin() {
  const u = await getCurrentUser();
  if (u?.role !== "admin") redirect("/");
  return u;
}

export async function approveRequestAction(f: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = Number(f.get("id"));
  if (!Number.isInteger(id)) return;

  const rows = await sql`
    UPDATE organizer_requests SET status = 'approved', decided_at = now()
    WHERE id = ${id} AND status = 'pending' RETURNING user_id, org_name`;
  if (!rows.length) return;

  const [u] = await sql`
    UPDATE users SET role = 'organizer' WHERE id = ${rows[0].user_id} AND role = 'attendee' RETURNING email`;
  await logActivity(admin, "Duyệt đơn làm ban tổ chức", rows[0].org_name as string);
  if (u) {
    await sendEmail(u.email as string, "Đơn làm ban tổ chức đã được duyệt",
      "<p>Đơn của bạn đã được duyệt. Bạn có thể vào mục Quản lý sự kiện để tạo sự kiện.</p>");
  }
  revalidatePath("/admin/requests");
}

export async function rejectRequestAction(f: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = Number(f.get("id"));
  if (!Number.isInteger(id)) return;
  const note = String(f.get("note") ?? "").trim().slice(0, 300);

  const rows = await sql`
    UPDATE organizer_requests SET status = 'rejected', note = ${note || null}, decided_at = now()
    WHERE id = ${id} AND status = 'pending' RETURNING org_name`;
  if (rows.length) await logActivity(admin, "Từ chối đơn làm ban tổ chức", rows[0].org_name as string);
  revalidatePath("/admin/requests");
}