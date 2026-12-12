"use client";
import { useState } from "react";

export function CategorySelect({ options, initial, className }: { options: string[]; initial: string; className: string }) {
  const [value, setValue] = useState(initial);
  return (
    <div className="space-y-2">
      <select name={value === "__new" ? undefined : "category"} value={value} onChange={(e) => setValue(e.target.value)} className={className}>
        {options.map((o) => <option key={o}>{o}</option>)}
        <option value="__new">+ Thêm danh mục mới</option>
      </select>
      {value === "__new" && <input name="category" required placeholder="Tên danh mục mới" className={className} />}
    </div>
  );
}