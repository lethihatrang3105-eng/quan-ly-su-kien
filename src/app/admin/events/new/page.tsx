import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { EventForm } from "@/components/event-form";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";
import { createEventAction } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function NewEventPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin/events/new");
  if (user.role === "attendee") redirect("/admin");

  return (
    <main className="min-h-screen">
      <SiteHeader />

      <div className="mx-auto max-w-3xl px-4 py-10">
        <Link
          href="/admin"
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Về trang quản lý
        </Link>

        <h1 className="mb-6 text-2xl font-bold text-slate-900">Tạo sự kiện mới</h1>
        <EventForm action={createEventAction} submitLabel="Tạo sự kiện" />
      </div>
    </main>
  );
}