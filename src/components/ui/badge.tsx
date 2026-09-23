import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Badge({
  className,
  tone = "muted",
  children,
}: {
  className?: string;
  tone?: "muted" | "accent" | "hp" | "thirst" | "hunger";
  children: ReactNode;
}) {
  const tones = {
    muted: "text-muted shadow-[var(--shadow-border)]",
    accent: "bg-accent text-accent-fg",
    hp: "text-hp shadow-[var(--shadow-border)]",
    thirst: "text-thirst shadow-[var(--shadow-border)]",
    hunger: "text-hunger shadow-[var(--shadow-border)]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium tracking-wide",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
