"use client";

import { useState, useTransition } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { saveProfileAction } from "@/app/account/actions";
import { ImagePicker } from "@/components/image-picker";
import type { FormState } from "@/lib/types";

const input =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";
const label = "mb-1.5 block text-sm font-medium text-slate-700";

function useSave() {
  const [state, setState] = useState<FormState>({ error: null });
  const [pending, start] = useTransition();
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    start(async () => setState(await saveProfileAction(state, data)));
  };
  return { state, pending, submit };
}

function Footer({ state, pending, text }: { state: FormState; pending: boolean; text: string }) {
  return (
    <>
      {state.error && (
        <p className="flex items-center gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {state.error}
        </p>
      )}
      {state.message && (
        <p className="flex items-center gap-2 rounded-xl bg-green-50 p-3 text-sm text-green-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {state.message}
        </p>
      )}
      <button
        disabled={pending}
        className="flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-600 disabled:opacity-70"
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        {text}
      </button>
    </>
  );
}

export function ImagesForm({ avatar, cover }: { avatar: string; cover: string }) {
  const { state, pending, submit } = useSave();
  return (
    <form onSubmit={submit} className="space-y-6">
      <input type="hidden" name="part" value="images" />
      <ImagePicker name="avatar_url" label="Ảnh đại diện" initial={avatar} square />
      <ImagePicker name="cover_url" label="Ảnh bìa" initial={cover} square={false} />
      <Footer state={state} pending={pending} text="Lưu ảnh" />
    </form>
  );
}

export function InfoForm(p: { name: string; email: string; phone: string; organization: string; bio: string }) {
  const { state, pending, submit } = useSave();
  return (
    <form onSubmit={submit} className="space-y-4">
      <input type="hidden" name="part" value="info" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label}>Họ và tên</label>
          <input name="name" required defaultValue={p.name} className={input} />
        </div>
        <div>
          <label className={label}>Email</label>
          <input value={p.email} disabled readOnly className={`${input} bg-slate-100 text-slate-500`} />
        </div>
        <div>
          <label className={label}>Số điện thoại</label>
          <input name="phone" type="tel" defaultValue={p.phone} placeholder="0900 000 000" className={input} />
        </div>
        <div>
          <label className={label}>Đơn vị, trường, lớp</label>
          <input name="organization" defaultValue={p.organization} className={input} />
        </div>
      </div>
      <div>
        <label className={label}>Giới thiệu bản thân (tối đa 300 ký tự)</label>
        <textarea name="bio" rows={3} maxLength={300} defaultValue={p.bio} className={input} />
      </div>
      <Footer state={state} pending={pending} text="Lưu thay đổi" />
    </form>
  );
}