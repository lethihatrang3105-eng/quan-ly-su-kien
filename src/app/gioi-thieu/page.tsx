import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

const steps = [
  ["Tìm sự kiện", "Xem theo danh mục, theo lịch, hoặc tìm theo tên và địa điểm."],
  ["Nhận vé QR", "Đăng ký cho bạn và bạn bè. Vé nằm sẵn trong tài khoản."],
  ["Vào cửa", "Đưa mã QR cho ban tổ chức quét là xong."],
];

const groups = [
  {
    title: "Bạn đi sự kiện",
    text: "Lưu sự kiện yêu thích, vào danh sách chờ khi hết chỗ và đánh giá sau khi tham dự.",
    href: "/#su-kien",
    action: "Xem sự kiện",
  },
  {
    title: "Bạn tổ chức sự kiện",
    text: "Gửi đơn để được cấp quyền tạo sự kiện, quản lý đăng ký và check-in.",
    href: "/to-chuc",
    action: "Gửi đơn tổ chức",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen">
      <SiteHeader />

      <section className="bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 text-white">
        <div className="mx-auto max-w-5xl px-4 pb-28 pt-16">
          <h1 className="max-w-2xl text-4xl font-bold leading-tight">
            Một nơi để tìm sự kiện và giữ vé của bạn.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-slate-300">
            EventHub giúp người tham dự và đơn vị tổ chức gặp nhau, từ lúc đăng ký đến khi vào cửa.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 pb-16">
        <ol className="-mt-16 grid rounded-3xl bg-white shadow-xl md:grid-cols-3">
          {steps.map(([title, text], i) => (
            <li
              key={title}
              className="border-dashed border-slate-300 p-7 [&:not(:first-child)]:border-t-2 md:[&:not(:first-child)]:border-l-2 md:[&:not(:first-child)]:border-t-0"
            >
              <span className="text-3xl font-bold text-indigo-600">{i + 1}</span>
              <h2 className="mt-2 text-lg font-semibold">{title}</h2>
              <p className="mt-1 text-slate-600">{text}</p>
            </li>
          ))}
        </ol>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {groups.map((g) => (
            <div key={g.title} className="flex flex-col items-start rounded-2xl border border-slate-200 bg-white p-7">
              <h2 className="text-xl font-bold">{g.title}</h2>
              <p className="mb-6 mt-2 text-slate-600">{g.text}</p>
              <Link
                href={g.href}
                className="mt-auto rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-600"
              >
                {g.action}
              </Link>
            </div>
          ))}
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}