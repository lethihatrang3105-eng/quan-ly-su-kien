import type { MetadataRoute } from "next";
import { getEvents } from "@/lib/db";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const events = await getEvents();
  return [{ url: base }, ...events.map((e) => ({ url: `${base}/events/${e.id}` }))];
}