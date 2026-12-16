import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function FeaturedButton({ eventId }: { eventId: number }) {
  if ((await getCurrentUser())?.role !== "admin") return null;
  const [e] = await sql`SELECT featured FROM events WHERE id = ${eventId}`;
  async function toggle() {
    "use server";
    if ((await getCurrentUser())?.role !== "admin") return;
    await sql`UPDATE events SET featured = NOT featured WHERE id = ${eventId}`;
    revalidatePath("/", "layout");
  }
  return (
    <form action={toggle}>
      <button className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-medium">
        {e?.featured ? "★ Bỏ nổi bật" : "☆ Đặt nổi bật"}
      </button>
    </form>
  );
}