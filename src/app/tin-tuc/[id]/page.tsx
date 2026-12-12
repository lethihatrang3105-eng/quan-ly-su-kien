import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/confirm-button";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { deletePostAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [post] = await sql`SELECT * FROM posts WHERE id = ${id}`;
  if (!post) notFound();
  const user = await getCurrentUser();

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <article className="mx-auto max-w-2xl px-4 py-12">
        <h1 className="text-3xl font-bold">{post.title}</h1>
        <p className="mt-2 text-sm text-slate-500">{formatDate(post.created_at)}</p>
        {post.image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.image_url} alt="" className="mt-6 w-full rounded-2xl" />
        )}
        <p className="mt-6 whitespace-pre-line leading-relaxed text-slate-700">{post.content}</p>
        {user?.role === "admin" && (
          <form action={deletePostAction} className="mt-8">
            <input type="hidden" name="id" value={post.id} />
            <ConfirmButton message="Xóa bài viết này?" className="text-sm text-red-600">
              Xóa bài viết
            </ConfirmButton>
          </form>
        )}
      </article>
      <SiteFooter />
    </main>
  );
}