"use client";

import { useState } from "react";

// Ảnh đại diện: cắt vuông 512px. Ảnh bìa: thu nhỏ tối đa 1600px.
async function prepare(file: File, square: boolean): Promise<Blob> {
  const img = await createImageBitmap(file);
  let sx = 0, sy = 0, sw = img.width, sh = img.height, w: number, h: number;
  if (square) {
    const s = Math.min(img.width, img.height);
    sx = (img.width - s) / 2;
    sy = (img.height - s) / 2;
    sw = sh = s;
    w = h = 512;
  } else {
    const k = Math.min(1, 1600 / img.width);
    w = Math.round(img.width * k);
    h = Math.round(img.height * k);
  }
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Lỗi ảnh"))), "image/jpeg", 0.85),
  );
}

export function ImagePicker({
  name,
  label,
  initial,
  square,
}: {
  name: string;
  label: string;
  initial: string;
  square: boolean;
}) {
  const [url, setUrl] = useState(initial);
  const [status, setStatus] = useState("");

  async function pick(file: File) {
    setStatus("Đang tải ảnh lên...");
    try {
      const body = new FormData();
      body.append("file", await prepare(file, square), "image.jpg");
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setUrl(data.url);
      setStatus("Đã chọn ảnh. Bấm Lưu ảnh để áp dụng.");
    } catch {
      setStatus("Không tải được ảnh, hãy thử ảnh JPG hoặc PNG khác.");
    }
  }

  return (
    <div>
      <p className="text-sm font-medium text-slate-700">{label}</p>
      <div className="mt-2 flex flex-wrap items-center gap-4">
        <div
          className={`overflow-hidden bg-slate-100 ${square ? "h-20 w-20 rounded-2xl" : "h-24 w-52 rounded-xl"}`}
        >
          {url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt={label} className="h-full w-full object-cover" />
          )}
        </div>
        <div className="space-y-2">
          <input
            type="file"
            accept="image/*"
            onChange={(e) => e.target.files?.[0] && pick(e.target.files[0])}
            className="block text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:font-medium file:text-indigo-700"
          />
          {url && (
            <button type="button" onClick={() => setUrl("")} className="text-sm text-red-600">
              Gỡ ảnh
            </button>
          )}
        </div>
      </div>
      <input type="hidden" name={name} value={url} />
      {status && <p className="mt-1 text-xs text-slate-500">{status}</p>}
    </div>
  );
}