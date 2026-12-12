import { saveReviewAction } from "@/app/review-actions";
import { getCurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";

type Review = { user_id: number; name: string; rating: number; comment: string };

const stars = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);

export async function Reviews({ eventId }: { eventId: number }) {
  const user = await getCurrentUser();
  const reviews = (await sql`
    SELECT v.user_id, u.name, v.rating, v.comment
    FROM reviews v JOIN users u ON u.id = v.user_id
    WHERE v.event_id = ${eventId}
    ORDER BY v.created_at DESC`) as Review[];

  const allowed = user
    ? (await sql`
        SELECT 1 FROM registrations r JOIN events e ON e.id = r.event_id
        WHERE r.event_id = ${eventId} AND r.user_id = ${user.id}
          AND e.start_time <= now() AND e.status = 'published'`).length > 0
    : false;

  if (!allowed && reviews.length === 0) return null;

  const mine = reviews.find((r) => r.user_id === user?.id);
  const average = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <section className="mt-12 rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="text-xl font-bold text-slate-900">
        Đánh giá {average && <span className="text-amber-500">★ {average}</span>}{" "}
        <span className="text-sm font-normal text-slate-500">({reviews.length})</span>
      </h2>

      {allowed && (
        <form action={saveReviewAction} className="mt-4 space-y-3">
          <input type="hidden" name="event_id" value={eventId} />
          <select
            name="rating"
            defaultValue={mine?.rating ?? 5}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-amber-500"
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{stars(n)}</option>
            ))}
          </select>
          <textarea
            name="comment"
            rows={3}
            maxLength={1000}
            defaultValue={mine?.comment}
            placeholder="Cảm nhận của bạn về sự kiện"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white">
            {mine ? "Cập nhật đánh giá" : "Gửi đánh giá"}
          </button>
        </form>
      )}

      <ul className="mt-4 divide-y">
        {reviews.map((r) => (
          <li key={r.user_id} className="py-4">
            <p className="font-medium text-slate-900">
              {r.name} <span className="ml-2 text-amber-500">{stars(r.rating)}</span>
            </p>
            {r.comment && <p className="mt-1 whitespace-pre-line text-sm text-slate-600">{r.comment}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}