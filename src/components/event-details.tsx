import { RichText } from "@/components/rich-text";
import { getCurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function EventDetails({ eventId }: { eventId: number }) {
  const user = await getCurrentUser();
  const [e] = await sql`SELECT format, agenda, rules, refund_policy, payment_guide, organizer_id
    FROM events WHERE id = ${eventId}`;
  const allowed = !!user && (user.role === "admin" || user.id === e.organizer_id ||
    (await sql`SELECT 1 FROM registrations WHERE event_id = ${eventId} AND user_id = ${user.id}`).length > 0);
  const [link] = allowed ? await sql`SELECT url FROM event_links WHERE event_id = ${eventId}` : [];
  const agenda = String(e.agenda).split("\n").filter((l) => l.trim());
  const blocks = [
    ["Lưu ý khi tham dự", e.rules],
    ["Chính sách hủy, hoàn vé", e.refund_policy],
    ["Hướng dẫn thanh toán", e.payment_guide],
  ].filter(([, text]) => text);
  const box = "rounded-2xl border border-slate-200 bg-white p-6";

  return (
    <div className="mt-8 space-y-4">
      {e.format !== "offline" && (
        <p className={box}>
          Hình thức: {e.format === "online" ? "Trực tuyến" : "Trực tiếp và trực tuyến"}.{" "}
          {link ? (
            <a href={link.url as string} target="_blank" rel="noopener noreferrer" className="font-medium text-indigo-600">Vào phòng họp</a>
          ) : "Link họp hiển thị cho người đã đăng ký khi ban tổ chức cập nhật."}
        </p>
      )}
      {agenda.length > 0 && (
        <div className={box}>
          <h2 className="mb-3 text-lg font-semibold">Lịch trình</h2>
          <ol className="space-y-3 border-l-2 border-indigo-200 pl-4">
            {agenda.map((line, i) => {
              const [time, title, speaker] = line.split("|").map((s) => s.trim());
              return (
                <li key={i}>
                  <p className="text-sm font-semibold text-indigo-600">{time}</p>
                  <p>{title}</p>
                  {speaker && <p className="text-sm text-slate-500">{speaker}</p>}
                </li>
              );
            })}
          </ol>
        </div>
      )}
      {blocks.map(([title, text]) => (
        <div key={title as string} className={box}>
          <h2 className="mb-2 font-semibold">{title as string}</h2>
                    <RichText text={text as string} />
        </div>
      ))}
    </div>
  );
}