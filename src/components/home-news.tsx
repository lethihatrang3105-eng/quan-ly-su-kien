import Link from "next/link";
import { sql } from "@/lib/db";
import { DEFAULT_IMAGE, formatDate } from "@/lib/format";

export async function HomeNews() {
  let posts: Record<string, unknown>[] = [];
  try {
    posts = await sql`SELECT id, title, content, image_url, created_at FROM posts ORDER BY created_at DESC LIMIT 3`;
  } catch {
    return null;
  }
  if (!posts.length) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <div className="mb-8 flex items-end justify-between gap-4">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">Tin tức mới nhất</h2>
        <Link href="/tin-tuc" className="text-sm font-medium text-indigo-600 hover:underline">
          Xem tất cả
        </Link>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {posts.map((p) => (
          <Link
            key={p.id as number}
            href={`/tin-tuc/${p.id}`}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white hover:shadow-lg"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={(p.image_url as string) || DEFAULT_IMAGE} alt="" className="h-44 w-full object-cover" />
            <div className="p-5">
              <p className="text-xs text-slate-500">{formatDate(p.created_at as Date)}</p>
              <h3 className="mt-1 line-clamp-2 font-semibold text-slate-900">{p.title as string}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-slate-600">{p.content as string}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}