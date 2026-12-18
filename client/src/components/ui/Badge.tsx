import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types/order";
import type { PageStatus } from "@/types/landingPage";
import type { ClientStatus } from "@/types/user";

export type Tone = "emerald" | "amber" | "rose" | "stone" | "sky" | "ink";

const toneStyles: Record<Tone, { wrap: string; dot: string }> = {
  emerald: { wrap: "border-emerald-200 bg-emerald-50 text-emerald-800", dot: "bg-emerald-600" },
  amber: { wrap: "border-amber-200 bg-amber-50 text-amber-800", dot: "bg-amber-500" },
  rose: { wrap: "border-rose-200 bg-rose-50 text-rose-700", dot: "bg-rose-500" },
  stone: { wrap: "border-line bg-recessed text-stone-text", dot: "bg-stone-400" },
  sky: { wrap: "border-sky-200 bg-sky-50 text-sky-800", dot: "bg-sky-600" },
  ink: { wrap: "border-ink bg-ink text-white", dot: "bg-white" },
};

export function Badge({
  tone = "stone",
  dot = true,
  children,
  className,
}: {
  tone?: Tone;
  dot?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const styles = toneStyles[tone];
  return (
    <span
      className={cn(
        "inline-flex h-[22px] items-center gap-1.5 rounded-full border px-2 text-xs font-medium whitespace-nowrap",
        styles.wrap,
        className,
      )}
    >
      {dot ? <span className={cn("size-1.5 rounded-full", styles.dot)} aria-hidden /> : null}
      {children}
    </span>
  );
}

const orderStatusMap: Record<OrderStatus, { tone: Tone; label: string }> = {
  incomplete: { tone: "stone", label: "Incomplete" },
  pending: { tone: "amber", label: "Pending" },
  confirmed: { tone: "emerald", label: "Confirmed" },
  shipped: { tone: "sky", label: "Shipped" },
  cancelled: { tone: "rose", label: "Cancelled" },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { tone, label } = orderStatusMap[status];
  return <Badge tone={tone}>{label}</Badge>;
}

const pageStatusMap: Record<PageStatus, { tone: Tone; label: string }> = {
  active: { tone: "emerald", label: "Live" },
  paused: { tone: "amber", label: "Paused" },
  draft: { tone: "stone", label: "Draft" },
};

export function PageStatusBadge({ status }: { status: PageStatus }) {
  const { tone, label } = pageStatusMap[status];
  return <Badge tone={tone}>{label}</Badge>;
}

const clientStatusMap: Record<ClientStatus, { tone: Tone; label: string }> = {
  active: { tone: "emerald", label: "Active" },
  expiring: { tone: "amber", label: "Expiring" },
  expired: { tone: "rose", label: "Expired" },
  suspended: { tone: "stone", label: "Suspended" },
};

export function ClientStatusBadge({ status }: { status: ClientStatus }) {
  const { tone, label } = clientStatusMap[status];
  return <Badge tone={tone}>{label}</Badge>;
}
