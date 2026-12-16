"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getCurrentUser, type CurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { sendEventNotice } from "@/lib/email";
import { logActivity } from "@/lib/log";
import { notifyWaitlist } from "@/lib/waitlist";

const STATUSES = ["draft", "pending", "published", "cancelled", "rejected"];

// Ban tổ chức không tự xuất bản được: sự kiện phải qua admin duyệt
function resolveStatus(user: CurrentUser, requested: string, current: string | null) {
  if (user.role === "admin") {
    if (requested === "published" && (current === "pending" || current === "rejected")) return current;
    return requested;
  }
  if (requested === "rejected") return current ?? "draft";
  if (requested === "published" && current !== "published") return "pending";
  return requested;
}

export async function saveEventAction(f: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role === "attendee") redirect("/admin");
  const text = (k: string) => String(f.get(k) ?? "").trim();
  const int = (v: unknown) => Math.max(0, Math.floor(Number(v) || 0));
  const time = (v: string) => (v ? `${v}+07:00` : null);

  let id = int(f.get("id"));
  let before: { status: string; start_time: Date; location: string } | null = null;
  if (id) {
    const [cur] = await sql`SELECT status, organizer_id, start_time, location FROM events WHERE id = ${id}`;
    if (!cur || (user.role !== "admin" && cur.organizer_id !== user.id)) redirect("/admin");
    before = { status: cur.status as string, start_time: cur.start_time as Date, location: cur.location as string };
  }

  const title = text("title"), location = text("location"), start = text("start_time");
  if (!title || !location || !start) redirect("/admin");
  const end = text("end_time") > start ? text("end_time") : "";
  const requested = STATUSES.includes(text("status")) ? text("status") : "draft";
  const status = resolveStatus(user, requested, before?.status ?? null);
  const image = /^(https?:\/\/|\/api\/images\/)/i.test(text("image_url")) ? text("image_url") : null;
  const typed = text("category") || "Khác";
  const [same] = await sql`SELECT category FROM events WHERE lower(category) = lower(${typed}) LIMIT 1`;
  const category = (same?.category as string) ?? typed;
  const organizer = text("organizer") || user.name;
  const price = int(f.get("price"));
  const seats = Math.max(1, int(f.get("seats")));
    // Chống tạo trùng khi bấm nhiều lần: cùng người, cùng tên trong 2 phút
  if (!id) {
    const [dup] = await sql`SELECT id FROM events
      WHERE organizer_id = ${user.id} AND title = ${title} AND created_at > now() - interval '2 minutes'
      ORDER BY id DESC LIMIT 1`;
    if (dup) redirect(`/admin/events/${dup.id}?saved=dup`);
  }

  if (id) {
    await sql`UPDATE events SET title=${title}, category=${category}, organizer=${organizer}, location=${location},
      start_time=${time(start)}, end_time=${time(end)}, register_deadline=${time(text("register_deadline"))},
      contact=${text("contact")}, description=${text("description")}, image_url=${image}, status=${status}, price=${price},
      review_note=CASE WHEN ${status}::text = 'pending' THEN NULL ELSE review_note END,
      seats=GREATEST(${seats}::int, (SELECT COUNT(*)::int FROM registrations WHERE event_id=${id}))
      WHERE id=${id}`;
  } else {
    const [row] = await sql`INSERT INTO events (title, category, organizer, organizer_id, location, start_time, end_time,
      register_deadline, contact, description, image_url, status, price, seats)
      VALUES (${title}, ${category}, ${organizer}, ${user.id}, ${location}, ${time(start)}, ${time(end)},
      ${time(text("register_deadline"))}, ${text("contact")}, ${text("description")}, ${image}, ${status},
      ${price}, ${seats}) RETURNING id`;
    id = row.id as number;
  }

  // Đồng bộ loại vé: xóa dòng đã bỏ, sửa dòng cũ, thêm dòng mới
  const ids = f.getAll("t_id").map((v) => int(v));
  const names = f.getAll("t_name").map((v) => String(v).trim());
  const prices = f.getAll("t_price").map((v) => int(v));
  const quantities = f.getAll("t_qty").map((v) => int(v));

  await sql`DELETE FROM ticket_types t WHERE t.event_id = ${id}
    AND NOT (t.id = ANY(${ids}::int[]))
    AND NOT EXISTS (SELECT 1 FROM registrations r WHERE r.ticket_type_id = t.id)`;

  for (let i = 0; i < names.length; i++) {
    if (!names[i] || quantities[i] < 1) continue;
    if (ids[i]) {
      await sql`UPDATE ticket_types SET name=${names[i]}, price=${prices[i]},
        quantity=GREATEST(${quantities[i]}::int, (SELECT COUNT(*)::int FROM registrations WHERE ticket_type_id=${ids[i]}))
        WHERE id=${ids[i]} AND event_id=${id}`;
    } else {
      await sql`INSERT INTO ticket_types (event_id, name, price, quantity)
        VALUES (${id}, ${names[i]}, ${prices[i]}, ${quantities[i]})`;
    }
  }

  await sql`UPDATE events SET price=COALESCE((SELECT MIN(price) FROM ticket_types WHERE event_id=${id}), price) WHERE id=${id}`;

  await logActivity(user, before ? "Sửa sự kiện" : "Tạo sự kiện", title);

  if (before) {
    const timeChanged = new Date(before.start_time).getTime() !== new Date(time(start)!).getTime();
    const placeChanged = before.location !== location;
    if (status === "cancelled" && before.status !== "cancelled") {
      await sendEventNotice(id, "cancelled");
    } else if (status === "published" && before.status === "published" && (timeChanged || placeChanged)) {
      await sendEventNotice(id, "changed");
    }
    // Tăng số chỗ hoặc thêm loại vé có thể mở chỗ cho người đang chờ
    await notifyWaitlist(id);
  }

    const format = ["online", "hybrid"].includes(text("format")) ? text("format") : "offline";
  await sql`UPDATE events SET format=${format}, agenda=${text("agenda")}, rules=${text("rules")},
    refund_policy=${text("refund_policy")}, payment_guide=${text("payment_guide")} WHERE id=${id}`;
  await sql`DELETE FROM event_links WHERE event_id = ${id}`;
  if (/^https:\/\//i.test(text("online_url"))) {
    await sql`INSERT INTO event_links (event_id, url) VALUES (${id}, ${text("online_url")})`;
  }
    // Đồng bộ các suất: xóa suất đã bỏ (chưa có vé), sửa suất cũ, thêm suất mới
  const sIds = f.getAll("s_id").map((v) => int(v));
  const sStart = f.getAll("s_start").map((v) => String(v).trim());
  const sEnd = f.getAll("s_end").map((v) => String(v).trim());
  const sSeats = f.getAll("s_seats").map((v) => int(v));

  await sql`DELETE FROM event_sessions s WHERE s.event_id = ${id}
    AND NOT (s.id = ANY(${sIds}::int[]))
    AND NOT EXISTS (SELECT 1 FROM registrations r WHERE r.session_id = s.id)`;

  for (let i = 0; i < sStart.length; i++) {
    if (!sStart[i] || !sEnd[i] || sEnd[i] <= sStart[i]) continue;
    const seatVal = sSeats[i] > 0 ? sSeats[i] : null;
    if (sIds[i]) {
      await sql`UPDATE event_sessions SET start_time=${time(sStart[i])}, end_time=${time(sEnd[i])}, seats=${seatVal}::int
        WHERE id=${sIds[i]} AND event_id=${id}`;
    } else {
      await sql`INSERT INTO event_sessions (event_id, start_time, end_time, seats)
        VALUES (${id}, ${time(sStart[i])}, ${time(sEnd[i])}, ${seatVal}::int)`;
    }
  }

  // Có suất thì giờ bắt đầu và kết thúc của sự kiện lấy theo các suất
  await sql`UPDATE events SET
      start_time = (SELECT MIN(start_time) FROM event_sessions WHERE event_id = ${id}),
      end_time = (SELECT MAX(end_time) FROM event_sessions WHERE event_id = ${id})
    WHERE id = ${id} AND EXISTS (SELECT 1 FROM event_sessions WHERE event_id = ${id})`;
  revalidatePath("/");
  revalidatePath(`/events/${id}`);
  revalidatePath("/admin/review");
  redirect(`/admin/events/${id}?saved=${before ? "edit" : "new"}`);}