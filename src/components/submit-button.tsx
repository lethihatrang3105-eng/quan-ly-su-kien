"use client";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";

export function SubmitButton({ label, pendingLabel = "Đang lưu, vui lòng chờ..." }: { label: string; pendingLabel?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
    >
      {pending && <Loader2 className="h-5 w-5 animate-spin" />}
      {pending ? pendingLabel : label}
    </button>
  );
}