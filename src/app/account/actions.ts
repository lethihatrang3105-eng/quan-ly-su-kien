"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createHash } from "crypto";
import { getCurrentUser, SESSION_COOKIE } from "@/lib/auth";
import { sql } from "@/lib/db";
import type { FormState } from "@/lib/types";

export async function logoutOthersAction() {
  const user = await getCurrentUser();
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!user || !token) redirect("/login?next=/account");

  const current = createHash("sha256").update(token).digest("hex");
  await sql`DELETE FROM sessions WHERE user_id = ${user.id} AND token_hash <> ${current}`;
  revalidatePath("/account");
}

export async function saveProfileAction(_prev: FormState, f: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");
  const text = (k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);

  if (f.get("part") === "images") {
    // Chỉ nhận ảnh do chính tài khoản này đã tải lên
    const pick = async (k: string) => {
      const v = text(k, 100);
      const m = /^\/api\/images\/(\d+)$/.exec(v);
      if (!m) return null;
      const own = await sql`SELECT 1 FROM images WHERE id = ${Number(m[1])} AND owner_id = ${user.id}`;
      return own.length ? v : null;
    };
    const avatar = await pick("avatar_url");
    const cover = await pick("cover_url");
    await sql`UPDATE users SET avatar_url = ${avatar}, cover_url = ${cover} WHERE id = ${user.id}`;
    revalidatePath("/account");
    return { error: null, message: "Đã lưu ảnh." };
  }

  const name = text("name", 80);
  const phone = text("phone", 20);
  if (name.length < 2) return { error: "Họ tên cần ít nhất 2 ký tự." };
  if (!/^[0-9+\s.()-]*$/.test(phone)) return { error: "Số điện thoại chỉ gồm số và các ký tự + - ( )." };

  await sql`UPDATE users SET name = ${name}, phone = ${phone},
    organization = ${text("organization", 100)}, bio = ${text("bio", 300)} WHERE id = ${user.id}`;
  revalidatePath("/account");
  return { error: null, message: "Đã lưu thông tin." };
}