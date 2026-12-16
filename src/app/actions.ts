"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { randomBytes } from "crypto";
import { sql } from "@/lib/db";
import {
  createSession,
  destroySession,
  getCurrentUser,
  hashPassword,
  safeNext,
  verifyPassword,
  type CurrentUser,
} from "@/lib/auth";
import { saveEventAction } from "@/app/admin/events/actions";
import { sendEventNotice, sendTicketsEmail } from "@/lib/email";
import { formatDate } from "@/lib/format";
import { logActivity } from "@/lib/log";
import { notifyWaitlist } from "@/lib/waitlist";
import type { FormState } from "@/lib/types";

const EMAIL_RE = /^\S+@\S+\.\S+$/;
// Dùng khi không tìm thấy email, để thời gian xử lý giống nhau
const DUMMY_HASH = `${"0".repeat(32)}:${"0".repeat(128)}`;
const MAX_LOGIN_ATTEMPTS = 5;
const MAX_TICKETS_PER_USER = 5;

function fail(error: string, values?: FormState["values"]): FormState {
  return { error, values };
}

/* =================== TÀI KHOẢN =================== */

export async function signupAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const wantOrganizer = formData.get("role") === "organizer";
  const next = safeNext(formData.get("next"), wantOrganizer ? "/admin" : "/");
  const values = { name, email };

  if (name.length < 2) return fail("Vui lòng nhập họ tên (ít nhất 2 ký tự).", values);
  if (!EMAIL_RE.test(email)) return fail("Email không hợp lệ.", values);
  if (password.length < 8) return fail("Mật khẩu cần ít nhất 8 ký tự.", values);
  if (password !== confirm) return fail("Mật khẩu nhập lại không khớp.", values);

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const role = adminEmail && email === adminEmail ? "admin" : wantOrganizer ? "organizer" : "attendee";

  const hash = await hashPassword(password);
  const rows = await sql`
    INSERT INTO users (name, email, password_hash, role)
    VALUES (${name}, ${email}, ${hash}, ${role})
    ON CONFLICT (email) DO NOTHING
    RETURNING id`;

  if (rows.length === 0) {
    return fail("Email này đã được đăng ký. Hãy đăng nhập.", values);
  }

  await createSession(rows[0].id as number);
  redirect(next);
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));
  const values = { email };

  if (!email || !password) return fail("Vui lòng nhập email và mật khẩu.", values);

  // Khóa tạm nếu sai mật khẩu quá nhiều lần trong 15 phút
  const recent = await sql`
    SELECT COUNT(*)::int AS n FROM login_attempts
    WHERE email = ${email} AND created_at > now() - interval '15 minutes'`;
  if ((recent[0].n as number) >= MAX_LOGIN_ATTEMPTS) {
    return fail("Bạn đã thử sai quá nhiều lần. Vui lòng thử lại sau 15 phút.", values);
  }

  const rows = await sql`SELECT id, password_hash FROM users WHERE email = ${email}`;
  const ok = rows.length
    ? await verifyPassword(password, rows[0].password_hash as string)
    : (await verifyPassword(password, DUMMY_HASH), false);

  if (!ok) {
    await sql`INSERT INTO login_attempts (email) VALUES (${email})`;
    await sql`DELETE FROM login_attempts WHERE created_at < now() - interval '1 day'`;
    return fail("Email hoặc mật khẩu không đúng.", values);
  }

  await sql`DELETE FROM login_attempts WHERE email = ${email}`;
  await createSession(rows[0].id as number);
  redirect(next);
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

export async function updateProfileAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");

  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 2) return fail("Họ tên cần ít nhất 2 ký tự.", { name });

  await sql`UPDATE users SET name = ${name} WHERE id = ${user.id}`;
  revalidatePath("/account");
  return { error: null, message: "Đã cập nhật thông tin.", values: { name } };
}

export async function changePasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");

  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (next.length < 8) return fail("Mật khẩu mới cần ít nhất 8 ký tự.");
  if (next !== confirm) return fail("Mật khẩu nhập lại không khớp.");

  const rows = await sql`SELECT password_hash FROM users WHERE id = ${user.id}`;
  const ok = rows.length && (await verifyPassword(current, rows[0].password_hash as string));
  if (!ok) return fail("Mật khẩu hiện tại không đúng.");

  const hash = await hashPassword(next);
  await sql`UPDATE users SET password_hash = ${hash} WHERE id = ${user.id}`;

  // Đăng xuất mọi thiết bị, rồi tạo phiên mới cho thiết bị hiện tại
  await sql`DELETE FROM sessions WHERE user_id = ${user.id}`;
  await createSession(user.id);

  return { error: null, message: "Đã đổi mật khẩu. Các thiết bị khác đã bị đăng xuất." };
}


/* =================== PHÂN QUYỀN =================== */

