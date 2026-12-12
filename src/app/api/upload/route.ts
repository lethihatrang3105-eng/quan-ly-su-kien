import { getCurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Chưa đăng nhập" }, { status: 401 });

  const [c] = await sql`SELECT COUNT(*)::int AS n FROM images
    WHERE owner_id = ${user.id} AND created_at > now() - interval '1 day'`;
  if ((c.n as number) >= 30) {
    return Response.json({ error: "Tải lên quá nhiều ảnh hôm nay" }, { status: 429 });
  }

  const file = (await req.formData()).get("file");
  if (!(file instanceof File) || file.size > 1_500_000) {
    return Response.json({ error: "Ảnh không hợp lệ" }, { status: 400 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  // Chỉ nhận file JPEG thật
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    return Response.json({ error: "Ảnh không hợp lệ" }, { status: 400 });
  }

  const rows = await sql`
    INSERT INTO images (data, owner_id)
    VALUES (${bytes.toString("base64")}, ${user.id})
    RETURNING id`;
  return Response.json({ url: `/api/images/${rows[0].id}` });
}