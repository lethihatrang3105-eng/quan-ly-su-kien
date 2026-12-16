import { connection } from "next/server";
import { FeaturedFloat } from "@/components/featured-float";
import { sql } from "@/lib/db";

export async function FeaturedSlot() {
  await connection();
  const rows = await sql`SELECT id, title, image_url FROM events
    WHERE featured AND status = 'published' AND COALESCE(end_time, start_time) >= now()
    ORDER BY start_time LIMIT 6`;
  return <FeaturedFloat items={rows as { id: number; title: string; image_url: string | null }[]} />;
}