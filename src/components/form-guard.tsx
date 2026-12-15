"use client";
import { useEffect, useRef, useState } from "react";

export function FormGuard() {
  const ref = useRef<HTMLParagraphElement>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const form = ref.current?.closest("form");
    if (!form) return;
    const get = (n: string) => form.querySelector<HTMLInputElement>(`[name="${n}"]`);
    const check = () => {
      const start = get("start_time")?.value ?? "";
      const end = get("end_time");
      end?.setCustomValidity(end.value && end.value <= start ? "Giờ kết thúc phải sau giờ bắt đầu" : "");
      const qty = [...form.querySelectorAll<HTMLInputElement>('[name="t_qty"]')];
      const total = qty.reduce((s, i) => s + Number(i.value), 0);
      const price = get("price")?.closest("label");
      if (price) price.style.display = qty.length ? "none" : "";
      const notes = [`Mô tả: ${get("description")?.value.length ?? 0} ký tự.`];
      if (total > Number(get("seats")?.value)) notes.push(`Tổng vé (${total}) đang lớn hơn tổng số chỗ.`);
      setMessage(notes.join(" "));
    };
    check();
    form.addEventListener("input", check);
    const watcher = new MutationObserver(check);
    watcher.observe(form, { childList: true, subtree: true });
    return () => {
      form.removeEventListener("input", check);
      watcher.disconnect();
    };
  }, []);

  return <p ref={ref} className="text-sm text-amber-700">{message}</p>;
}