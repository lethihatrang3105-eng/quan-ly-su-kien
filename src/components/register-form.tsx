"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { CheckCircle2, Clock, Loader2, LogIn, Plus, X } from "lucide-react";
import { Qr } from "@/components/qr";
import { SessionPicker, type SessionItem } from "@/components/session-picker";
import { joinWaitlistAction, leaveWaitlistAction, registerAction } from "@/app/actions";

type TypeRow = { id: number; name: string; price: number; remaining: number };
type Ticket = { code: string; guest: boolean };

const MAX_TICKETS = 5;
const input =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500";

export function RegisterForm({
  eventId,
  full,
  loggedIn,
  existing,
  types = [],
  sessions = [],
  seatsLeft,
  waiting,
  position,
}: {
  eventId: number;
  full: boolean;
  loggedIn: boolean;
  existing: Ticket[];
  types?: TypeRow[];
  sessions?: SessionItem[];
  seatsLeft: number;
  waiting: boolean;
  position: number | null;
}) {
  const [tickets, setTickets] = useState<Ticket[]>(existing);
  const [typeId, setTypeId] = useState<number | null>(types.find((t) => t.remaining > 0)?.id ?? null);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [guests, setGuests] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);
  const [wait, setWait] = useState({ waiting, position });
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const next = encodeURIComponent(`/events/${eventId}`);

  const hasSelf = tickets.some((t) => !t.guest);
  const selected = types.find((t) => t.id === typeId);
  const currentSession = sessions.find((s) => s.id === sessionId);
  const needSession = sessions.length > 0 && !currentSession;
  const typeLeft = types.length ? Math.max(0, selected?.remaining ?? 0) : Infinity;
  const sessionLeft = currentSession ? (currentSession.remaining ?? Infinity) : Infinity;
  const canBuy = Math.max(0, Math.min(MAX_TICKETS - tickets.length, seatsLeft, typeLeft));
  const buyable = Math.max(0, Math.min(canBuy, sessionLeft));
  const guestLimit = buyable - (hasSelf ? 0 : 1);
  const count = (hasSelf ? 0 : 1) + guests.length;
  const unit = selected?.price ?? 0;

  if (!loggedIn) {
    return (
      <div className="space-y-3 rounded-xl bg-slate-50 p-5 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
          <LogIn className="h-5 w-5" />
        </div>
        <p className="font-medium text-slate-800">Đăng nhập để đăng ký tham dự</p>
        <Link href={`/login?next=${next}`} className="block rounded-lg bg-indigo-600 py-3 font-medium text-white hover:bg-indigo-700">
          Đăng nhập
        </Link>
        <Link href={`/register?next=${next}`} className="block rounded-lg border border-slate-300 bg-white py-3 text-sm font-medium hover:bg-slate-50">
          Tạo tài khoản mới
        </Link>
      </div>
    );
  }

  // Đã có vé và chưa bấm đăng ký thêm
  if (tickets.length > 0 && !adding) {
    return (
      <div className="space-y-4 rounded-xl border border-green-200 bg-green-50 p-5 text-center">
        <p className="flex items-center justify-center gap-2 font-semibold text-green-700">
          <CheckCircle2 className="h-5 w-5" />
          Bạn có {tickets.length} vé cho sự kiện này
        </p>
        <div className="mx-auto w-fit rounded-lg bg-white p-3 shadow-sm">
          <Qr value={tickets[0].code} size={150} />
        </div>
        <ul className="space-y-0.5 font-mono text-xs text-slate-700">
          {tickets.map((t) => (
            <li key={t.code}>{t.code}</li>
          ))}
        </ul>
        <Link href="/my-tickets" className="block text-sm font-medium text-indigo-600 hover:underline">
          Xem và tải vé trong &quot;Vé của tôi&quot;
        </Link>
        {guestLimit >= 1 && !full && (
          <button
            onClick={() => setAdding(true)}
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 text-sm font-medium hover:bg-slate-50"
          >
            Đăng ký thêm vé cho bạn bè
          </button>
        )}
      </div>
    );
  }

  // Hết chỗ: danh sách chờ
  if (full || canBuy < 1) {
    if (wait.waiting) {
      return (
        <div className="space-y-3 rounded-xl bg-sky-50 p-5 text-center">
          <p className="flex items-center justify-center gap-2 font-semibold text-sky-800">
            <Clock className="h-5 w-5" />
            Bạn đang trong danh sách chờ{wait.position ? `, vị trí số ${wait.position}` : ""}
          </p>
          <p className="text-sm text-sky-800/80">Khi có người hủy vé, bạn sẽ được báo qua chuông và email.</p>
          <button
            disabled={pending}
            onClick={() =>
              start(async () => {
                await leaveWaitlistAction(eventId);
                setWait({ waiting: false, position: null });
              })
            }
            className="text-sm text-red-600 hover:underline disabled:opacity-60"
          >
            Rời danh sách chờ
          </button>
        </div>
      );
    }
    return (
      <div className="space-y-3">
        <p className="rounded-lg bg-red-50 p-4 text-center font-medium text-red-700">Sự kiện đã hết chỗ</p>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          disabled={pending}
          onClick={() =>
            start(async () => {
              setError(null);
              const res = await joinWaitlistAction(eventId);
              if (res.ok) setWait({ waiting: true, position: res.position });
              else setError(res.error);
            })
          }
          className="flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-indigo-600 font-medium text-indigo-600 hover:bg-indigo-50 disabled:opacity-60"
        >
          {pending && <Loader2 className="h-5 w-5 animate-spin" />}
          Vào danh sách chờ
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {sessions.length > 0 && <SessionPicker sessions={sessions} value={sessionId} onChange={setSessionId} />}

      {types.map((t) => (
        <label
          key={t.id}
          className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm ${
            typeId === t.id ? "border-indigo-600 bg-indigo-50" : "border-slate-200"
          } ${t.remaining <= 0 ? "opacity-50" : ""}`}
        >
          <input
            type="radio"
            name="ticket"
            checked={typeId === t.id}
            disabled={t.remaining <= 0}
            onChange={() => setTypeId(t.id)}
          />
          <span className="flex-1 font-medium">
            {t.name} (còn {Math.max(0, t.remaining)})
          </span>
          <span>{t.price === 0 ? "Miễn phí" : `${t.price.toLocaleString("vi-VN")}đ`}</span>
        </label>
      ))}

      {!hasSelf && <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">Vé của bạn</p>}

      {guests.map((g, i) => (
        <div key={i} className="flex gap-2">
          <input
            value={g}
            maxLength={80}
            onChange={(e) => setGuests(guests.map((x, j) => (j === i ? e.target.value : x)))}
            placeholder={`Họ tên người bạn thứ ${i + 1}`}
            className={input}
          />
          <button
            type="button"
            aria-label="Bỏ vé này"
            onClick={() => setGuests(guests.filter((_, j) => j !== i))}
            className="rounded-lg border border-slate-300 px-3 text-slate-500 hover:bg-slate-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}

      {guests.length < guestLimit && (
        <button
          type="button"
          onClick={() => setGuests([...guests, ""])}
          className="flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:underline"
        >
          <Plus className="h-4 w-4" />
          Thêm vé cho bạn bè
        </button>
      )}

      {unit > 0 && count > 0 && (
        <p className="text-sm text-slate-600">
          Tạm tính: {(unit * count).toLocaleString("vi-VN")}đ (thanh toán trực tiếp với ban tổ chức)
        </p>
      )}
      {needSession && <p className="text-sm text-amber-700">Hãy chọn ngày và giờ tham dự.</p>}
      {currentSession && buyable < 1 && <p className="text-sm text-red-600">Suất này đã hết chỗ, hãy chọn suất khác.</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        disabled={pending || count < 1 || needSession || count > buyable}
        onClick={() =>
          start(async () => {
            setError(null);
            const res = await registerAction(eventId, typeId, guests, !hasSelf, sessionId);
            if (res.ok) {
              const selfFirst = !hasSelf;
              setTickets([
                ...tickets,
                ...res.codes.map((code, i) => ({ code, guest: !(selfFirst && i === 0) })),
              ]);
              setGuests([]);
              setAdding(false);
            } else setError(res.error);
          })
        }
        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
      >
        {pending && <Loader2 className="h-5 w-5 animate-spin" />}
        {pending ? "Đang đăng ký..." : count > 1 ? `Đăng ký ${count} vé` : "Đăng ký tham dự"}
      </button>

      {adding && (
        <button
          type="button"
          onClick={() => {
            setAdding(false);
            setGuests([]);
            setError(null);
          }}
          className="w-full text-sm text-slate-500 hover:underline"
        >
          Quay lại
        </button>
      )}
    </div>
  );
}