async function getManager() {
  const user = await getCurrentUser();
  return user && user.role !== "attendee" ? user : null;
}

async function requireManager() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role === "attendee") redirect("/admin");
  return user;
}

async function hasEventAccess(user: CurrentUser, eventId: number) {
  if (user.role === "admin") return true;
  const rows = await sql`SELECT 1 FROM events WHERE id = ${eventId} AND organizer_id = ${user.id}`;
  return rows.length > 0;
}

async function requireEventAccess(eventId: number) {
  const user = await requireManager();
  if (!(await hasEventAccess(user, eventId))) redirect("/admin");
  return user;
}

// Check-in: chủ sự kiện, admin, hoặc nhân viên được giao cho sự kiện đó
async function hasCheckinAccess(user: CurrentUser, eventId: number) {
  if (await hasEventAccess(user, eventId)) return true;
  const rows = await sql`SELECT 1 FROM event_staff WHERE event_id = ${eventId} AND user_id = ${user.id}`;
  return rows.length > 0;
}

/* =================== SỰ KIỆN =================== */

// Hai hàm này giữ lại cho các trang cũ còn import; việc lưu đã làm ở saveEventAction
export async function createEventAction(formData: FormData) {
  return saveEventAction(formData);
}

export async function updateEventAction(formData: FormData) {
  return saveEventAction(formData);
}

export async function setEventStatusAction(formData: FormData) {
  const id = Number(formData.get("id"));
  const status = String(formData.get("status") ?? "");
  if (!id || !["draft", "published", "cancelled"].includes(status)) redirect("/admin");

  const user = await requireEventAccess(id);
  const [cur] = await sql`SELECT status, title FROM events WHERE id = ${id}`;
  if (!cur) redirect("/admin");

  let next = status;
  if (status === "published" && user.role !== "admin") {
    // Ban tổ chức chỉ gửi duyệt, không tự xuất bản
    if (cur.status !== "published") next = "pending";
  }
  await sql`UPDATE events SET status = ${next} WHERE id = ${id}`;
  await logActivity(user, `Đổi trạng thái sang "${next}"`, cur.title as string);

  if (next === "cancelled" && cur.status !== "cancelled") await sendEventNotice(id, "cancelled");

  revalidatePath("/");
  revalidatePath(`/events/${id}`);
  revalidatePath(`/admin/events/${id}`);
  revalidatePath("/admin");
  revalidatePath("/admin/review");
}

export async function deleteEventAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) redirect("/admin");

  const user = await requireEventAccess(id);
  const [cur] = await sql`SELECT title FROM events WHERE id = ${id}`;
  await sql`DELETE FROM events WHERE id = ${id}`;
  await logActivity(user, "Xóa sự kiện", (cur?.title as string) ?? `#${id}`);

  revalidatePath("/");
  revalidatePath("/admin");
}

/* =================== CHECK-IN =================== */

export async function checkInAction(eventId: number, rawCode: string) {
  const user = await getCurrentUser();
  if (!user || !(await hasCheckinAccess(user, eventId))) {
    return { status: "invalid" as const };
  }

  const code = rawCode.trim().toUpperCase();
  const [unpaid] = await sql`SELECT 1 FROM registrations WHERE code = ${code} AND event_id = ${eventId} AND payment_status = 'unpaid'`;
if (unpaid) return { status: "invalid" as const };

  const updated = await sql`
    UPDATE registrations SET checked_in_at = now()
    WHERE code = ${code} AND event_id = ${eventId} AND checked_in_at IS NULL
    RETURNING full_name,
      (SELECT name FROM ticket_types WHERE id = ticket_type_id) AS ticket,
      (SELECT start_time FROM event_sessions WHERE id = session_id) AS session_start`;
  if (updated.length > 0) {
    revalidatePath(`/admin/events/${eventId}`);
    return {
      status: "ok" as const,
      name: updated[0].full_name as string,
      ticket: (updated[0].ticket as string | null) ?? null,
      session: updated[0].session_start ? formatDate(updated[0].session_start as Date, true) : null,
    };
  }

  const existing = await sql`
    SELECT full_name, checked_in_at,
      (SELECT name FROM ticket_types WHERE id = ticket_type_id) AS ticket,
      (SELECT start_time FROM event_sessions WHERE id = session_id) AS session_start
    FROM registrations
    WHERE code = ${code} AND event_id = ${eventId}`;
  if (existing.length > 0) {
    return {
      status: "already" as const,
      name: existing[0].full_name as string,
      ticket: (existing[0].ticket as string | null) ?? null,
      session: existing[0].session_start ? formatDate(existing[0].session_start as Date, true) : null,
      at: formatDate(existing[0].checked_in_at, true),
    };
  }

  return { status: "invalid" as const };
}

