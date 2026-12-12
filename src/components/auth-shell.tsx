import Link from "next/link";
import { CalendarCheck, CheckCircle2 } from "lucide-react";

const points = [
  "Đăng ký sự kiện chỉ với một cú nhấp",
  "Vé QR lưu sẵn trong tài khoản, mở lại bất cứ lúc nào",
  "Công cụ tạo và quản lý sự kiện cho ban tổ chức",
];

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -left-20 -top-20 h-96 w-96 rounded-full bg-indigo-600/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-fuchsia-600/30 blur-3xl" />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <Link href="/" className="relative flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500">
            <CalendarCheck className="h-5 w-5" />
          </span>
          <span className="text-xl font-bold">
            Event<span className="text-indigo-300">Hub</span>
          </span>
        </Link>

        <div className="relative">
          <h2 className="text-4xl font-bold leading-tight">
            Mọi sự kiện, <br />
            <span className="bg-gradient-to-r from-indigo-300 to-fuchsia-300 bg-clip-text text-transparent">
              trong một tài khoản.
            </span>
          </h2>
          <ul className="mt-8 space-y-4">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-3 text-slate-300">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                {p}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-slate-500">© {new Date().getFullYear()} EventHub</p>
      </div>

      <div className="flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md">
          <Link href="/" className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-fuchsia-600 text-white">
              <CalendarCheck className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold text-slate-900">
              Event<span className="text-indigo-600">Hub</span>
            </span>
          </Link>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
          <p className="mt-2 text-slate-500">{subtitle}</p>

          <div className="mt-8">{children}</div>
        </div>
      </div>
    </main>
  );
}