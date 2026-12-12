"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Heart } from "lucide-react";
import { toggleFavoriteAction } from "@/app/favorites/actions";

const cls =
  "flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50";

export function FavoriteButton({ eventId, initial, loggedIn }: { eventId: number; initial: boolean; loggedIn: boolean }) {
  const [saved, setSaved] = useState(initial);
  const [pending, start] = useTransition();

  if (!loggedIn) {
    return (
      <Link href={`/login?next=/events/${eventId}`} className={cls}>
        <Heart className="h-4 w-4" />
        Lưu sự kiện
      </Link>
    );
  }

  return (
    <button
      disabled={pending}
      aria-pressed={saved}
      onClick={() =>
        start(async () => {
          const r = await toggleFavoriteAction(eventId);
          if (r !== null) setSaved(r);
        })
      }
      className={cls}
    >
      <Heart className={`h-4 w-4 ${saved ? "fill-fuchsia-600 text-fuchsia-600" : ""}`} />
      {saved ? "Đã lưu" : "Lưu sự kiện"}
    </button>
  );
}