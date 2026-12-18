import { BadgeCheck, Gift } from "lucide-react";
import type { LandingPage } from "@/types/landingPage";
import { formatBDT } from "@/lib/utils";
import { LANDING_COPY } from "./copy";

export function OfferBoxSection({ page }: { page: LandingPage }) {
  const t = LANDING_COPY[page.language];
  const { content } = page;
  return (
    <section className="border-t border-line px-5 py-8">
      <div className="overflow-hidden rounded-lg border-2 border-dashed border-emerald-700/40 bg-emerald-50/60">
        <div className="flex items-center gap-2 bg-[var(--page-accent,#065F46)] px-4 py-2.5 text-[15px] font-semibold text-white">
          <Gift className="size-4" strokeWidth={1.75} />
          {content.offerTitle}
        </div>
        <div className="p-4">
          <ul className="space-y-2">
            {content.offerPoints.map((point) => (
              <li key={point} className="flex items-start gap-2 text-[15px] text-ink">
                <BadgeCheck className="mt-0.5 size-[18px] shrink-0 text-emerald-700" strokeWidth={1.75} />
                {point}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-baseline justify-center gap-3 border-t border-emerald-700/15 pt-4">
            <span className="text-base text-muted line-through tabular-nums">{formatBDT(page.regularPrice)}</span>
            <span className="text-3xl font-bold text-emerald-800 tabular-nums">{formatBDT(page.offerPrice)}</span>
          </div>
          <p className="mt-1 text-center text-xs text-stone-text">{t.cod}</p>
        </div>
      </div>
    </section>
  );
}
