import { neon } from "@neondatabase/serverless";

export const sql = neon(process.env.DATABASE_URL!);

export type EventStatus = "draft" | "pending" | "published" | "cancelled" | "rejected";

export type EventRow = {
  id: number;
  title: string;
  category: string;
  description: string;
  location: string;
  start_time: Date;
  price: number;
  seats: number;
  image_url: string | null;
  organizer: string;
  organizer_id: number | null;
  status: EventStatus;
  review_note?: string | null;
  registered: number;
  revenue?: number;
};

// Danh sách công khai: chỉ sự kiện đã duyệt (và sự kiện đã hủy để hiện nhãn)
export async function getEvents(): Promise<EventRow[]> {
  const rows = await sql`
    SELECT e.*, (SELECT COUNT(*)::int FROM registrations r WHERE r.event_id = e.id) AS registered
    FROM events e
    WHERE e.status IN ('published', 'cancelled')
    ORDER BY e.start_time ASC`;
  return rows as EventRow[];
}

// Trả về mọi trạng thái; trang gọi tự kiểm tra quyền xem
export async function getEvent(id: number): Promise<EventRow | null> {
  const rows = await sql`
    SELECT e.*, (SELECT COUNT(*)::int FROM registrations r WHERE r.event_id = e.id) AS registered
    FROM events e
    WHERE e.id = ${id}`;
  return rows.length ? (rows[0] as EventRow) : null;
}

// Admin xem tất cả sự kiện, ban tổ chức chỉ xem sự kiện của mình
export async function getManagedEvents(userId: number, all: boolean): Promise<EventRow[]> {
  const rows = await sql`
    SELECT e.*,
      (SELECT COUNT(*)::int FROM registrations r WHERE r.event_id = e.id) AS registered,
      (SELECT COALESCE(SUM(r.price), 0)::int FROM registrations r WHERE r.event_id = e.id) AS revenue
    FROM events e
    WHERE ${all} OR e.organizer_id = ${userId}
    ORDER BY e.start_time DESC`;
  return rows as EventRow[];
}

export async function getRelatedEvents(category: string, excludeId: number): Promise<EventRow[]> {
  const rows = await sql`
    SELECT e.*, (SELECT COUNT(*)::int FROM registrations r WHERE r.event_id = e.id) AS registered
    FROM events e
    WHERE e.status = 'published'
      AND e.category = ${category}
      AND e.id <> ${excludeId}
      AND e.start_time >= now()
    ORDER BY e.start_time ASC
    LIMIT 3`;
  return rows as EventRow[];
}

export async function getFavoriteEvents(userId: number): Promise<EventRow[]> {
  const rows = await sql`
    SELECT e.*, (SELECT COUNT(*)::int FROM registrations r WHERE r.event_id = e.id) AS registered
    FROM favorites f JOIN events e ON e.id = f.event_id
    WHERE f.user_id = ${userId} AND e.status IN ('published', 'cancelled')
    ORDER BY e.start_time ASC`;
  return rows as EventRow[];
}

export async function getMyRegistration(eventId: number, userId: number): Promise<string | null> {
  const rows = await sql`
    SELECT code FROM registrations WHERE event_id = ${eventId} AND user_id = ${userId}`;
  return rows.length ? (rows[0].code as string) : null;
}

export type MyTicket = {
  id: number;
  code: string;
  created_at: Date;
  checked_in_at: Date | null;
  event_id: number;
  title: string;
  location: string;
  start_time: Date;
  image_url: string | null;
  price: number;
  ticket_name: string | null;
  payment_status: string;
};

export async function getUserTickets(userId: number): Promise<MyTicket[]> {
  const rows = await sql`
    SELECT r.id, r.code, r.created_at, r.checked_in_at, r.price, r.payment_status,
           t.name AS ticket_name,
           e.id AS event_id, e.title, e.location, e.image_url,
           COALESCE(s.start_time, e.start_time) AS start_time
    FROM registrations r
    JOIN events e ON e.id = r.event_id
    LEFT JOIN ticket_types t ON t.id = r.ticket_type_id
    LEFT JOIN event_sessions s ON s.id = r.session_id
    WHERE r.user_id = ${userId}
    ORDER BY COALESCE(s.start_time, e.start_time) ASC`;
  return rows as MyTicket[];
}

export type RegistrationRow = {
  id: number;
  full_name: string;
  email: string;
  code: string;
  created_at: Date;
  checked_in_at: Date | null;
  ticket_name: string | null;
  price: number;
  session_start: Date | null;
  payment_status: "paid" | "unpaid";
};

export async function getRegistrations(eventId: number): Promise<RegistrationRow[]> {
  const rows = await sql`
    SELECT r.id, r.full_name, r.email, r.code, r.created_at, r.checked_in_at, r.price,
                      t.name AS ticket_name, s.start_time AS session_start, r.payment_status
    FROM registrations r
    LEFT JOIN ticket_types t ON t.id = r.ticket_type_id
    LEFT JOIN event_sessions s ON s.id = r.session_id
    WHERE r.event_id = ${eventId}
    ORDER BY s.start_time NULLS LAST, r.created_at ASC`;
  return rows as RegistrationRow[];
}

// Số lượt đăng ký theo từng ngày (giờ Việt Nam), dùng cho biểu đồ
export async function getDailyRegistrations(eventId: number): Promise<{ d: string; n: number }[]> {
  const rows = await sql`
    SELECT to_char(created_at AT TIME ZONE 'Asia/Ho_Chi_Minh', 'DD/MM') AS d,
           COUNT(*)::int AS n
    FROM registrations
    WHERE event_id = ${eventId}
    GROUP BY 1
    ORDER BY MIN(created_at)`;
  return rows as { d: string; n: number }[];
}