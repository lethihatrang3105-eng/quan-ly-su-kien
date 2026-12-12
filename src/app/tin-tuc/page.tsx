import Link from "next/link";
import { ImageUpload } from "@/components/image-upload";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { DEFAULT_IMAGE, formatDate } from "@/lib/format";
import { createPostAction } from "./actions";

export const dynamic = "force-dynamic";

const input = "w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm";

export default async function NewsPage() {
  const user = await getCurrentUser();
  const posts = await sql`SELECT * FROM posts ORDER BY created_at DESC LIMIT 30`;

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-5xl px-4 py-12">
        <h1 className="text-3xl font-bold">Tin tức</h1>

        {user?.role === "admin" && (
          <details className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
            <summary className="cursor-pointer font-semibold text-indigo-600">Viết bài mới</summary>
            <form action={createPostAction} className="mt-4 space-y-3">
              <input name="title" required placeholder="Tiêu đề" className={input} />
              <textarea name="content" required rows={8} placeholder="Nội dung" className={input} />
              <ImageUpload initial="" />
              <button className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white">
                Đăng bài
              </button>
            </form>
          </details>
        )}

        {posts.length === 0 && <p className="mt-8 text-slate-500">Chưa có bài viết nào.</p>}

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <Link key={p.id} href={`/tin-tuc/${p.id}`} className="overflow-hidden rounded-2xl border border-slate-200 bg-white hover:shadow-lg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image_url || DEFAULT_IMAGE} alt="" className="h-40 w-full object-cover" />
              <div className="p-4">
                <p className="text-xs text-slate-500">{formatDate(p.created_at)}</p>
                <h2 className="mt-1 line-clamp-2 font-semibold">{p.title}</h2>
                <p className="mt-1 line-clamp-2 text-sm text-slate-600">{p.content}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}