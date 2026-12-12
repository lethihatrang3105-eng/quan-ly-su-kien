"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestResetAction, resetPasswordAction } from "@/app/password-actions";
import type { FormState } from "@/lib/types";

const input =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500";
const button =
  "h-12 w-full rounded-xl bg-indigo-600 font-semibold text-white hover:bg-indigo-700 disabled:opacity-70";
const initial: FormState = { error: null };

export function ForgotForm() {
  const [state, action, pending] = useActionState(requestResetAction, initial);
  return (
    <form action={action} className="space-y-4">
      <input name="email" type="email" required placeholder="Email của bạn" className={input} />
      {state.message && <p className="text-sm text-green-700">{state.message}</p>}
      <button disabled={pending} className={button}>{pending ? "Đang gửi..." : "Gửi link"}</button>
      <Link href="/login" className="block text-center text-sm text-indigo-600">Quay lại đăng nhập</Link>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPasswordAction, initial);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <input name="password" type="password" required minLength={8} placeholder="Mật khẩu mới" className={input} />
      <input name="confirm" type="password" required placeholder="Nhập lại mật khẩu mới" className={input} />
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button disabled={pending} className={button}>Đổi mật khẩu</button>
    </form>
  );
}