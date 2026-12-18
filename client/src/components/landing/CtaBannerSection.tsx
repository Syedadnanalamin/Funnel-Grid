import { ArrowDown, Truck } from "lucide-react";
import type { LandingPage } from "@/types/landingPage";
import { formatBDT } from "@/lib/utils";
import { LANDING_COPY } from "./copy";

export function CtaBannerSection({ page }: { page: LandingPage }) {
  const t = LANDING_COPY[page.language];

  return (
    <section className="border-t border-line bg-[#FAF9F7] px-5 py-6">
      <div className="rounded-lg border border-line bg-surface p-4 text-center shadow-micro">
        <p className="text-xs font-medium text-stone-text">{page.offerText}</p>
        <div className="mt-1.5 flex items-baseline justify-center gap-2.5">
          <span className="text-sm text-muted line-through tabular-nums">{formatBDT(page.regularPrice)}</span>
          <span className="text-2xl font-bold text-ink tabular-nums">{formatBDT(page.offerPrice)}</span>
        </div>
        <a
          href="#order-form"
          className="mt-3.5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[var(--page-accent,#065F46)] px-5 text-[15px] font-semibold text-white shadow-micro transition-opacity duration-150 hover:opacity-95 active:scale-[0.99]"
        >
          {page.content.ctaLabel}
          <ArrowDown className="size-4" strokeWidth={2} />
        </a>
        <p className="mt-2.5 inline-flex items-center justify-center gap-1.5 text-xs text-muted">
          <Truck className="size-3.5" strokeWidth={1.75} />
          {t.cod}
        </p>
      </div>
    </section>
  );
}
