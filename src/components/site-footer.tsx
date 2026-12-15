import Link from "next/link";
import { CalendarCheck, Clock, Mail, Phone } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { CONTACT } from "@/lib/contact";

type LinkItem = [string, string];

export async function SiteFooter() {
  const user = await getCurrentUser();

  const support = [
    ["/ho-tro", "Câu hỏi thường gặp"],
    ["/tin-tuc", "Thông báo mới"],
    !user && ["/register", "Tạo tài khoản"],
    (!user || user.role === "attendee") && ["/to-chuc", "Dành cho đơn vị tổ chức"],
  ].filter(Boolean) as LinkItem[];

  const columns: { title: string; links: LinkItem[] }[] = [
    {
      title: "Khám phá",
      links: [
        ["/#su-kien", "Sự kiện sắp diễn ra"],
        ["/lich", "Lịch sự kiện"],
        ["/tin-tuc", "Tin tức"],
        ["/#cach-hoat-dong", "Cách hoạt động"],
      ],
    },
    { title: "Hỗ trợ", links: support },
  ];

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-fuchsia-600 text-white">
              <CalendarCheck className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold text-slate-900">
              Event<span className="text-indigo-600">Hub</span>
            </span>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-slate-500">
            Nền tảng quản lý sự kiện: tạo sự kiện, đăng ký nhận vé QR và check-in nhanh chóng.
          </p>
        </div>

        {columns.map((c) => (
          <div key={c.title}>
            <p className="mb-3 text-sm font-semibold text-slate-900">{c.title}</p>
            <ul className="space-y-2 text-sm text-slate-500">
              {c.links.map(([href, label]) => (
                <li key={label}>
                  <Link href={href} className="hover:text-indigo-600">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <p className="mb-3 text-sm font-semibold text-slate-900">Liên hệ</p>
          <ul className="space-y-3 text-sm text-slate-500">
            <li>
              <a href={`tel:${CONTACT.phone.replace(/\s/g, "")}`} className="flex items-center gap-2 hover:text-indigo-600">
                <Phone className="h-4 w-4 shrink-0 text-indigo-500" />
                {CONTACT.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-2 break-all hover:text-indigo-600">
                <Mail className="h-4 w-4 shrink-0 text-indigo-500" />
                {CONTACT.email}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-indigo-500" />
              {CONTACT.hours}
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-100 px-4 py-5 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} EventHub. Mỗi sự kiện, một kỷ niệm đáng nhớ.
      </div>
    </footer>
  );
}