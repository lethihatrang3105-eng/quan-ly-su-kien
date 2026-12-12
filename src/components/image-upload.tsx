"use client";

import { useState } from "react";

// Thu nhỏ ảnh ngay trên trình duyệt trước khi tải lên
async function shrink(file: File): Promise<Blob> {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / img.width, 1600 / img.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Lỗi ảnh"))), "image/jpeg", 0.82),
  );
}

export function ImageUpload({ initial }: { initial: string }) {
  const [url, setUrl] = useState(initial);
  const [status, setStatus] = useState("");

  async function upload(file: File) {
    setStatus("Đang tải ảnh lên, chờ một chút...");
    try {
      const body = new FormData();
      body.append("file", await shrink(file), "cover.jpg");
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setUrl(data.url);
      setStatus("Đã tải ảnh lên.");
    } catch {
      setStatus("Không tải được ảnh, hãy thử ảnh khác (JPG hoặc PNG).");
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-700">Ảnh bìa</label>
      {url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="Ảnh bìa" className="h-44 w-full rounded-lg object-cover" />
      )}
      <input
        type="file"
        accept="image/*"
        onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
        className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:font-medium file:text-indigo-700"
      />
      <input
        name="image_url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="Hoặc dán link ảnh https://..."
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
      />
      <p className="text-xs text-slate-500">{status || "Nên dùng ảnh ngang, tỉ lệ khoảng 16:9."}</p>
    </div>
  );
}