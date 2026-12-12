import {
  Briefcase,
  CalendarDays,
  Cpu,
  GraduationCap,
  Music,
  Trophy,
  type LucideIcon,
} from "lucide-react";

export function categoryMeta(name: string): { icon: LucideIcon; color: string } {
  const n = name.toLowerCase();

  if (n.includes("công nghệ") || n.includes("tech")) {
    return { icon: Cpu, color: "bg-sky-100 text-sky-700" };
  }
  if (n.includes("nhạc") || n.includes("music")) {
    return { icon: Music, color: "bg-fuchsia-100 text-fuchsia-700" };
  }
  if (n.includes("thể thao")) {
    return { icon: Trophy, color: "bg-amber-100 text-amber-700" };
  }
  if (n.includes("nghề nghiệp") || n.includes("việc làm")) {
    return { icon: Briefcase, color: "bg-emerald-100 text-emerald-700" };
  }
  if (n.includes("học thuật") || n.includes("kỹ năng") || n.includes("hội thảo")) {
    return { icon: GraduationCap, color: "bg-violet-100 text-violet-700" };
  }
  return { icon: CalendarDays, color: "bg-slate-100 text-slate-700" };
}