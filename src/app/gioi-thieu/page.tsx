import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

const points = [
  ["Tìm sự kiện", "Hội thảo, đêm nhạc, giải đấu được xếp theo danh mục và lịch."],
  ["Nhận vé QR", "Đăng ký cho bạn và bạn bè, vé lưu sẵn trong tài khoản."],
  ["Vào cửa nhanh", "Đưa mã QR cho ban tổ chức quét là xong."],
];

export default function AboutPage() {
  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-3xl font-bold">Về EventHub</h1>
        <p className="mt-3 text-lg text-slate-600">
          EventHub là website quản lý sự kiện, giúp người tham dự và ban tổ chức gặp nhau ở một nơi.
        </p>

        <div className="mt-8 space-y-3">
          {points.map(([title, text]) => (
            <div key={title} className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="font-semibold">{title}</p>
              <p className="mt-1 text-slate-600">{text}</p>
            </div>
          ))}
        </div>

        <p className="mt-8 text-slate-600">
          Bạn là đơn vị tổ chức?{" "}
          <Link href="/to-chuc" className="font-medium text-indigo-600 hover:underline">
            Xem hướng dẫn đăng ký
          </Link>
        </p>
      </div>
      <SiteFooter />
    </main>
  );
}