"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";

async function requireAdmin() {
  const user = await getCurrentUser();
  if (user?.role !== "admin") redirect("/tin-tuc");
}

export async function createPostAction(formData: FormData) {
  await requireAdmin();
  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const image = String(formData.get("image_url") ?? "").trim();
  if (!title || !content) return;

  await sql`INSERT INTO posts (title, content, image_url)
    VALUES (${title}, ${content}, ${image || null})`;
  revalidatePath("/tin-tuc");
  redirect("/tin-tuc");
}

export async function deletePostAction(formData: FormData) {
  await requireAdmin();
  await sql`DELETE FROM posts WHERE id = ${Number(formData.get("id"))}`;
  revalidatePath("/tin-tuc");
  redirect("/tin-tuc");
}