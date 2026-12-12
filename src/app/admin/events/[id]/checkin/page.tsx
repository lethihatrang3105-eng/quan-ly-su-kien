import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CheckinClient } from "@/components/checkin-client";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";
import { getEvent, sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function CheckinPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/staff");

  const id = Number((await params).id);
  const event = Number.isInteger(id) ? await getEvent(id) : null;
  if (!event) notFound();

  const isManager =
    user.role === "admin" || (user.role !== "attendee" && event.organizer_id === user.id);
  if (!isManager) {
    const [s] = await sql`SELECT 1 FROM event_staff WHERE event_id = ${id} AND user_id = ${user.id}`;
    if (!s) notFound();
  }

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-6xl px-4 py-10">
        <Link
          href={isManager ? `/admin/events/${id}` : "/staff"}
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại
        </Link>

        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Check-in</h1>
          <p className="text-slate-500">{event.title}</p>
        </div>

        <CheckinClient eventId={id} />
      </div>
    </main>
  );
}