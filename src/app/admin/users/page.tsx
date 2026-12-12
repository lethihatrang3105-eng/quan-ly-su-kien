import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser, roleLabel, type Role } from "@/lib/auth";
import { sql } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { setRoleAction } from "./actions";

export const dynamic = "force-dynamic";

type UserRow = {
  id: number;
  name: string;
  email: string;
  role: Role;
  created_at: Date;
  tickets: number;
};

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const me = await getCurrentUser();
  if (!me) redirect("/login?next=/admin/users");
  if (me.role !== "admin") redirect("/");

  const { q = "" } = await searchParams;
  const like = `%${q}%`;
  const users = (await sql`
    SELECT u.id, u.name, u.email, u.role, u.created_at,
      (SELECT COUNT(*)::int FROM registrations r WHERE r.user_id = u.id) AS tickets
    FROM users u
    WHERE u.name ILIKE ${like} OR u.email ILIKE ${like}
    ORDER BY u.created_at DESC
    LIMIT 200`) as UserRow[];

  return (
    <main className="min-h-screen">
      <SiteHeader />

      <div className="mx-auto max-w-5xl px-4 py-10">
        <h1 className="text-2xl font-bold text-slate-900">Quản lý người dùng</h1>
        <p className="text-sm text-slate-500">Hiển thị {users.length} tài khoản</p>

        <form className="mt-6 flex max-w-md gap-2">
          <input
            name="q"
            defaultValue={q}
            placeholder="Tìm theo tên hoặc email"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
          />
          <button className="rounded-lg bg-slate-900 px-4 text-sm font-medium text-white">Tìm</button>
        </form>

        <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-5 py-3 font-medium">Họ tên</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Ngày tạo</th>
                <th className="px-5 py-3 font-medium">Số vé</th>
                <th className="px-5 py-3 font-medium">Vai trò</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-3 font-medium text-slate-900">{u.name}</td>
                  <td className="px-5 py-3 text-slate-600">{u.email}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-slate-600">{formatDate(u.created_at)}</td>
                  <td className="px-5 py-3 text-slate-600">{u.tickets}</td>
                  <td className="px-5 py-3">
                    {u.id === me.id ? (
                      <span className="text-slate-500">{roleLabel(u.role)} (bạn)</span>
                    ) : (
                      <form action={setRoleAction} className="flex items-center gap-2">
                        <input type="hidden" name="id" value={u.id} />
                        <select
                          key={u.role}
                          name="role"
                          defaultValue={u.role}
                          className="rounded-lg border border-slate-300 bg-white px-2 py-1.5"
                        >
                          <option value="attendee">Người tham dự</option>
                          <option value="organizer">Ban tổ chức</option>
                          <option value="admin">Quản trị viên</option>
                        </select>
                        <button className="font-medium text-indigo-600 hover:underline">Lưu</button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}