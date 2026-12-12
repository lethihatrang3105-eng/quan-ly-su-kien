"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";

async function requireAdmin() {
  const u = await getCurrentUser();
  if (u?.role !== "admin") redirect("/");
}

function refresh(id: number) {
  revalidatePath("/");
  revalidatePath("/admin/review");
  revalidatePath(`/events/${id}`);
}

export async function approveEventAction(f: FormData) {
  await requireAdmin();
  const id = Number(f.get("id"));
  if (!Number.isInteger(id)) return;
  await sql`UPDATE events SET status = 'published', review_note = NULL WHERE id = ${id} AND status = 'pending'`;
  refresh(id);
}

export async function rejectEventAction(f: FormData) {
  await requireAdmin();
  const id = Number(f.get("id"));
  if (!Number.isInteger(id)) return;
  const note = String(f.get("note") ?? "").trim().slice(0, 300);
  await sql`UPDATE events SET status = 'rejected', review_note = ${note || null} WHERE id = ${id} AND status = 'pending'`;
  refresh(id);
}