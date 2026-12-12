"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { changePasswordAction, updateProfileAction } from "@/app/actions";
import type { FormState } from "@/lib/types";

const input =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-100 disabled:text-slate-500";
const label = "mb-1.5 block text-sm font-medium text-slate-700";
const initial: FormState = { error: null };

function Notice({ state }: { state: FormState }) {
  if (state.error) {
    return (
      <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        {state.error}
      </div>
    );
  }
  if (state.message) {
    return (
      <div className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-3.5 text-sm text-green-700">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
        {state.message}
      </div>
    );
  }
  return null;
}

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState(updateProfileAction, initial);

  return (
    <form action={action} className="space-y-4">
      <div>
        <label className={label}>Họ và tên</label>
        <input name="name" required defaultValue={state.values?.name ?? name} className={input} />
      </div>
      <div>
        <label className={label}>Email</label>
        <input value={email} disabled readOnly className={input} />
      </div>
      <Notice state={state} />
      <button
        disabled={pending}
        className="flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-600 disabled:opacity-70"
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        Lưu thay đổi
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePasswordAction, initial);

  return (
    <form action={action} className="space-y-4">
      <div>
        <label className={label}>Mật khẩu hiện tại</label>
        <input name="current" type="password" autoComplete="current-password" required className={input} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label}>Mật khẩu mới</label>
          <input name="next" type="password" autoComplete="new-password" minLength={8} required className={input} />
        </div>
        <div>
          <label className={label}>Nhập lại mật khẩu mới</label>
          <input name="confirm" type="password" autoComplete="new-password" required className={input} />
        </div>
      </div>
      <Notice state={state} />
      <button
        disabled={pending}
        className="flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-600 disabled:opacity-70"
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        Đổi mật khẩu
      </button>
    </form>
  );
}