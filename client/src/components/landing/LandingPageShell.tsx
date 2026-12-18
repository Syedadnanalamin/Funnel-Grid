import type { ReactNode } from "react";
import { ShieldCheck } from "lucide-react";
import type { LandingPage } from "@/types/landingPage";
import { cn } from "@/lib/utils";
import { HeroSection } from "./HeroSection";
import { PainPointsSection } from "./PainPointsSection";
import { BenefitsSection } from "./BenefitsSection";
import { GallerySection } from "./GallerySection";
import { ReviewSlider } from "./ReviewSlider";
import { OfferBoxSection } from "./OfferBoxSection";
import { CodOrderForm } from "./CodOrderForm";
import { StickyCtaBar } from "./StickyCtaBar";

interface LandingPageShellProps {
  page: LandingPage;
  /** Rendered inside the dashboard builder preview frame. */
  preview?: boolean;
  /** Extra tracking / script slot (e.g. Meta Pixel provider) */
  tracking?: ReactNode;
  className?: string;
}

/**
 * Single wrapper around every public COD landing page.
 *
 * TODO (Meta Pixel / CAPI): mount the Pixel provider here — e.g. render a
 * <MetaPixel pixelId={page.metaPixelId} /> via the `tracking` slot and fire
 * PageView / InitiateCheckout / Purchase events — without touching any section.
 */
export function LandingPageShell({ page, preview = false, tracking, className }: LandingPageShellProps) {
  return (
    <div
      data-page-id={page.id}
      data-page-slug={page.slug}
      lang={page.language}
      className={cn("relative bg-surface font-bangla text-ink", className)}
    >
      {tracking}
      <HeroSection page={page} />
      <PainPointsSection page={page} />
      <BenefitsSection page={page} />
      <GallerySection page={page} />
      <ReviewSlider page={page} />
      <OfferBoxSection page={page} />
      <CodOrderForm page={page} preview={preview} />
      <footer className={cn("border-t border-line px-5 pt-6 text-center text-xs text-muted", preview ? "pb-6" : "pb-24 sm:pb-8")}>
        <p className="flex items-center justify-center gap-1.5">
          <ShieldCheck className="size-3.5" strokeWidth={1.75} />
          {page.content.guaranteeText}
        </p>
        <p className="mt-2 tabular-nums">WhatsApp: {page.whatsappNumber}</p>
      </footer>
      <StickyCtaBar page={page} contained={preview} />
    </div>
  );
}
