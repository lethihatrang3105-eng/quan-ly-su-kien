import { SubmitButton } from "@/components/submit-button";
import { FormTools } from "@/components/form-tools";
import { EventExtras } from "@/components/event-extras";
import { getCurrentUser } from "@/lib/auth";
import { CategorySelect } from "@/components/category-select";
import { ImageUpload } from "@/components/image-upload";
import { TicketTypesInput, type TicketInput } from "@/components/ticket-types-input";
import { saveEventAction } from "@/app/admin/events/actions";
import { sql, type EventRow } from "@/lib/db";
import { toInputValue } from "@/lib/format";

const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block space-y-1.5 text-sm font-medium text-slate-700"><span>{label}</span>{children}</label>;
}

type Props = { event?: EventRow; submitLabel: string; action?: unknown };

export async function EventForm({ event, submitLabel }: Props) {
  const admin = (await getCurrentUser())?.role === "admin";
  const e = event as (EventRow & { end_time: Date | null; register_deadline: Date | null; contact: string }) | undefined;
  const used = await sql`SELECT DISTINCT category FROM events`;
  const categories = Array.from(new Set(["Công nghệ", "Âm nhạc", "Kỹ năng", "Nghề nghiệp", "Thể thao", "Học thuật", "Khác",
    ...used.map((r) => r.category as string)]));
  const types = (e
    ? await sql`SELECT t.id, t.name, t.price, t.quantity,
        (SELECT COUNT(*)::int FROM registrations r WHERE r.ticket_type_id = t.id) AS sold
        FROM ticket_types t WHERE t.event_id = ${e.id} ORDER BY t.price, t.id`
    : []) as TicketInput[];
  const date = (name: string, value?: Date | null, required = false) => (
    <input type="datetime-local" name={name} required={required} defaultValue={value ? toInputValue(value) : ""} className={input} />
  );

  return (
    <form action={saveEventAction} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
      {e && <input type="hidden" name="id" value={e.id} />}
      <Field label="Tên sự kiện *"><input name="title" required defaultValue={e?.title} className={input} /></Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5 text-sm font-medium text-slate-700">
          <span>Danh mục</span>
          <CategorySelect options={categories} initial={e?.category ?? categories[0]} className={input} />
        </div>
        <Field label="Ban tổ chức"><input name="organizer" defaultValue={e?.organizer} className={input} /></Field>
        <Field label="Địa điểm *"><input name="location" required defaultValue={e?.location} className={input} /></Field>
        <Field label="Liên hệ (SĐT hoặc email)"><input name="contact" defaultValue={e?.contact} className={input} /></Field>
        <Field label="Bắt đầu *">{date("start_time", e?.start_time, true)}</Field>
        <Field label="Kết thúc (sau giờ bắt đầu)">{date("end_time", e?.end_time)}</Field>
        <Field label="Hạn đăng ký">{date("register_deadline", e?.register_deadline)}</Field>
                <Field label="Trạng thái">
          <select name="status" defaultValue={e?.status ?? "published"} className={input}>
            <option value="published">{admin ? "Xuất bản" : "Gửi duyệt để xuất bản"}</option>
            <option value="draft">Lưu nháp</option>
            {e && <option value="cancelled">Đã hủy</option>}
            {e?.status === "pending" && <option value="pending">Đang chờ duyệt</option>}
            {e?.status === "rejected" && <option value="rejected">Bị từ chối</option>}
          </select>
        </Field>
        <Field label="Giá vé (nếu không chia loại)"><input type="number" name="price" min={0} defaultValue={e?.price ?? 0} className={input} /></Field>
        <Field label="Tổng số chỗ"><input type="number" name="seats" min={1} defaultValue={e?.seats ?? 100} className={input} /></Field>
      </div>

      <TicketTypesInput initial={types} className={input} />
      <EventExtras event={e} />
            <FormTools isNew={!e} />
      <ImageUpload initial={e?.image_url ?? ""} />
      <Field label="Mô tả"><textarea name="description" rows={6} defaultValue={e?.description} className={input} /></Field>
            <p className="-mt-3 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">
        Mẹo trình bày: dòng bắt đầu bằng <b>## </b> thành tiêu đề dải đen, <b>- </b> thành gạch đầu dòng,{" "}
        <b>&gt; </b> thành chữ nghiêng (bản tiếng Anh), <b>**chữ**</b> thành chữ đậm.
      </p>
<SubmitButton label={submitLabel} pendingLabel="Đang lưu, vui lòng chờ..." />    </form>
  );
}