import { sql } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { siteUrl } from "@/lib/site";

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const from = () => process.env.EMAIL_FROM || "EventHub <onboarding@resend.dev>";

export async function sendEmail(to: string, subject: string, html: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: from(), to, subject, html }),
    });
    if (!res.ok) console.error("Gửi email lỗi:", res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.error("Gửi email lỗi:", err);
    return false;
  }
}

export async function sendTicketsEmail(
  eventId: number,
  to: string,
  name: string,
  codes: string[],
  sessionId: number | null = null,
) {
  const rows = await sql`
    SELECT e.title, e.location, COALESCE(s.start_time, e.start_time) AS start_time
    FROM events e
    LEFT JOIN event_sessions s ON s.id = ${sessionId}::int AND s.event_id = e.id
    WHERE e.id = ${eventId}`;
  if (!rows.length) return;
  const e = rows[0];

  await sendEmail(
    to,
    `Vé tham dự: ${e.title}`,
    `<p>Chào ${escapeHtml(name)},</p>
     <p>Bạn đã đăng ký <b>${escapeHtml(e.title as string)}</b>.</p>
     <p>Thời gian: ${formatDate(e.start_time as Date, true)}<br>
        Địa điểm: ${escapeHtml(e.location as string)}<br>
        Mã vé: <b>${codes.join(", ")}</b></p>
     <p><a href="${siteUrl()}/my-tickets">Mở mã QR trong "Vé của tôi"</a></p>`,
  );
}

export const sendTicketEmail = (eventId: number, to: string, name: string, code: string) =>
  sendTicketsEmail(eventId, to, name, [code]);

// Báo cho tất cả người đã đăng ký khi sự kiện đổi giờ, đổi địa điểm hoặc bị hủy
export async function sendEventNotice(eventId: number, kind: "changed" | "cancelled") {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;

  const [e] = await sql`SELECT title, location, start_time FROM events WHERE id = ${eventId}`;
  const people = await sql`SELECT DISTINCT email FROM registrations WHERE event_id = ${eventId}`;
  if (!e || !people.length) return;

  const title = escapeHtml(e.title as string);
  const subject = kind === "cancelled" ? `Sự kiện bị hủy: ${e.title}` : `Cập nhật sự kiện: ${e.title}`;
  const html =
    kind === "cancelled"
      ? `<p>Rất tiếc, sự kiện <b>${title}</b> đã bị hủy. Vé của bạn không còn giá trị.</p>
         <p>Vui lòng liên hệ ban tổ chức nếu cần hỗ trợ.</p>`
      : `<p>Sự kiện <b>${title}</b> vừa được cập nhật thông tin:</p>
         <p>Thời gian: ${formatDate(e.start_time as Date, true)}<br>
            Địa điểm: ${escapeHtml(e.location as string)}</p>
         <p><a href="${siteUrl()}/events/${eventId}">Xem chi tiết sự kiện</a></p>`;

  const mails = people.map((p) => ({ from: from(), to: p.email as string, subject, html }));

  // Gửi theo lô, mỗi lô tối đa 100 email
  for (let i = 0; i < mails.length; i += 100) {
    try {
      const res = await fetch("https://api.resend.com/emails/batch", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify(mails.slice(i, i + 100)),
      });
      if (!res.ok) console.error("Gửi email hàng loạt lỗi:", res.status, await res.text());
    } catch (err) {
      console.error("Gửi email hàng loạt lỗi:", err);
    }
  }
}