import { getCurrentUser } from "@/lib/auth";
import { getEvent, getRegistrations } from "@/lib/db";
import { formatDate } from "@/lib/format";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || user.role === "attendee") return new Response("Unauthorized", { status: 401 });

  const numId = Number((await params).id);
  const event = Number.isInteger(numId) ? await getEvent(numId) : null;
  if (!event) return new Response("Not found", { status: 404 });
  if (user.role !== "admin" && event.organizer_id !== user.id) {
    return new Response("Forbidden", { status: 403 });
  }

  const regs = await getRegistrations(numId);

  // Chống "CSV injection" và escape dấu ngoặc kép
  const esc = (v: string) => {
    const safe = /^[=+\-@]/.test(v) ? `'${v}` : v;
    return `"${safe.replace(/"/g, '""')}"`;
  };

  const lines = [
    ["STT", "Họ tên", "Email", "Loại vé", "Suất", "Giá", "Mã vé", "Đăng ký lúc", "Check-in"].map(esc).join(","),
    ...regs.map((r, i) =>
      [
        String(i + 1),
        r.full_name,
        r.email,
        r.ticket_name ?? "Vé chung",
        r.session_start ? formatDate(r.session_start, true) : "Cả sự kiện",
        String(r.price),
        r.code,
        formatDate(r.created_at, true),
        r.checked_in_at ? formatDate(r.checked_in_at, true) : "",
      ]
        .map(esc)
        .join(","),
    ),
  ];

  // \uFEFF giúp Excel đọc đúng tiếng Việt
  return new Response("\uFEFF" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="dang-ky-su-kien-${numId}.csv"`,
    },
  });
}