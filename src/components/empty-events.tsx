import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";

export function EmptyEvents({ hasAny, manager }: { hasAny: boolean; manager: boolean }) {
  return (
    <div className="rounded-3xl border-2 border-dashed border-slate-300 bg-white p-14 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
        <CalendarDays className="h-7 w-7" />
      </div>
      <p className="text-lg font-semibold text-slate-800">
        {hasAny ? "Không có sự kiện sắp diễn ra phù hợp" : "Chưa có sự kiện sắp diễn ra"}
      </p>
      <p className="mt-1 text-sm text-slate-500">
        {hasAny
          ? "Thử đổi từ khóa hoặc chọn danh mục khác."
          : manager
            ? "Hãy tạo sự kiện đầu tiên để mọi người đăng ký."
            : "Các sự kiện mới sẽ sớm được cập nhật, hãy quay lại sau nhé."}
      </p>
      {!hasAny && manager && (
        <Link
          href="/admin/events/new"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Tạo sự kiện
          <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}