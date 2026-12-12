import Link from "next/link";
import { CalendarPlus, CheckCircle2, Clock, FileSpreadsheet, QrCode, Users } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { applyOrganizerAction } from "./actions";

export const dynamic = "force-dynamic";

const input =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";
const label = "mb-1.5 block text-sm font-medium text-slate-700";

const features = [
  [CalendarPlus, "Tạo và quản lý sự kiện", "Loại vé, hạn đăng ký, ảnh bìa, trạng thái trong một nơi."],
  [Users, "Theo dõi người đăng ký", "Danh sách theo thời gian thực, xuất CSV mở bằng Excel."],
  [QrCode, "Check-in bằng QR", "Quét bằng điện thoại, có thể giao nhân viên quét thay."],
  [FileSpreadsheet, "Thống kê", "Đăng ký theo ngày, tỷ lệ tham dự, doanh thu dự kiến."],
] as const;

const steps = ["Gửi đơn bên dưới", "Quản trị viên xem và duyệt", "Tạo sự kiện đầu tiên của bạn"];

export default async function OrganizerPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const user = await getCurrentUser();
  const manager = !!user && user.role !== "attendee";

  const rows = (user && !manager
    ? await sql`SELECT status, note, created_at FROM organizer_requests
        WHERE user_id = ${user.id} ORDER BY created_at DESC LIMIT 1`
    : []) as Record<string, unknown>[];
  const req = rows[0];

  return (
    <main className="min-h-screen">
      <SiteHeader />

      <section className="bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 text-white">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center">
          <h1 className="text-4xl font-bold">Dành cho đơn vị tổ chức</h1>
          <p className="mx-auto mt-3 max-w-xl text-lg text-slate-300">
            Công cụ để đưa sự kiện của bạn lên EventHub, nhận đăng ký và check-in tại cửa.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl space-y-10 px-4 py-12">
        <div className="grid gap-4 sm:grid-cols-2">
          {features.map(([Icon, title, text]) => (
            <div key={title} className="rounded-2xl border border-slate-200 bg-white p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Icon className="h-5 w-5" />
              </span>
              <p className="mt-3 font-semibold text-slate-900">{title}</p>
              <p className="mt-1 text-sm text-slate-600">{text}</p>
            </div>
          ))}
        </div>

        <ol className="grid gap-3 sm:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s} className="flex items-center gap-3 rounded-2xl bg-slate-100 p-4 text-sm font-medium text-slate-700">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white">
                {i + 1}
              </span>
              {s}
            </li>
          ))}
        </ol>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          {manager ? (
            <div className="text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
              <p className="mt-3 text-lg font-semibold">Tài khoản của bạn đã là ban tổ chức</p>
              <Link href="/admin" className="mt-5 inline-block rounded-xl bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-700">
                Vào trang quản lý
              </Link>
            </div>
          ) : !user ? (
            <div className="text-center">
              <p className="text-lg font-semibold">Đăng nhập để gửi đơn</p>
              <p className="mt-1 text-sm text-slate-500">Bạn cần có tài khoản EventHub trước.</p>
              <div className="mt-5 flex justify-center gap-3">
                <Link href="/login?next=/to-chuc" className="rounded-xl bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-700">
                  Đăng nhập
                </Link>
                <Link href="/register?next=/to-chuc" className="rounded-xl border border-slate-300 px-6 py-3 font-medium hover:bg-slate-50">
                  Tạo tài khoản
                </Link>
              </div>
            </div>
          ) : req?.status === "pending" ? (
            <div className="text-center">
              <Clock className="mx-auto h-10 w-10 text-sky-500" />
              <p className="mt-3 text-lg font-semibold">Đơn của bạn đang chờ duyệt</p>
              <p className="mt-1 text-sm text-slate-500">Gửi lúc {formatDate(req.created_at as Date, true)}. Khi được duyệt, menu tài khoản sẽ có mục Quản lý sự kiện.</p>
            </div>
          ) : (
            <form action={applyOrganizerAction} className="space-y-4">
              <h2 className="text-xl font-bold">Gửi đơn làm ban tổ chức</h2>
              {req?.status === "rejected" && (
                <p className="rounded-xl bg-orange-50 p-3 text-sm text-orange-800">
                  Đơn trước chưa được duyệt{req.note ? `: ${req.note as string}` : "."} Bạn có thể bổ sung và gửi lại.
                </p>
              )}
              {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">Vui lòng nhập tên đơn vị và số điện thoại hợp lệ.</p>}
              <div>
                <label className={label}>Tên đơn vị hoặc câu lạc bộ *</label>
                <input name="org_name" required maxLength={100} className={input} />
              </div>
              <div>
                <label className={label}>Số điện thoại liên hệ</label>
                <input name="phone" type="tel" maxLength={20} className={input} />
              </div>
              <div>
                <label className={label}>Bạn dự định tổ chức sự kiện gì?</label>
                <textarea name="purpose" rows={4} maxLength={500} className={input} />
              </div>
              <button className="h-12 w-full rounded-xl bg-indigo-600 font-semibold text-white hover:bg-indigo-700">
                Gửi đơn
              </button>
            </form>
          )}
        </section>
      </div>

      <SiteFooter />
    </main>
  );
}