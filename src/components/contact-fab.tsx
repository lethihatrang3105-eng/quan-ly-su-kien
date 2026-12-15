"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp, HelpCircle, Mail, MessageCircle, Phone, X } from "lucide-react";
import { CONTACT } from "@/lib/contact";

const items = [
  { href: `tel:${CONTACT.phone.replace(/\s/g, "")}`, label: "Gọi điện", detail: CONTACT.phone, icon: Phone, external: false, show: true },
  { href: `https://zalo.me/${CONTACT.phone.replace(/\s/g, "")}`, label: "Nhắn Zalo", detail: "Phản hồi trong giờ hành chính", icon: MessageCircle, external: true, show: CONTACT.zalo },
  { href: `mailto:${CONTACT.email}`, label: "Gửi email", detail: CONTACT.email, icon: Mail, external: false, show: true },
  { href: "/ho-tro", label: "Câu hỏi thường gặp", detail: "Xem trang Hỗ trợ", icon: HelpCircle, external: false, show: true },
].filter((i) => i.show);

export function ContactFab() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const hidden = ["/admin", "/login", "/register", "/forgot-password", "/reset-password"].some(
    (p) => path === p || path.startsWith(`${p}/`),
  );
  if (hidden) return null;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {open && (
        <div className="w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
          <p className="px-3 pb-1 pt-2 text-sm font-semibold text-slate-900">Cần hỗ trợ?</p>
          {items.map((i) => {
            const Icon = i.icon;
            const content = (
              <>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-slate-900">{i.label}</span>
                  <span className="block truncate text-xs text-slate-500">{i.detail}</span>
                </span>
              </>
            );
            const cls = "flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-slate-50";
            return i.href.startsWith("/") ? (
              <Link key={i.label} href={i.href} className={cls}>{content}</Link>
            ) : (
              <a key={i.label} href={i.href} className={cls} {...(i.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {content}
              </a>
            );
          })}
        </div>
      )}

      {scrolled && !open && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Lên đầu trang"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-md hover:bg-slate-50"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Đóng liên hệ" : "Mở liên hệ"}
        aria-expanded={open}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-fuchsia-600 text-white shadow-lg shadow-indigo-500/30 hover:scale-105"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </div>
  );
}