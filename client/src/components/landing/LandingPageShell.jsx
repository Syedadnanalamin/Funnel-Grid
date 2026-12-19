import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { HeroSection } from "./HeroSection";
import { CtaBannerSection } from "./CtaBannerSection";
import { PainPointsSection } from "./PainPointsSection";
import { BenefitsSection } from "./BenefitsSection";
import { GallerySection } from "./GallerySection";
import { ReviewSlider } from "./ReviewSlider";
import { OfferBoxSection } from "./OfferBoxSection";
import { CodOrderForm } from "./CodOrderForm";
import { StickyCtaBar } from "./StickyCtaBar";
import { MetaPixelTracker } from "./MetaPixelTracker";
const DEFAULT_SECTION_ORDER = [
    "hero",
    "pain_points",
    "benefits",
    "photo_grid",
    "reviews",
    "offer_box",
    "order_form",
];
const FONT_CLASS = {
    bangla: "font-bangla",
    sans: "font-sans",
    body: "font-body",
};
/**
 * Single wrapper around every public COD landing page.
 *
 * TODO (Meta Pixel / CAPI): mount the Pixel provider here — e.g. render a
 * <MetaPixel pixelId={page.metaPixelId} /> via the `tracking` slot and fire
 * PageView / InitiateCheckout / Purchase events — without touching any section.
 */
export function LandingPageShell({ page, preview = false, tracking, className }) {
    const order = page.sectionOrder && page.sectionOrder.length > 0 ? page.sectionOrder : DEFAULT_SECTION_ORDER;
    const accentColor = page.theme?.accentColor || "#065F46";
    const fontClass = FONT_CLASS[page.theme?.fontFamily ?? "bangla"];
    const hasSeparateCta = order.includes("cta");
    function renderSection(section) {
        switch (section) {
            case "hero":
                return <HeroSection key="hero" page={page} compact={hasSeparateCta}/>;
            case "cta":
                return <CtaBannerSection key="cta" page={page}/>;
            case "pain_points":
                return <PainPointsSection key="pain_points" page={page}/>;
            case "benefits":
                return <BenefitsSection key="benefits" page={page}/>;
            case "photo_grid":
                return <GallerySection key="photo_grid" page={page}/>;
            case "reviews":
                return <ReviewSlider key="reviews" page={page}/>;
            case "offer_box":
                return <OfferBoxSection key="offer_box" page={page}/>;
            case "order_form":
                return <CodOrderForm key="order_form" page={page} preview={preview}/>;
        }
    }
    return (<div data-page-id={page.id} data-page-slug={page.slug} lang={page.language} style={{ "--page-accent": accentColor }} className={cn("@container relative bg-surface text-ink", fontClass, className)}>
      {!preview && page.tracking?.pixelId ? <MetaPixelTracker page={page}/> : null}
      {tracking}
      {order.map(renderSection)}
      <footer className={cn("border-t border-line px-5 pt-6 text-center text-xs text-muted", preview ? "pb-6" : "pb-24 sm:pb-8")}>
        <p className="flex items-center justify-center gap-1.5">
          <ShieldCheck className="size-3.5" strokeWidth={1.75}/>
          {page.content.guaranteeText}
        </p>
        <p className="mt-2 tabular-nums">WhatsApp: {page.whatsappNumber}</p>
      </footer>
      <StickyCtaBar page={page} contained={preview}/>
    </div>);
}
