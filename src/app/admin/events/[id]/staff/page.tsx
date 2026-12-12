import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";
import { getEvent, sql } from "@/lib/db";
import { logActivity } from "@/lib/log";

export const dynamic = "force-dynamic";

async function check(id: number) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  const event = Number.isInteger(id) ? await getEvent(id) : null;
  if (!event || user.role === "attendee") notFound();
  if (user.role !== "admin" && event.organizer_id !== user.id) notFound();
  return { user, event };
}

async function add(formData: FormData) {
  "use server";
  const eventId = Number(formData.get("event_id"));
  const { user, event } = await check(eventId);
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const [u] = await sql`SELECT id FROM users WHERE email = ${email}`;
  if (!u) redirect(`/admin/events/${eventId}/staff?error=1`);
  await sql`INSERT INTO event_staff (event_id, user_id) VALUES (${eventId}, ${u.id}) ON CONFLICT DO NOTHING`;
  await logActivity(user, `Thêm nhân viên check-in (${email})`, event.title);
  revalidatePath(`/admin/events/${eventId}/staff`);
  redirect(`/admin/events/${eventId}/staff`);
}

async function remove(formData: FormData) {
  "use server";
  const eventId = Number(formData.get("event_id"));
  const { user, event } = await check(eventId);
  await sql`DELETE FROM event_staff WHERE event_id = ${eventId} AND user_id = ${Number(formData.get("user_id"))}`;
  await logActivity(user, "Gỡ nhân viên check-in", event.title);
  revalidatePath(`/admin/events/${eventId}/staff`);
}

export default async function StaffPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { event } = await check(Number((await params).id));
  const { error } = await searchParams;
  const staff = await sql`
    SELECT u.id, u.name, u.email FROM event_staff s JOIN users u ON u.id = s.user_id
    WHERE s.event_id = ${event.id} ORDER BY s.created_at`;

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-2xl px-4 py-10">
        <Link href={`/admin/events/${event.id}`} className="text-sm text-indigo-600">Quay lại</Link>
        <h1 className="mt-3 text-2xl font-bold">Nhân viên check-in</h1>
        <p className="text-sm text-slate-500">
          {event.title}. Nhân viên chỉ quét được QR của sự kiện này, không xem được danh sách đăng ký.
        </p>

        <form action={add} className="mt-6 flex gap-2">
          <input type="hidden" name="event_id" value={event.id} />
          <input
            name="email"
            type="email"
            required
            placeholder="Email tài khoản của nhân viên"
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
          />
          <button className="rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-700">Thêm</button>
        </form>
        {error && (
          <p className="mt-2 text-sm text-red-600">Không có tài khoản nào dùng email này. Hãy nhờ họ đăng ký trước.</p>
        )}

        <ul className="mt-6 space-y-2">
          {staff.map((s) => (
            <li key={s.id as number} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4">
              <span>
                <span className="font-medium">{s.name as string}</span>
                <span className="block text-sm text-slate-500">{s.email as string}</span>
              </span>
              <form action={remove}>
                <input type="hidden" name="event_id" value={event.id} />
                <input type="hidden" name="user_id" value={s.id as number} />
                <button className="text-sm text-red-600 hover:underline">Gỡ</button>
              </form>
            </li>
          ))}
          {staff.length === 0 && <li className="text-sm text-slate-500">Chưa có nhân viên nào.</li>}
        </ul>
      </div>
    </main>
  );
}