import Link from "next/link";
import {
  Activity,
  BarChart3,
  CalendarCheck,
  ChevronDown,
  ClipboardList,
  Heart,
  LayoutDashboard,
  LogOut,
  Plus,
  ScanLine,
  ShieldCheck,
  Ticket,
  UserRound,
  Users,
} from "lucide-react";
import { Avatar } from "@/components/avatar";
import { Dropdown } from "@/components/dropdown";
import { HeaderBell } from "@/components/header-bell";
import { HeaderSearch } from "@/components/header-search";
import { MobileMenu } from "@/components/mobile-menu";
import { NavLinks } from "@/components/nav-links";
import { getCurrentUser, roleLabel } from "@/lib/auth";
import { sql } from "@/lib/db";
import { logoutAction } from "@/app/actions";

const links = [
  { href: "/#su-kien", label: "Sự kiện" },
  { href: "/lich", label: "Lịch" },
  { href: "/tin-tuc", label: "Tin tức" },
  { href: "/ho-tro", label: "Hỗ trợ" },
];

const item = "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100";

export async function SiteHeader() {
  const user = await getCurrentUser();
  const manager = !!user && user.role !== "attendee";
  const admin = user?.role === "admin";

  const [counts] = user
    ? await sql`
        SELECT
          (SELECT COUNT(*)::int FROM registrations r JOIN events e ON e.id = r.event_id
            WHERE r.user_id = ${user.id} AND e.start_time >= now() AND e.status = 'published') AS tickets,
          (SELECT COUNT(*)::int FROM event_staff WHERE user_id = ${user.id}) AS staff`
    : [{ tickets: 0, staff: 0 }];
  const count = counts.tickets as number;
  const isStaff = (counts.staff as number) > 0;

  const navLinks = manager ? [...links, { href: "/admin", label: "Quản lý" }] : links;

  const groups = [
    {
      title: "",
      show: true,
      items: [
        { href: "/my-tickets", label: "Vé của tôi", icon: Ticket, show: true },
        { href: "/yeu-thich", label: "Sự kiện đã lưu", icon: Heart, show: true },
        { href: "/staff", label: "Check-in (nhân viên)", icon: ScanLine, show: isStaff },
        { href: "/account", label: "Tài khoản", icon: UserRound, show: true },
      ],
    },
    {
      title: "Tổ chức",
      show: manager,
      items: [{ href: "/admin", label: "Quản lý sự kiện", icon: LayoutDashboard, show: true }],
    },
    {
      title: "Quản trị",
      show: admin,
      items: [
        { href: "/admin/overview", label: "Tổng quan hệ thống", icon: BarChart3, show: true },
        { href: "/admin/review", label: "Duyệt sự kiện", icon: ShieldCheck, show: true },
        { href: "/admin/requests", label: "Đơn làm ban tổ chức", icon: ClipboardList, show: true },
        { href: "/admin/users", label: "Quản lý người dùng", icon: Users, show: true },
        { href: "/admin/logs", label: "Nhật ký hoạt động", icon: Activity, show: true },
      ],
    },
  ].filter((g) => g.show);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-fuchsia-600 text-white">
            <CalendarCheck className="h-5 w-5" />
          </span>
          <span className="hidden text-lg font-bold text-slate-900 sm:block">
            Event<span className="text-indigo-600">Hub</span>
          </span>
        </Link>

        <NavLinks links={navLinks} />

        <div className="flex items-center gap-2">
          {manager && (
            <Link href="/admin/events/new" className="hidden items-center gap-1.5 rounded-full bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 lg:flex">
              <Plus className="h-4 w-4" />
              Tạo sự kiện
            </Link>
          )}

          <HeaderSearch />

          {user ? (
            <>
              <HeaderBell userId={user.id} />

              <Link href="/my-tickets" aria-label={`Vé của tôi: ${count} vé sắp tới`} className="relative hidden h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 sm:flex">
                <Ticket className="h-5 w-5" />
                {count > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-fuchsia-600 px-1 text-[11px] font-bold text-white">
                    {count}
                  </span>
                )}
              </Link>

              <Dropdown>
                <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-slate-200 p-1 hover:bg-slate-50 [&::-webkit-details-marker]:hidden">
                  <Avatar name={user.name} src={user.avatar_url} />
                  <ChevronDown className="h-4 w-4 text-slate-400 group-open:rotate-180" />
                </summary>
                <div className="absolute right-0 mt-2 max-h-[80vh] w-64 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="truncate font-semibold">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                    <p className="mt-1 text-xs font-medium text-indigo-600">{roleLabel(user.role)}</p>
                  </div>

                  {groups.map((g, i) => (
                    <div key={g.title || "me"} className={i > 0 ? "border-t border-slate-100 pt-1" : "py-1"}>
                      {g.title && (
                        <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          {g.title}
                        </p>
                      )}
                      {g.items.filter((m) => m.show).map((m) => (
                        <Link key={m.href} href={m.href} className={item}>
                          <m.icon className="h-4 w-4 text-slate-400" />
                          {m.label}
                        </Link>
                      ))}
                    </div>
                  ))}

                  <form action={logoutAction} className="mt-1 border-t border-slate-100 pt-2">
                    <button className={`${item} w-full text-red-600`}>
                      <LogOut className="h-4 w-4" />
                      Đăng xuất
                    </button>
                  </form>
                </div>
              </Dropdown>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-lg px-4 py-2 text-sm font-medium hover:bg-slate-100">
                Đăng nhập
              </Link>
              <Link href="/register" className="hidden rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white sm:block">
                Đăng ký
              </Link>
            </>
          )}
          <MobileMenu links={user ? navLinks : [...navLinks, { href: "/register", label: "Đăng ký tài khoản" }]} />
        </div>
      </div>
    </header>
  );
}