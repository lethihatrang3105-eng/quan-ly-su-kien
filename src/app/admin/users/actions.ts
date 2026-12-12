"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function setRoleAction(formData: FormData) {
  const me = await getCurrentUser();
  if (!me || me.role !== "admin") redirect("/");

  const id = Number(formData.get("id"));
  const role = String(formData.get("role") ?? "");
  // Không cho admin tự đổi vai trò của mình (tránh tự mất quyền)
  if (!id || id === me.id || !["attendee", "organizer", "admin"].includes(role)) return;

  await sql`UPDATE users SET role = ${role} WHERE id = ${id}`;
  revalidatePath("/admin/users");
}