// Bấm check-in hoặc hoàn tác thủ công trong danh sách (chỉ ban tổ chức và admin)
export async function toggleCheckInAction(formData: FormData) {
  const id = Number(formData.get("id"));
  const eventId = Number(formData.get("event_id"));
  if (!id || !eventId) redirect("/admin");

  await requireEventAccess(eventId);
  await sql`
    UPDATE registrations
    SET checked_in_at = CASE WHEN checked_in_at IS NULL THEN now() ELSE NULL END
    WHERE id = ${id} AND event_id = ${eventId}`;

  revalidatePath(`/admin/events/${eventId}`);
}

/* =================== ĐĂNG KÝ THAM DỰ =================== */

export async function registerAction(
  eventId: number,
  typeId: number | null = null,
  guests: string[] = [],
  includeSelf = true,
  sessionId: number | null = null,
) {
  const user = await getCurrentUser();
  if (!user) return { ok: false as const, error: "Vui lòng đăng nhập để đăng ký." };

  const guestNames = guests.map((g) => String(g).trim().slice(0, 80)).filter(Boolean);
  const names = [...(includeSelf ? [user.name] : []), ...guestNames];
  const flags = names.map((_, i) => !(includeSelf && i === 0));
  if (names.length === 0) return { ok: false as const, error: "Vui lòng nhập tên người tham dự." };

  const found = await sql`SELECT status, start_time, register_deadline FROM events WHERE id = ${eventId}`;
  if (found.length === 0) return { ok: false as const, error: "Sự kiện không tồn tại." };
  if (found[0].status !== "published") {
    return { ok: false as const, error: "Sự kiện hiện không nhận đăng ký." };
  }
  if (found[0].register_deadline && new Date(found[0].register_deadline as Date).getTime() < Date.now()) {
    return { ok: false as const, error: "Đã hết hạn đăng ký." };
  }

  // Sự kiện có suất thì bắt buộc chọn một suất còn hiệu lực
  const sess = await sql`SELECT id, start_time FROM event_sessions WHERE event_id = ${eventId}`;
  let sid: number | null = null;
  if (sess.length > 0) {
    const s = sess.find((x) => x.id === sessionId);
    if (!s) return { ok: false as const, error: "Vui lòng chọn ngày và giờ tham dự." };
    if (new Date(s.start_time as Date).getTime() < Date.now()) {
      return { ok: false as const, error: "Suất này đã bắt đầu, hãy chọn suất khác." };
    }
    sid = s.id as number;
  } else if (new Date(found[0].start_time as Date).getTime() < Date.now()) {
    return { ok: false as const, error: "Sự kiện đã diễn ra." };
  }

  const [mine] = await sql`
    SELECT COUNT(*)::int AS n, (COUNT(*) FILTER (WHERE NOT is_guest))::int AS own
    FROM registrations WHERE event_id = ${eventId} AND user_id = ${user.id}`;
  if (includeSelf && (mine.own as number) > 0) {
    return { ok: false as const, error: "Bạn đã đăng ký sự kiện này rồi." };
  }
  if ((mine.n as number) + names.length > MAX_TICKETS_PER_USER) {
    return { ok: false as const, error: `Mỗi tài khoản chỉ đăng ký tối đa ${MAX_TICKETS_PER_USER} vé cho một sự kiện.` };
  }

  const codes = names.map(() => `EVT${eventId}-${randomBytes(6).toString("hex").toUpperCase()}`);
  const n = names.length;

  // Khóa dòng sự kiện để không bán vượt chỗ; cả lô vé cùng được nhận hoặc cùng bị từ chối
  const [, inserted] = await sql.transaction([
    sql`SELECT id FROM events WHERE id = ${eventId} FOR UPDATE`,
    sql`
      INSERT INTO registrations (event_id, full_name, email, code, user_id, ticket_type_id, price, is_guest, session_id, payment_status)
      SELECT e.id, x.name, ${user.email}::text, x.code, ${user.id}::int, t.id,
             COALESCE(t.price, e.price), x.guest, ${sid}::int,
             CASE WHEN COALESCE(t.price, e.price) > 0 THEN 'unpaid' ELSE 'paid' END
      FROM events e
      CROSS JOIN unnest(${names}::text[], ${codes}::text[], ${flags}::boolean[]) AS x(name, code, guest)
      LEFT JOIN ticket_types t ON t.event_id = e.id AND t.id = ${typeId}::int
      WHERE e.id = ${eventId}
        AND (SELECT COUNT(*) FROM registrations WHERE event_id = e.id) + ${n}::int <= e.seats
        AND (${sid}::int IS NULL OR
             (SELECT COUNT(*) FROM registrations WHERE session_id = ${sid}::int) + ${n}::int
               <= COALESCE((SELECT seats FROM event_sessions WHERE id = ${sid}::int), 2147483647))
        AND CASE WHEN EXISTS (SELECT 1 FROM ticket_types WHERE event_id = e.id)
          THEN t.id IS NOT NULL
            AND (SELECT COUNT(*) FROM registrations WHERE ticket_type_id = t.id) + ${n}::int <= t.quantity
          ELSE true END
      RETURNING code`,
  ]);

  if (inserted.length === 0) {
    return { ok: false as const, error: "Không đủ chỗ hoặc vé cho số lượng bạn chọn." };
  }

  const [sum] = await sql`
    SELECT COALESCE(SUM(price), 0)::int AS total FROM registrations
    WHERE code = ANY(${codes}::text[]) AND payment_status = 'unpaid'`;

  await sql`DELETE FROM waitlist WHERE event_id = ${eventId} AND user_id = ${user.id}`;
  await sendTicketsEmail(eventId, user.email, user.name, codes, sid);

  revalidatePath(`/events/${eventId}`);
  revalidatePath("/");
  revalidatePath("/my-tickets");
  return { ok: true as const, codes, amount: sum.total as number };
}

