"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export function Dropdown({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const path = usePathname();

  // Đóng menu khi chuyển trang
  useEffect(() => {
    if (ref.current) ref.current.open = false;
  }, [path]);

  // Đóng menu khi bấm ra ngoài hoặc nhấn Esc
  useEffect(() => {
    const close = (e: Event) => {
      const el = ref.current;
      if (!el) return;
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !el.contains(e.target as Node)) {
        el.open = false;
      }
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  return <details ref={ref} className="group relative">{children}</details>;
}