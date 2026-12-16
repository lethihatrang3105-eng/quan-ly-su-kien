import { Fragment } from "react";

type Block = { kind: "h" | "sub" | "p" | "en" | "ul"; text?: string; items?: string[] };

function inline(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.length > 4 && part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i} className="font-semibold text-slate-900">{part.slice(2, -2)}</strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

// Dòng ngắn viết hoa toàn bộ được coi là tiêu đề phụ
const isShout = (l: string) => l.length < 90 && l === l.toUpperCase() && l !== l.toLowerCase();

export function RichText({ text }: { text: string }) {
  const blocks: Block[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("## ")) {
      blocks.push({ kind: "h", text: line.slice(3) });
    } else if (/^[-•·]\s+/.test(line)) {
      const item = line.replace(/^[-•·]\s+/, "");
      const last = blocks[blocks.length - 1];
      if (last?.kind === "ul") last.items!.push(item);
      else blocks.push({ kind: "ul", items: [item] });
    } else if (line.startsWith("> ")) {
      blocks.push({ kind: "en", text: line.slice(2) });
    } else if (isShout(line)) {
      blocks.push({ kind: "sub", text: line });
    } else {
      blocks.push({ kind: "p", text: line });
    }
  }

  return (
    <div className="space-y-3 text-[15px] leading-relaxed text-slate-600">
      {blocks.map((b, i) => {
        if (b.kind === "h")
          return (
            <h3 key={i} className="!mt-7 rounded-md bg-slate-900 px-4 py-2.5 text-center text-sm font-bold uppercase tracking-wide text-white first:!mt-0">
              {b.text}
            </h3>
          );
        if (b.kind === "sub")
          return <p key={i} className="!mt-5 font-bold text-slate-900">{b.text}</p>;
        if (b.kind === "en")
          return <p key={i} className="italic text-slate-500">{inline(b.text!)}</p>;
        if (b.kind === "ul")
          return (
            <ul key={i} className="space-y-1.5">
              {b.items!.map((it, j) => (
                <li key={j} className="flex gap-2.5">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                  <span>{inline(it)}</span>
                </li>
              ))}
            </ul>
          );
        return <p key={i}>{inline(b.text!)}</p>;
      })}
    </div>
  );
}