import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  label: string;
  value: ReactNode;
  delta?: string;
  deltaTone?: "positive" | "negative" | "neutral";
  footnote?: string;
  className?: string;
}

export function KpiCard({
  label,
  value,
  delta,
  deltaTone = "neutral",
  footnote,
  className,
}: KpiCardProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-line bg-surface p-5 shadow-micro transition-[border-color] duration-150 hover:border-zinc-300",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13px] font-medium text-stone-text">{label}</p>
        {delta ? (
          <span
            className={cn(
              "text-xs font-medium tabular-nums",
              deltaTone === "positive" && "text-emerald-700",
              deltaTone === "negative" && "text-rose-600",
              deltaTone === "neutral" && "text-muted",
            )}
          >
            {delta}
          </span>
        ) : null}
      </div>
      <p className="mt-2.5 text-[28px] leading-none font-semibold tracking-[-0.03em] text-ink tabular-nums">
        {value}
      </p>
      {footnote ? <p className="mt-2 text-xs text-muted">{footnote}</p> : null}
    </div>
  );
}
