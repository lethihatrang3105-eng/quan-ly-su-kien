import Link from "next/link";
import { redirect } from "next/navigation";
import { Building2, ChevronDown, Phone } from "lucide-react";
import { PasswordForm } from "@/components/account-forms";
import { Avatar } from "@/components/avatar";
import { ImagesForm, InfoForm } from "@/components/profile-forms";
import { Qr } from "@/components/qr";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser, roleLabel } from "@/lib/auth";
import { sql } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { logoutOthersAction } from "./actions";

export const dynamic = "force-dynamic";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details name="account" className="group rounded-2xl border border-slate-200 bg-white">
      <summary className="flex cursor-pointer list-none items-center justify-between px-6 py-5 text-lg font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="h-5 w-5 text-slate-400 transition group-open:rotate-180" />
      </summary>
      <div className="border-t border-slate-100 px-6 py-6">{children}</div>
    </details>
  );
}

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");

  const [info] = await sql`
    SELECT u.created_at, u.avatar_url, u.cover_url, u.phone, u.organization, u.bio,
      (SELECT COUNT(*)::int FROM registrations WHERE user_id = u.id) AS tickets,
      (SELECT COUNT(*)::int FROM registrations WHERE user_id = u.id AND checked_in_at IS NOT NULL) AS attended,
      (SELECT COUNT(*)::int FROM events WHERE organizer_id = u.id) AS created,
      (SELECT COUNT(*)::int FROM sessions WHERE user_id = u.id AND expires_at > now()) AS devices
    FROM users u WHERE u.id = ${user.id}`;
  const [next] = await sql`
    SELECT r.code, e.id, e.title, e.location, e.start_time
    FROM registrations r JOIN events e ON e.id = r.event_id
    WHERE r.user_id = ${user.id} AND e.start_time >= now() AND e.status = 'published'
    ORDER BY e.start_time LIMIT 1`;

  const stats = [
    ["Vé đã đăng ký", info.tickets],
    ["Đã tham dự", info.attended],
    user.role === "attendee" ? ["Thiết bị đăng nhập", info.devices] : ["Sự kiện đã tạo", info.created],
  ];

  return (
    <main className="min-h-screen">
      <SiteHeader />

      <div className="mx-auto max-w-3xl px-4 py-8">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
          {info.cover_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={info.cover_url as string} alt="" className="h-40 w-full object-cover" />
          ) : (
            <div className="h-40 bg-gradient-to-r from-slate-950 via-indigo-900 to-fuchsia-800" />
          )}
          <div className="px-6 pb-6">
            <Avatar
              name={user.name}
              src={info.avatar_url as string | null}
              className="-mt-12 h-24 w-24 rounded-3xl border-4 border-white text-4xl"
            />
            <h1 className="mt-3 text-2xl font-bold">{user.name}</h1>
            <p className="break-all text-sm text-slate-500">{user.email}</p>
            <p className="mt-1 text-sm text-slate-500">
              {roleLabel(user.role)}, tham gia từ {formatDate(info.created_at as Date)}
            </p>
            {(info.organization || info.phone) && (
              <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
                {info.organization && (
                  <span className="flex items-center gap-1.5">
                    <Building2 className="h-4 w-4 text-slate-400" />
                    {info.organization as string}
                  </span>
                )}
                {info.phone && (
                  <span className="flex items-center gap-1.5">
                    <Phone className="h-4 w-4 text-slate-400" />
                    {info.phone as string}
                  </span>
                )}
              </p>
            )}
            {info.bio && <p className="mt-3 whitespace-pre-line text-sm text-slate-700">{info.bio as string}</p>}
            <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-slate-100 pt-5">
              {stats.map(([l, v]) => (
                <div key={l as string}>
                  <dt className="text-xs text-slate-500">{l as string}</dt>
                  <dd className="text-2xl font-bold">{v as number}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <Section title="Vé sắp tới">
            {next ? (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <Link href={`/events/${next.id}`} className="font-semibold text-indigo-600 hover:underline">
                    {next.title as string}
                  </Link>
                  <p className="text-sm text-slate-600">{formatDate(next.start_time as Date, true)}</p>
                  <p className="text-sm text-slate-600">{next.location as string}</p>
                  <Link href="/my-tickets" className="mt-2 inline-block text-sm font-medium text-indigo-600">
                    Xem tất cả vé
                  </Link>
                </div>
                <Qr value={next.code as string} size={96} />
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                Bạn chưa có vé sắp tới.{" "}
                <Link href="/#su-kien" className="font-medium text-indigo-600">Tìm sự kiện</Link>
              </p>
            )}
          </Section>

          <Section title="Ảnh đại diện và ảnh bìa">
            <ImagesForm avatar={(info.avatar_url as string) ?? ""} cover={(info.cover_url as string) ?? ""} />
          </Section>

          <Section title="Thông tin cá nhân">
            <InfoForm
              name={user.name}
              email={user.email}
              phone={info.phone as string}
              organization={info.organization as string}
              bio={info.bio as string}
            />
          </Section>

          <Section title="Đổi mật khẩu">
            <PasswordForm />
          </Section>

          <Section title="Thiết bị đăng nhập">
            <p className="text-sm text-slate-500">Đang có {info.devices as number} phiên đăng nhập.</p>
            <form action={logoutOthersAction}>
              <button
                disabled={(info.devices as number) < 2}
                className="mt-4 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                Đăng xuất các thiết bị khác
              </button>
            </form>
          </Section>
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}