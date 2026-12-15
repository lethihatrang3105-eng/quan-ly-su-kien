import { FormGuard } from "@/components/form-guard";
import { sql } from "@/lib/db";

const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm";

export async function EventExtras({ event }: { event?: object }) {
  const e = (event ?? {}) as Record<string, string | undefined> & { id?: number };
  const [link] = e.id ? await sql`SELECT url FROM event_links WHERE event_id = ${e.id}` : [];
  const areas = [
    ["agenda", "Lịch trình, mỗi dòng: giờ | nội dung | diễn giả"],
    ["rules", "Lưu ý khi tham dự"],
    ["refund_policy", "Chính sách hủy, hoàn vé"],
    ["payment_guide", "Hướng dẫn thanh toán"],
  ];

  return (
    <div className="space-y-4">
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