import type { Metadata } from "next";
import { getEvent } from "@/lib/db";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const id = Number((await params).id);
  const event = Number.isInteger(id) ? await getEvent(id) : null;
  if (!event || !["published", "cancelled"].includes(event.status)) return { title: "Sự kiện" };
  const description = event.description.slice(0, 160) || event.location;
  return {
    title: event.title,
    description,
    openGraph: {
      title: event.title,
      description,
      images: event.image_url ? [event.image_url] : undefined,
    },
  };
}

export default function EventLayout({ children }: { children: React.ReactNode }) {
  return children;
}