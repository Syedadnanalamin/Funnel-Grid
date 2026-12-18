"use client";

import { Phone } from "lucide-react";
import type { LandingPage } from "@/types/landingPage";
import { cn, formatBDT } from "@/lib/utils";
import { LANDING_COPY } from "./copy";

/** Mobile bottom CTA. `contained` keeps it inside a preview frame instead of the viewport. */
export function StickyCtaBar({ page, contained = false }: { page: LandingPage; contained?: boolean }) {
  const t = LANDING_COPY[page.language];

  function scrollToForm() {
    document.getElementById("order-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div
      className={cn(
        "z-40 border-t border-line bg-surface px-4 py-3 shadow-[0_-4px_16px_rgba(17,24,28,0.06)]",
        contained ? "sticky bottom-0" : "fixed inset-x-0 bottom-0 sm:hidden",
      )}
    >
      <div className="mx-auto flex max-w-xl items-center gap-3">
        <a
          href={`tel:${page.whatsappNumber.replace(/[^\d]/g, "")}`}
          aria-label={t.call}
          className="flex size-11 shrink-0 items-center justify-center rounded-md border border-line text-ink"
        >
          <Phone className="size-[18px]" strokeWidth={1.75} />
        </a>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-xs text-muted line-through tabular-nums">{formatBDT(page.regularPrice)}</p>
          <p className="text-lg font-bold text-ink tabular-nums">{formatBDT(page.offerPrice)}</p>
        </div>
        <button
          type="button"
          onClick={scrollToForm}
          className="h-11 rounded-md bg-[var(--page-accent,#065F46)] px-5 text-[15px] font-semibold text-white transition-opacity hover:opacity-95 active:scale-[0.98]"
        >
          {page.content.ctaLabel}
        </button>
      </div>
    </div>
  );
}