export async function cancelRegistrationAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/my-tickets");

  const id = Number(formData.get("id"));
  if (id) {
    // Vé đã check-in thì không hủy được
    const removed = await sql`
      DELETE FROM registrations
      WHERE id = ${id} AND user_id = ${user.id} AND checked_in_at IS NULL
      RETURNING event_id`;
    if (removed.length) {
      const eventId = removed[0].event_id as number;
      await notifyWaitlist(eventId);
      revalidatePath(`/events/${eventId}`);
    }
  }

  revalidatePath("/my-tickets");
  revalidatePath("/");
}

/* =================== DANH SÁCH CHỜ =================== */

export async function joinWaitlistAction(eventId: number) {
  const user = await getCurrentUser();
  if (!user) return { ok: false as const, error: "Vui lòng đăng nhập." };

  const [e] = await sql`
    SELECT e.status, e.start_time, e.seats,
      (SELECT COUNT(*)::int FROM registrations r WHERE r.event_id = e.id) AS n,
      (SELECT COUNT(*)::int FROM ticket_types t WHERE t.event_id = e.id) AS types,
      (SELECT COALESCE(SUM(GREATEST(t.quantity -
        (SELECT COUNT(*) FROM registrations r WHERE r.ticket_type_id = t.id), 0)), 0)::int
        FROM ticket_types t WHERE t.event_id = e.id) AS type_left
    FROM events e WHERE e.id = ${eventId}`;
  if (!e || e.status !== "published" || new Date(e.start_time as Date).getTime() < Date.now()) {
    return { ok: false as const, error: "Sự kiện không nhận đăng ký." };
  }
  const full = (e.n as number) >= (e.seats as number) || ((e.types as number) > 0 && (e.type_left as number) === 0);
  if (!full) return { ok: false as const, error: "Sự kiện vẫn còn chỗ, bạn có thể đăng ký ngay." };

  const own = await sql`
    SELECT 1 FROM registrations WHERE event_id = ${eventId} AND user_id = ${user.id} AND NOT is_guest`;
  if (own.length) return { ok: false as const, error: "Bạn đã có vé của sự kiện này." };

  await sql`INSERT INTO waitlist (event_id, user_id) VALUES (${eventId}, ${user.id}) ON CONFLICT DO NOTHING`;
  const [p] = await sql`
    SELECT COUNT(*)::int AS pos FROM waitlist
    WHERE event_id = ${eventId}
      AND created_at <= (SELECT created_at FROM waitlist WHERE event_id = ${eventId} AND user_id = ${user.id})`;

  revalidatePath(`/events/${eventId}`);
  return { ok: true as const, position: p.pos as number };
}

export async function leaveWaitlistAction(eventId: number) {
  const user = await getCurrentUser();
  if (!user) return { ok: false as const };
  await sql`DELETE FROM waitlist WHERE event_id = ${eventId} AND user_id = ${user.id}`;
  revalidatePath(`/events/${eventId}`);
  return { ok: true as const };
}
// Ban tổ chức xác nhận đã nhận tiền (hoặc hoàn tác)
export async function togglePaymentAction(formData: FormData) {
  const id = Number(formData.get("id"));
  const eventId = Number(formData.get("event_id"));
  if (!id || !eventId) redirect("/admin");

  const user = await requireEventAccess(eventId);
  const rows = await sql`
    UPDATE registrations
    SET payment_status = CASE WHEN payment_status = 'paid' THEN 'unpaid' ELSE 'paid' END
    WHERE id = ${id} AND event_id = ${eventId} AND price > 0
    RETURNING code, payment_status`;
  if (rows.length) await logActivity(user, `Thanh toán: ${rows[0].payment_status}`, rows[0].code as string);

  revalidatePath(`/admin/events/${eventId}`);
}