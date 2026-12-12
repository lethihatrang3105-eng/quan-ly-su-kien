export const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200";

export function formatDate(d: Date | string, withTime = false) {
  return new Date(d).toLocaleString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

export function formatPrice(p: number) {
  return p === 0 ? "Miễn phí" : `${p.toLocaleString("vi-VN")}đ`;
}

// Ngày và tháng cho huy hiệu trên thẻ sự kiện
export function dayMonth(d: Date | string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "numeric",
  }).formatToParts(new Date(d));
  const day = parts.find((p) => p.type === "day")?.value ?? "";
  const month = parts.find((p) => p.type === "month")?.value ?? "";
  return { day, month: `Th${month}` };
}

// Giá trị cho ô datetime-local (giờ Việt Nam)
export function toInputValue(d: Date | string) {
  return new Date(d)
    .toLocaleString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh", hour12: false })
    .slice(0, 16)
    .replace(" ", "T");
}

export function googleCalendarUrl(e: {
  title: string;
  start: Date | string;
  end?: Date | string | null;
  location: string;
  description: string;
}) {
  const start = new Date(e.start);
  const end = e.end ? new Date(e.end) : new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: e.title,
    dates: `${fmt(start)}/${fmt(end)}`,
    details: e.description.slice(0, 500),
    location: e.location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function mapsUrl(location: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
}