import { ShieldCheck, Truck } from "lucide-react";
import { formatBDT } from "@/lib/utils";
import { LANDING_COPY } from "./copy";
import { ProductVisual } from "./ProductVisual";

export function HeroSection({ page, compact = false }) {
  const t = LANDING_COPY[page.language];
  const { content } = page;
  const savings = page.regularPrice - page.offerPrice;

  return (
    <section className={compact ? "px-5 pt-6 pb-5 @2xl:px-10 @2xl:py-10" : "px-5 pt-6 pb-8 @2xl:px-10 @2xl:py-12"}>
      <div className="grid items-center gap-6 @2xl:grid-cols-2 @2xl:gap-10">
        {/* Left copy column */}
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
            <span className="size-1.5 rounded-full bg-emerald-600" />
            {content.heroBadge}
          </span>
          <h1 className="mt-4 text-[26px] leading-[1.25] font-bold tracking-[-0.015em] text-ink @2xl:text-[34px]">
            {content.headline}
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-stone-text @2xl:text-base">
            {content.subheadline}
          </p>

          {/* Mobile-only image placement */}
          <div className="mt-6 @2xl:hidden">
            <ProductVisual caption={page.productName} imageUrl={page.heroImage} className="aspect-[4/3] w-full" />
          </div>

          {!compact ? (
            <>
              <div className="mt-5 flex items-end justify-between gap-4 rounded-lg border border-line bg-recessed px-4 py-3.5">
                <div>
                  <p className="text-xs text-muted">{t.regularPrice}</p>
                  <p className="text-[15px] text-muted line-through tabular-nums">{formatBDT(page.regularPrice)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-medium text-emerald-800">{t.offerPrice}</p>
                  <p className="text-[28px] leading-none font-bold text-ink tabular-nums">
                    {formatBDT(page.offerPrice)}
                  </p>
                </div>
              </div>
              {savings > 0 ? (
                <p className="mt-2 text-center text-[13px] font-medium text-emerald-800 @2xl:text-left">
                  {page.offerText} · {t.save} {formatBDT(savings)}
                </p>
              ) : null}

              <a
                href="#order-form"
                className="mt-5 flex h-12 w-full items-center justify-center rounded-md bg-[var(--page-accent,#065F46)] text-base font-semibold text-white shadow-micro transition-opacity duration-150 hover:opacity-95 active:scale-[0.99]"
              >
                {content.ctaLabel}
              </a>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-stone-text">
                <span className="flex items-center justify-center gap-1.5 rounded-md border border-line py-2">
                  <Truck className="size-3.5" strokeWidth={1.75} /> {t.cod.split("—")[0].trim()}
                </span>
                <span className="flex items-center justify-center gap-1.5 rounded-md border border-line py-2">
                  <ShieldCheck className="size-3.5" strokeWidth={1.75} /> {t.inStock}: {page.stock}
                </span>
              </div>
            </>
          ) : null}
        </div>

        {/* Tablet / PC image column */}
        <div className="hidden @2xl:block">
          <ProductVisual caption={page.productName} imageUrl={page.heroImage} className="aspect-[4/3] w-full" />
        </div>
      </div>
    </section>
  );
}
