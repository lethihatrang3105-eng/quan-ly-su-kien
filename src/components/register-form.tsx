"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { CheckCircle2, Clock, Copy, Loader2, LogIn, Plus, X } from "lucide-react";
import { Qr } from "@/components/qr";
import { SessionPicker, type SessionItem } from "@/components/session-picker";
import { joinWaitlistAction, leaveWaitlistAction, registerAction } from "@/app/actions";

type TypeRow = { id: number; name: string; price: number; remaining: number };
type Ticket = { code: string; guest: boolean; paid: boolean; price: number };
type Bank = { id: string; account: string; name: string } | null;

const MAX_TICKETS = 5;
const input =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500";
const vnd = (n: number) => `${n.toLocaleString("vi-VN")}đ`;

function PaymentPanel({ tickets, bank }: { tickets: Ticket[]; bank: Bank }) {
  const unpaid = tickets.filter((t) => !t.paid);
  const [copied, setCopied] = useState("");
  if (unpaid.length === 0) return null;

  const amount = unpaid.reduce((s, t) => s + t.price, 0);
  // Nội dung chuyển khoản: mã của vé đầu tiên, bỏ dấu gạch để ngân hàng không cắt mất
  const content = unpaid[0].code.replace(/[^A-Za-z0-9]/g, "");
  const qr = bank
    ? `https://img.vietqr.io/image/${bank.id}-${bank.account}-compact2.png?amount=${amount}&addInfo=${content}&accountName=${encodeURIComponent(bank.name)}`
    : null;

  async function copy(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      setTimeout(() => setCopied(""), 1500);
    } catch {
      // trình duyệt không cho sao chép
    }
  }

  const row = "flex items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-sm";

  return (
    <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left">
      <p className="flex items-center gap-2 font-semibold text-amber-900">
        <Clock className="h-5 w-5" />
        Chờ thanh toán {vnd(amount)}
      </p>

      {qr && (
        <div className="mx-auto w-fit rounded-lg bg-white p-2 shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="Mã QR chuyển khoản" className="h-56 w-56 object-contain" />
        </div>
      )}

      <div className="space-y-1.5">
        {bank && (
          <>
            <p className={row}><span className="text-slate-500">Ngân hàng</span><b>{bank.id}</b></p>
            <p className={row}><span className="text-slate-500">Số tài khoản</span><b>{bank.account}</b></p>
            <p className={row}><span className="text-slate-500">Chủ tài khoản</span><b>{bank.name}</b></p>
          </>
        )}
        <p className={row}><span className="text-slate-500">Số tiền</span><b>{vnd(amount)}</b></p>
        <p className={row}>
          <span className="text-slate-500">Nội dung</span>
          <span className="flex items-center gap-2">
            <b className="font-mono">{content}</b>
            <button type="button" onClick={() => copy("c", content)} aria-label="Sao chép nội dung" className="text-indigo-600">
              {copied === "c" ? "Đã chép" : <Copy className="h-4 w-4" />}
            </button>
          </span>
        </p>
      </div>

      {!bank && (
        <p className="text-sm text-amber-900">Ban tổ chức chưa cấu hình tài khoản nhận tiền, hãy liên hệ trực tiếp để thanh toán.</p>
      )}
      <p className="text-xs text-amber-900/80">
        Hãy chuyển đúng số tiền và nội dung. Vé sẽ được ban tổ chức xác nhận sau khi nhận tiền.
      </p>
    </div>
  );
}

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
  bank = null,
  price = 0,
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
  bank?: Bank;
  price?: number;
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
  const unit = selected?.price ?? price;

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
    const allPaid = tickets.every((t) => t.paid);
    return (
      <div className="space-y-4">
        <PaymentPanel tickets={tickets} bank={bank} />
        <div className="space-y-4 rounded-xl border border-green-200 bg-green-50 p-5 text-center">
          <p className="flex items-center justify-center gap-2 font-semibold text-green-700">
            <CheckCircle2 className="h-5 w-5" />
            {allPaid ? `Bạn có ${tickets.length} vé cho sự kiện này` : `Đã giữ chỗ ${tickets.length} vé`}
          </p>
          {tickets.some((t) => t.paid) ? (
  <div className="space-y-2">
    <div className="mx-auto w-fit rounded-lg bg-white p-3"><Qr value={tickets.find((t) => t.paid)!.code} size={150} /></div>
    {tickets.filter((t) => t.paid).map((t) => <p key={t.code} className="font-mono text-xs">{t.code}</p>)}
  </div>
) : (
  <p className="text-sm text-slate-600">Mã vào cửa sẽ hiện sau khi ban tổ chức xác nhận đã nhận tiền.</p>
)}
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
          <span>{t.price === 0 ? "Miễn phí" : vnd(t.price)}</span>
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
        <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
          Tổng tiền: <b>{vnd(unit * count)}</b>. Bước tiếp theo sẽ hiện mã thanh toán.
        </p>
      )}
      {needSession && <p className="text-sm text-amber-700">Hãy chọn ngày và ca tham dự.</p>}
      {currentSession && buyable < 1 && <p className="text-sm text-red-600">Ca này đã hết chỗ, hãy chọn ca khác.</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        disabled={pending || count < 1 || needSession || count > buyable}
        onClick={() =>
          start(async () => {
            setError(null);
            const res = await registerAction(eventId, typeId, guests, !hasSelf, sessionId);
            if (res.ok) {
              const selfFirst = !hasSelf;
              const paid = unit === 0;
              setTickets([
                ...tickets,
                ...res.codes.map((code, i) => ({ code, guest: !(selfFirst && i === 0), paid, price: unit })),
              ]);
              setGuests([]);
              setAdding(false);
            } else setError(res.error);
          })
        }
        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
      >
        {pending && <Loader2 className="h-5 w-5 animate-spin" />}
        {pending ? "Đang xử lý..." : unit > 0 ? "Đăng ký và lấy mã thanh toán" : count > 1 ? `Đăng ký ${count} vé` : "Đăng ký tham dự"}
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