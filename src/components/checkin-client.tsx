"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { AlertTriangle, Camera, CameraOff, CheckCircle2, XCircle } from "lucide-react";
import { checkInAction } from "@/app/actions";

type Result = Awaited<ReturnType<typeof checkInAction>>;

export function CheckinClient({ eventId }: { eventId: number }) {
  const [result, setResult] = useState<Result | null>(null);
  const [manual, setManual] = useState("");
  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const last = useRef({ code: "", at: 0 });
  const scannerRef = useRef<import("html5-qrcode").Html5Qrcode | null>(null);

  function submit(code: string) {
    startTransition(async () => {
      setResult(await checkInAction(eventId, code));
    });
  }

  useEffect(() => {
    if (!scanning) return;
    let cancelled = false;

    (async () => {
      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        if (cancelled) return;
        const scanner = new Html5Qrcode("qr-reader");
        scannerRef.current = scanner;
        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 240, height: 240 } },
          (text) => {
            const now = Date.now();
            // Bỏ qua nếu vừa quét cùng một mã trong 4 giây
            if (text === last.current.code && now - last.current.at < 4000) return;
            last.current = { code: text, at: now };
            submit(text);
          },
          () => {},
        );
        if (cancelled) {
          await scanner.stop().catch(() => {});
        }
      } catch {
        setCameraError(
          "Không mở được camera. Hãy cho phép trình duyệt dùng camera, hoặc nhập mã thủ công.",
        );
        setScanning(false);
      }
    })();

    return () => {
      cancelled = true;
      const s = scannerRef.current;
      scannerRef.current = null;
      if (s) s.stop().then(() => s.clear()).catch(() => {});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scanning]);

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
        {scanning ? (
          <>
            <div id="qr-reader" className="overflow-hidden rounded-xl bg-black" />
            <button
              onClick={() => setScanning(false)}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 py-2.5 text-sm font-medium hover:bg-slate-50"
            >
              <CameraOff className="h-4 w-4" />
              Tắt camera
            </button>
          </>
        ) : (
          <button
            onClick={() => {
              setCameraError(null);
              setScanning(true);
            }}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 py-3 font-medium text-white hover:bg-indigo-700"
          >
            <Camera className="h-5 w-5" />
            Bật camera quét QR
          </button>
        )}
        {cameraError && <p className="text-sm text-red-600">{cameraError}</p>}

        <div className="flex items-center gap-3 text-xs text-slate-400">
          <div className="h-px flex-1 bg-slate-200" />
          hoặc nhập mã vé
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (manual.trim()) {
              submit(manual);
              setManual("");
            }
          }}
          className="flex gap-2"
        >
          <input
            value={manual}
            onChange={(e) => setManual(e.target.value)}
            placeholder="EVT1-XXXXXXXXXXXX"
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-mono text-sm uppercase outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
          />
          <button
            disabled={pending}
            className="rounded-lg bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-60"
          >
            Check-in
          </button>
        </form>
      </div>

      {result?.status === "ok" && (
        <div className="flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 p-5 text-green-800">
          <CheckCircle2 className="h-6 w-6 shrink-0" />
          <div>
            <p className="font-semibold">Check-in thành công</p>
           <p>{result.name}{result.ticket ? ` (${result.ticket})` : ""}</p>
                       {result.session && <p className="text-sm">Suất: {result.session}</p>}
          </div>
        </div>
      )}
      {result?.status === "already" && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-800">
          <AlertTriangle className="h-6 w-6 shrink-0" />
          <div>
            <p className="font-semibold">Vé này đã được check-in</p>
            <p>
              {result.name} · lúc {result.at}
            </p>
                        {result.session && <p className="text-sm">Suất: {result.session}</p>}
          </div>
        </div>
      )}
      {result?.status === "invalid" && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-800">
          <XCircle className="h-6 w-6 shrink-0" />
          <div>
            <p className="font-semibold">Mã không hợp lệ</p>
            <p>Mã này không tồn tại hoặc không thuộc sự kiện này.</p>
          </div>
        </div>
      )}
    </div>
  );
}