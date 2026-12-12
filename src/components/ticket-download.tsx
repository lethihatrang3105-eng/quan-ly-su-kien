"use client";

import { useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Download } from "lucide-react";

type Props = { title: string; when: string; location: string; name: string; code: string };

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number, max: number) {
  const out: string[] = [];
  let line = "";
  for (const w of text.split(/\s+/)) {
    const test = line ? `${line} ${w}` : w;
    if (line && ctx.measureText(test).width > maxW) {
      out.push(line);
      line = w;
    } else line = test;
  }
  if (line) out.push(line);
  return out.slice(0, max);
}

export function TicketDownload({ title, when, location, name, code }: Props) {
  const qr = useRef<HTMLCanvasElement>(null);

  function save() {
    if (!qr.current) return;
    const W = 900, H = 1320;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d")!;
    const font = "system-ui, -apple-system, sans-serif";

    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.roundRect(40, 40, W - 80, H - 80, 40);
    ctx.fill();

    const g = ctx.createLinearGradient(40, 0, W - 40, 0);
    g.addColorStop(0, "#4f46e5");
    g.addColorStop(1, "#c026d3");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(40, 40, W - 80, 260, [40, 40, 0, 0]);
    ctx.fill();

    ctx.fillStyle = "#fff";
    ctx.font = `bold 48px ${font}`;
    wrapLines(ctx, title, W - 160, 3).forEach((l, i) => ctx.fillText(l, 80, 130 + i * 60));

    let y = 370;
    ctx.fillStyle = "#334155";
    ctx.font = `34px ${font}`;
    ctx.fillText(when, 80, y);
    y += 56;
    wrapLines(ctx, location, W - 160, 2).forEach((l) => {
      ctx.fillText(l, 80, y);
      y += 44;
    });

    y = Math.max(y + 30, 540);
    ctx.fillStyle = "#64748b";
    ctx.font = `28px ${font}`;
    ctx.fillText("Người tham dự", 80, y);
    ctx.fillStyle = "#0f172a";
    ctx.font = `bold 44px ${font}`;
    ctx.fillText(wrapLines(ctx, name, W - 160, 1)[0] ?? "", 80, y + 52);

    ctx.fillStyle = "#fff";
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect((W - 480) / 2, 710, 480, 480, 24);
    ctx.fill();
    ctx.stroke();
    ctx.drawImage(qr.current, (W - 420) / 2, 740, 420, 420);

    ctx.textAlign = "center";
    ctx.fillStyle = "#334155";
    ctx.font = `32px ui-monospace, monospace`;
    ctx.fillText(code, W / 2, 1230);
    ctx.fillStyle = "#94a3b8";
    ctx.font = `26px ${font}`;
    ctx.fillText("EventHub, đưa mã QR này cho ban tổ chức để check-in", W / 2, 1270);

    c.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ve-${code}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  }

  return (
    <>
      <div className="hidden">
        <QRCodeCanvas ref={qr} value={code} size={420} />
      </div>
      <button
        type="button"
        onClick={save}
        className="flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:underline"
      >
        <Download className="h-3.5 w-3.5" />
        Tải vé về máy
      </button>
    </>
  );
}