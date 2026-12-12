import { sql } from "@/lib/db";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) return new Response("Not found", { status: 404 });

  const rows = await sql`SELECT data FROM images WHERE id = ${id}`;
  if (!rows.length) return new Response("Not found", { status: 404 });

  return new Response(Buffer.from(rows[0].data as string, "base64"), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}