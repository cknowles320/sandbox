import { cn } from "@/lib/cn";

const VARIANT_CLASSES: Record<string, string> = {
  notStarted: "bg-red-500/20 text-red-400 border-red-500/40",
  inProgress: "bg-amber-500/20 text-amber-400 border-amber-500/40",
  done: "bg-emerald-500/20 text-emerald-400 border-emerald-500/40",
  neutral: "bg-zinc-500/20 text-zinc-300 border-zinc-500/40",
  critical: "bg-red-600/20 text-red-400 border-red-600/40",
  high: "bg-orange-500/20 text-orange-400 border-orange-500/40",
  medium: "bg-amber-500/20 text-amber-400 border-amber-500/40",
  low: "bg-sky-500/20 text-sky-400 border-sky-500/40",
};

export function Badge({
  children,
  variant = "neutral",
}: {
  children: React.ReactNode;
  variant?: keyof typeof VARIANT_CLASSES;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        VARIANT_CLASSES[variant],
      )}
    >
      {children}
    </span>
  );
}
