"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

const messages: Record<string, string> = {
  new: "Đã tạo sự kiện thành công.",
  edit: "Đã lưu thay đổi.",
  dup: "Sự kiện này vừa được tạo rồi, không tạo thêm bản trùng.",
};

export function SavedNotice() {
  const kind = useSearchParams().get("saved");
  const [text, setText] = useState("");

  useEffect(() => {
    if (kind && messages[kind]) {
      setText(messages[kind]);
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, [kind]);

  useEffect(() => {
    if (!text) return;
    const t = setTimeout(() => setText(""), 6000);
    return () => clearTimeout(t);
  }, [text]);

  if (!text) return null;
  return (
    <div role="status" className="fixed left-1/2 top-20 z-50 flex -translate-x-1/2 items-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-medium text-white shadow-xl">
      <CheckCircle2 className="h-5 w-5" />
      {text}
    </div>
  );
}