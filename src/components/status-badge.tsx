import type { EventStatus } from "@/lib/db";

export function StatusBadge({ status, past = false }: { status: EventStatus; past?: boolean }) {
  let text = "Đang mở";
  let cls = "bg-green-100 text-green-700";

  if (status === "draft") [text, cls] = ["Nháp", "bg-amber-100 text-amber-700"];
  else if (status === "pending") [text, cls] = ["Chờ duyệt", "bg-sky-100 text-sky-700"];
  else if (status === "rejected") [text, cls] = ["Bị từ chối", "bg-orange-100 text-orange-700"];
  else if (status === "cancelled") [text, cls] = ["Đã hủy", "bg-red-100 text-red-700"];
  else if (past) [text, cls] = ["Đã kết thúc", "bg-slate-200 text-slate-600"];

  return <span className={`rounded-full px-3 py-1 text-xs font-medium ${cls}`}>{text}</span>;
}