"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";

export function HeaderSearch() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) || t.isContentEditable;
      if (e.key === "Escape") setOpen(false);
      else if (e.key === "/" && !typing) {
        e.preventDefault();
        setOpen(true);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <div ref={box} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Tìm sự kiện"
        aria-expanded={open}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100"
      >
        <Search className="h-5 w-5" />
      </button>
      {open && (
        <form
          action="/#su-kien"
          className="absolute right-0 top-12 flex w-[min(20rem,calc(100vw-2rem))] gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl"
        >
          <input
            ref={input}
            name="q"
            placeholder="Tên sự kiện hoặc địa điểm..."
            className="min-w-0 flex-1 rounded-lg px-3 py-2 text-sm outline-none"
          />
          <button className="rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700">
            Tìm
          </button>
        </form>
      )}
    </div>
  );
}