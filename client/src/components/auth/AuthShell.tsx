import type { ReactNode } from "react";
import { Check, ShoppingBag, Truck } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { APP_NAME } from "@/lib/config";

interface AuthShellProps {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}

const valuePoints = [
  "Generate a Bangla or English COD landing page in under two minutes",
  "Capture incomplete leads before customers drop off",
  "Push confirmed orders to Steadfast with one click",
];

const previewOrders = [
  { id: "PF-10248", name: "Nusrat J.", area: "Mirpur 10", total: "৳2,240", status: "Pending", tone: "bg-amber-400" },
  { id: "PF-10247", name: "Tanvir A.", area: "Agrabad", total: "৳1,210", status: "Confirmed", tone: "bg-emerald-400" },
  { id: "PF-10246", name: "Sabrina I.", area: "Zindabazar", total: "৳1,210", status: "Shipped", tone: "bg-sky-400" },
];

/** Split-screen auth layout: form card on the left, dark editorial panel on the right. */
export function AuthShell({ title, description, children, footer }: AuthShellProps) {
  return (
    <div className="grid min-h-screen bg-surface lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      {/* Form side */}
      <div className="flex flex-col px-6 py-8 sm:px-10 lg:px-16">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-[380px]">
            <h1 className="text-[26px] font-semibold tracking-[-0.03em] text-ink">{title}</h1>
            <p className="mt-2 text-sm leading-relaxed text-stone-text">{description}</p>
            <div className="mt-8">{children}</div>
            <div className="mt-8 border-t border-line pt-6 text-[13px] text-stone-text">{footer}</div>
          </div>
        </div>
        <p className="text-xs text-muted">
          © {APP_NAME}. Built for Bangladeshi F-commerce sellers.
        </p>
      </div>

      {/* Editorial side */}
      <aside className="bg-grid-dark relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-14">
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1 text-xs text-white/70">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            1,240 orders captured today across {APP_NAME}
          </span>
          <h2 className="mt-8 max-w-md text-[34px] leading-[1.12] font-semibold tracking-[-0.035em] text-white">
            Your product. One page. Every order accounted for.
          </h2>
          <ul className="mt-8 space-y-3.5">
            {valuePoints.map((point) => (
              <li key={point} className="flex items-start gap-3 text-[15px] text-white/75">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-emerald-400/40 text-emerald-300">
                  <Check className="size-3" strokeWidth={2.25} />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        {/* Order dashboard preview strip */}
        <div className="relative mt-12 rounded-lg border border-white/10 bg-[#161E23]">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div className="flex items-center gap-2 text-[13px] font-medium text-white">
              <ShoppingBag className="size-4 text-white/60" strokeWidth={1.75} />
              Recent orders
            </div>
            <span className="text-xs text-white/50 tabular-nums">Today · 29 orders</span>
          </div>
          <ul className="divide-y divide-white/[0.06]">
            {previewOrders.map((order) => (
              <li key={order.id} className="flex items-center gap-4 px-4 py-3 text-[13px]">
                <span className="w-20 font-medium text-white/50 tabular-nums">{order.id}</span>
                <span className="flex-1 text-white">
                  {order.name} <span className="text-white/40">· {order.area}</span>
                </span>
                <span className="text-white tabular-nums">{order.total}</span>
                <span className="flex w-24 items-center justify-end gap-1.5 text-xs text-white/60">
                  <span className={`size-1.5 rounded-full ${order.tone}`} />
                  {order.status}
                </span>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2 border-t border-white/10 px-4 py-3 text-xs text-white/50">
            <Truck className="size-3.5" strokeWidth={1.75} />
            3 orders queued for Steadfast pickup
          </div>
        </div>
      </aside>
    </div>
  );
}
