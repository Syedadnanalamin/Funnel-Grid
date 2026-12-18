import { cn, percent } from "@/lib/utils";

interface ProgressMeterProps {
  label?: string;
  used: number;
  total: number;
  tone?: "brand" | "ink";
  size?: "sm" | "md";
  showValue?: boolean;
  className?: string;
  /** dark = rendered on a dark surface */
  dark?: boolean;
}

export function ProgressMeter({
  label,
  used,
  total,
  tone = "brand",
  size = "md",
  showValue = true,
  className,
  dark = false,
}: ProgressMeterProps) {
  const value = percent(used, total);
  const nearLimit = value >= 90;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label || showValue ? (
        <div className="flex items-center justify-between text-xs">
          {label ? <span className={dark ? "text-white/70" : "text-stone-text"}>{label}</span> : <span />}
          {showValue ? (
            <span className={cn("font-medium tabular-nums", dark ? "text-white" : "text-ink")}>
              {used} <span className={dark ? "text-white/50" : "text-muted"}>/ {total}</span>
            </span>
          ) : null}
        </div>
      ) : null}
      <div
        className={cn(
          "w-full overflow-hidden rounded-full",
          size === "sm" ? "h-1" : "h-1.5",
          dark ? "bg-white/10" : "bg-recessed",
        )}
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-500",
            nearLimit ? "bg-amber-500" : tone === "brand" ? "bg-brand" : dark ? "bg-white" : "bg-ink",
          )}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}
