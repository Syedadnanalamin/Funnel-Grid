import { BadgeCheck, Gift } from "lucide-react";
import { formatBDT } from "@/lib/utils";
import { LANDING_COPY } from "./copy";

export function OfferBoxSection({ page }) {
  const t = LANDING_COPY[page.language];
  const { content } = page;
  return (
    <section className="border-t border-line px-5 py-8 @2xl:px-10 @2xl:py-12">
      <div className="overflow-hidden rounded-lg border-2 border-dashed border-emerald-700/40 bg-emerald-50/60">
        <div className="flex items-center gap-2 bg-[var(--page-accent,#065F46)] px-4 py-2.5 text-[15px] font-semibold text-white @2xl:px-6">
          <Gift className="size-4" strokeWidth={1.75} />
          {content.offerTitle}
        </div>
        <div className="grid items-center gap-5 p-4 @2xl:grid-cols-[1.3fr_0.7fr] @2xl:p-6">
          <ul className="space-y-2">
            {content.offerPoints.map((point) => (
              <li key={point} className="flex items-start gap-2 text-[15px] text-ink">
                <BadgeCheck className="mt-0.5 size-[18px] shrink-0 text-emerald-700" strokeWidth={1.75} />
                {point}
              </li>
            ))}
          </ul>
          <div className="border-t border-emerald-700/15 pt-4 text-center @2xl:border-t-0 @2xl:border-l @2xl:pt-0 @2xl:pl-6">
            <div className="flex items-baseline justify-center gap-3">
              <span className="text-base text-muted line-through tabular-nums">{formatBDT(page.regularPrice)}</span>
              <span className="text-3xl font-bold text-emerald-800 tabular-nums">{formatBDT(page.offerPrice)}</span>
            </div>
            <p className="mt-1.5 text-xs text-stone-text">{t.cod}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
