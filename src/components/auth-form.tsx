"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { loginAction, signupAction } from "@/app/actions";
import type { FormState } from "@/lib/types";

const input =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";
const label = "mb-1.5 block text-sm font-medium text-slate-700";
const initial: FormState = { error: null };

export function AuthForm({ mode, next }: { mode: "login" | "register"; next: string }) {
  const [state, formAction, pending] = useActionState(
    mode === "login" ? loginAction : signupAction,
    initial,
  );
  const [show, setShow] = useState(false);
  const isLogin = mode === "login";
  const nextQuery = next !== "/" ? `?next=${encodeURIComponent(next)}` : "";

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="next" value={next} />

      {!isLogin && (
        <div>
          <label className={label}>Họ và tên</label>
          <input
            name="name"
            autoComplete="name"
            required
            defaultValue={state.values?.name ?? ""}
            placeholder="Nguyễn Văn A"
            className={input}
          />
        </div>
      )}

      <div>
        <label className={label}>Email</label>
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.values?.email ?? ""}
          placeholder="ban@example.com"
          className={input}
        />
      </div>

      <div>
        <label className={label}>Mật khẩu</label>
        <div className="relative">
          <input
            name="password"
            type={show ? "text" : "password"}
            autoComplete={isLogin ? "current-password" : "new-password"}
            required
            minLength={isLogin ? undefined : 8}
            placeholder={isLogin ? "Nhập mật khẩu" : "Ít nhất 8 ký tự"}
            className={`${input} pr-12`}
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {!isLogin && (
        <div>
          <label className={label}>Nhập lại mật khẩu</label>
          <input
            name="confirm"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            required
            placeholder="Nhập lại mật khẩu"
            className={input}
          />
        </div>
      )}

      {isLogin && (
        <p className="text-right text-sm">
          <Link href="/forgot-password" className="text-indigo-600 hover:underline">
            Quên mật khẩu?
          </Link>
        </p>
      )}

      {state.error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {state.error}
        </div>
      )}

      <button
        disabled={pending}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-700 disabled:opacity-70"
      >
        {pending && <Loader2 className="h-5 w-5 animate-spin" />}
        {isLogin ? "Đăng nhập" : "Tạo tài khoản"}
      </button>

      <p className="text-center text-sm text-slate-500">
        {isLogin ? "Chưa có tài khoản? " : "Đã có tài khoản? "}
        <Link
          href={`${isLogin ? "/register" : "/login"}${nextQuery}`}
          className="font-semibold text-indigo-600 hover:underline"
        >
          {isLogin ? "Đăng ký ngay" : "Đăng nhập"}
        </Link>
      </p>
    </form>
  );
}