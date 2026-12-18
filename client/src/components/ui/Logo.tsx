import Link from "next/link";
import { APP_NAME } from "@/lib/config";
import { cn } from "@/lib/utils";

/** Logo mark: stacked page blocks with an emerald "flow" bar. */
export function LogoMark({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <span
      className={cn(
        "relative inline-flex size-7 items-center justify-center rounded-md",
        inverted ? "bg-white" : "bg-ink",
        className,
      )}
      aria-hidden
    >
      <svg viewBox="0 0 20 20" className="size-4" fill="none">
        <rect x="3" y="3" width="14" height="4" rx="1" fill={inverted ? "#11181C" : "#FFFFFF"} />
        <rect x="3" y="9" width="9" height="3" rx="1" fill={inverted ? "#11181C" : "#FFFFFF"} opacity="0.7" />
        <rect x="3" y="14" width="14" height="3" rx="1" fill="#10B981" />
      </svg>
    </span>
  );
}

export function Logo({
  href = "/",
  inverted = false,
  className,
  badge,
}: {
  href?: string;
  inverted?: boolean;
  className?: string;
  badge?: string;
}) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark inverted={inverted} />
      <span className={cn("text-[15px] font-semibold tracking-[-0.02em]", inverted ? "text-white" : "text-ink")}>
        {APP_NAME}
      </span>
      {badge ? (
        <span className="rounded border border-line-strong px-1.5 py-px text-[10px] font-semibold tracking-[0.08em] text-stone-text">
          {badge}
        </span>
      ) : null}
    </Link>
  );
}
