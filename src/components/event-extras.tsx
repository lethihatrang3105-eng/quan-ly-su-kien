import { FormGuard } from "@/components/form-guard";
import { SessionsInput, type SessionInput } from "@/components/sessions-input";
import { sql } from "@/lib/db";
import { toInputValue } from "@/lib/format";

const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm";

export async function EventExtras({ event }: { event?: object }) {
  const e = (event ?? {}) as Record<string, string | undefined> & { id?: number };
  const [link] = e.id ? await sql`SELECT url FROM event_links WHERE event_id = ${e.id}` : [];
  const sessionRows = e.id
    ? await sql`SELECT s.id, s.start_time, s.end_time, s.seats,
        (SELECT COUNT(*)::int FROM registrations r WHERE r.session_id = s.id) AS sold
        FROM event_sessions s WHERE s.event_id = ${e.id} ORDER BY s.start_time`
    : [];
  const sessions: SessionInput[] = sessionRows.map((s) => ({
    id: s.id as number,
    start: toInputValue(s.start_time as Date),
    end: toInputValue(s.end_time as Date),
    seats: (s.seats as number | null) ?? "",
    sold: s.sold as number,
  }));
  const areas = [
    ["agenda", "Lịch trình, mỗi dòng: giờ | nội dung | diễn giả"],
    ["rules", "Lưu ý khi tham dự"],
    ["refund_policy", "Chính sách hủy, hoàn vé"],
    ["payment_guide", "Hướng dẫn thanh toán"],
  ];

  return (
    <div className="space-y-4">
      <SessionsInput initial={sessions} className={input} />
      <label className="block text-sm font-medium">
        Hình thức
        <select name="format" defaultValue={e.format ?? "offline"} className={input}>
          <option value="offline">Trực tiếp</option>
          <option value="online">Trực tuyến</option>
          <option value="hybrid">Kết hợp</option>
        </select>
      </label>
      <label className="block text-sm font-medium">
        Link họp (https://, chỉ người có vé thấy)
        <input name="online_url" type="url" defaultValue={(link?.url as string) ?? ""} className={input} />
      </label>
      {areas.map(([name, label]) => (
        <label key={name} className="block text-sm font-medium">
          {label}
          <textarea name={name} rows={3} maxLength={3000} defaultValue={e[name] ?? ""} className={input} />
        </label>
      ))}
      <FormGuard />
    </div>
  );
}