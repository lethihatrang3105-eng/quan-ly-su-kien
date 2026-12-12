import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function LogsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin/logs");
  if (user.role !== "admin") redirect("/");

  const rows = await sql`
    SELECT user_name, action, target, created_at FROM activity_log ORDER BY created_at DESC LIMIT 200`;

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-5xl px-4 py-10">
        <Link href="/admin/overview" className="text-sm text-indigo-600">Về tổng quan</Link>
        <h1 className="mt-3 text-2xl font-bold">Nhật ký hoạt động</h1>
        <p className="text-sm text-slate-500">200 thao tác gần nhất của ban tổ chức và quản trị viên.</p>

        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                {["Thời gian", "Người thực hiện", "Hành động", "Đối tượng"].map((h) => (
                  <th key={h} className="px-4 py-3 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((r, i) => (
                <tr key={i}>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDate(r.created_at as Date, true)}</td>
                  <td className="px-4 py-3 font-medium">{r.user_name as string}</td>
                  <td className="px-4 py-3">{r.action as string}</td>
                  <td className="px-4 py-3 text-slate-600">{r.target as string}</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-slate-500">Chưa có hoạt động nào.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}