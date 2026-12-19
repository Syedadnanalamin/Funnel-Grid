import { ArrowDown, Truck } from "lucide-react";
import { formatBDT } from "@/lib/utils";
import { LANDING_COPY } from "./copy";

export function CtaBannerSection({ page }) {
  const t = LANDING_COPY[page.language];

  return (
    <section className="border-t border-line bg-[#FAF9F7] px-5 py-6 @2xl:px-10 @2xl:py-8">
      <div className="flex flex-col items-center justify-between gap-4 rounded-lg border border-line bg-surface p-4 text-center shadow-micro @2xl:flex-row @2xl:px-6 @2xl:py-5 @2xl:text-left">
        <div>
          <p className="text-xs font-medium text-stone-text">{page.offerText}</p>
          <div className="mt-1 flex items-baseline justify-center gap-2.5 @2xl:justify-start">
            <span className="text-sm text-muted line-through tabular-nums">{formatBDT(page.regularPrice)}</span>
            <span className="text-2xl font-bold text-ink tabular-nums @2xl:text-3xl">
              {formatBDT(page.offerPrice)}
            </span>
          </div>
          <p className="mt-1.5 inline-flex items-center justify-center gap-1.5 text-xs text-muted @2xl:justify-start">
            <Truck className="size-3.5" strokeWidth={1.75} />
            {t.cod}
          </p>
        </div>
        <a
          href="#order-form"
          className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-md bg-[var(--page-accent,#065F46)] px-6 text-[15px] font-semibold text-white shadow-micro transition-opacity duration-150 hover:opacity-95 active:scale-[0.99] @2xl:w-auto @2xl:min-w-[220px]"
        >
          {page.content.ctaLabel}
          <ArrowDown className="size-4" strokeWidth={2} />
        </a>
      </div>
    </section>
  );
}
