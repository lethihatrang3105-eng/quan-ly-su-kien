import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { EventForm } from "@/components/event-form";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";
import { getEvent } from "@/lib/db";
import { updateEventAction } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role === "attendee") redirect("/admin");

  const { id } = await params;
  const numId = Number(id);
  if (!Number.isInteger(numId)) notFound();

  const event = await getEvent(numId);
  if (!event) notFound();
  if (user.role !== "admin" && event.organizer_id !== user.id) notFound();

  return (
    <main className="min-h-screen">
      <SiteHeader />

      <div className="mx-auto max-w-3xl px-4 py-10">
        <Link
          href={`/admin/events/${event.id}`}
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại
        </Link>

        <h1 className="mb-6 text-2xl font-bold text-slate-900">Sửa sự kiện</h1>
        <EventForm action={updateEventAction} event={event} submitLabel="Lưu thay đổi" />
      </div>
    </main>
  );
}