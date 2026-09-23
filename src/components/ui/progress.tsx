import { cn } from "@/lib/utils";

export function Meter({
  value,
  max = 100,
  tone = "accent",
  className,
}: {
  value: number;
  max?: number;
  tone?: "hp" | "mp" | "hunger" | "thirst" | "xp" | "accent";
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  const fill = {
    hp: "bg-hp",
    mp: "bg-mp",
    hunger: "bg-hunger",
    thirst: "bg-thirst",
    xp: "bg-xp",
    accent: "bg-accent",
  }[tone];
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-inset", className)}>
      <div className={cn("h-full rounded-full transition-[width] duration-200", fill)} style={{ width: `${pct}%` }} />
    </div>
  );
}
