"use server";

import { redirect } from "next/navigation";
import { createHash, randomBytes } from "crypto";
import { hashPassword } from "@/lib/auth";
import { sql } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { siteUrl } from "@/lib/site";
import type { FormState } from "@/lib/types";

const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");

export async function requestResetAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const rows = await sql`SELECT id FROM users WHERE email = ${email}`;

  if (rows.length) {
    const userId = rows[0].id as number;
    // Mỗi tài khoản chỉ gửi tối đa 1 email trong 2 phút
    const recent = await sql`
      SELECT 1 FROM password_resets
      WHERE user_id = ${userId} AND created_at > now() - interval '2 minutes'`;
    if (!recent.length) {
      const token = randomBytes(32).toString("base64url");
      await sql`DELETE FROM password_resets WHERE user_id = ${userId}`;
      await sql`
        INSERT INTO password_resets (token_hash, user_id, expires_at)
        VALUES (${hashToken(token)}, ${userId}, now() + interval '30 minutes')`;
      await sendEmail(
        email,
        "Đặt lại mật khẩu EventHub",
        `<p>Bấm vào link sau để đặt lại mật khẩu (hết hạn sau 30 phút):</p>
         <p><a href="${siteUrl()}/reset-password?token=${token}">Đặt lại mật khẩu</a></p>
         <p>Nếu bạn không yêu cầu, hãy bỏ qua email này.</p>`,
      );
    }
  }

  // Luôn trả lời giống nhau, để người lạ không dò được email nào đã đăng ký
  return { error: null, message: "Nếu email đã đăng ký, bạn sẽ nhận được link đặt lại mật khẩu." };
}

export async function resetPasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const token = String(formData.get("token") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (password.length < 8) return { error: "Mật khẩu cần ít nhất 8 ký tự." };
  if (password !== confirm) return { error: "Mật khẩu nhập lại không khớp." };

  // Link chỉ dùng được một lần
  const rows = await sql`
    DELETE FROM password_resets
    WHERE token_hash = ${hashToken(token)} AND expires_at > now()
    RETURNING user_id`;
  if (!rows.length) return { error: "Link không hợp lệ hoặc đã hết hạn." };

  const userId = rows[0].user_id as number;
  await sql`UPDATE users SET password_hash = ${await hashPassword(password)} WHERE id = ${userId}`;
  await sql`DELETE FROM sessions WHERE user_id = ${userId}`;
  await sql`DELETE FROM login_attempts WHERE email = (SELECT email FROM users WHERE id = ${userId})`;
  redirect("/login");
}