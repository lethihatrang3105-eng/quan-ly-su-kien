import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { categoryMeta } from "@/lib/category";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

const defaults = ["Công nghệ", "Âm nhạc", "Kỹ năng", "Nghề nghiệp", "Thể thao", "Học thuật"];

export default async function CategoriesPage() {
  const rows = await sql`
    SELECT category, COUNT(*)::int AS n FROM events
    WHERE status = 'published' AND COALESCE(end_time, start_time) >= now()
    GROUP BY category`;
  const counts = new Map(rows.map((r) => [r.category as string, r.n as number]));
  const names = Array.from(new Set([...defaults, ...counts.keys()]));

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-6xl px-4 py-12">
        <h1 className="text-3xl font-bold">Danh mục sự kiện</h1>
        <p className="mt-1 text-slate-500">Chọn chủ đề bạn quan tâm.</p>

        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">
          {names.map((name) => {
            const { icon: Icon, color } = categoryMeta(name);
            return (
              <Link
                key={name}
                href={`/?category=${encodeURIComponent(name)}#su-kien`}
                className="rounded-2xl border border-slate-200 bg-white p-6 hover:shadow-lg"
              >
                <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
                  <Icon className="h-6 w-6" />
                </span>
                <p className="mt-4 font-semibold">{name}</p>
                <p className="text-sm text-slate-500">{counts.get(name) ?? 0} sự kiện sắp tới</p>
              </Link>
            );
          })}
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}