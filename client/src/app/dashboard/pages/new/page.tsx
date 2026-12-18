"use client";

import { useMemo, useState } from "react";
import { Info, Lock, Monitor, Smartphone, Sparkles } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Field, Input, PrefixInput, Textarea } from "@/components/ui/Input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Badge } from "@/components/ui/Badge";
import { LandingPageShell } from "@/components/landing/LandingPageShell";
import { MOCK_USAGE, SAMPLE_GENERATED_PAGE } from "@/lib/mockData";
import { cn, slugify } from "@/lib/utils";
import type { LandingPage, PageLanguage } from "@/types/landingPage";

type Viewport = "mobile" | "desktop";

export default function NewPageBuilderPage() {
  const [productName, setProductName] = useState(SAMPLE_GENERATED_PAGE.productName);
  const [description, setDescription] = useState(SAMPLE_GENERATED_PAGE.description);
  const [regularPrice, setRegularPrice] = useState(String(SAMPLE_GENERATED_PAGE.regularPrice));
  const [offerPrice, setOfferPrice] = useState(String(SAMPLE_GENERATED_PAGE.offerPrice));
  const [offerText, setOfferText] = useState(SAMPLE_GENERATED_PAGE.offerText);
  const [deliveryInside, setDeliveryInside] = useState(String(SAMPLE_GENERATED_PAGE.deliveryInsideDhaka));
  const [deliveryOutside, setDeliveryOutside] = useState(String(SAMPLE_GENERATED_PAGE.deliveryOutsideDhaka));
  const [language, setLanguage] = useState<PageLanguage>(SAMPLE_GENERATED_PAGE.language);
  const [slug, setSlug] = useState(SAMPLE_GENERATED_PAGE.slug);
  const [viewport, setViewport] = useState<Viewport>("mobile");
  const [generatedNotice, setGeneratedNotice] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const creditsLeft = MOCK_USAGE.aiGenLimit - MOCK_USAGE.aiGenUsed;

  const previewPage: LandingPage = useMemo(
    () => ({
      ...SAMPLE_GENERATED_PAGE,
      language,
      slug: slug || "sample-product",
      productName: productName || SAMPLE_GENERATED_PAGE.productName,
      description: description || SAMPLE_GENERATED_PAGE.description,
      regularPrice: Number(regularPrice) || 0,
      offerPrice: Number(offerPrice) || 0,
      offerText: offerText || SAMPLE_GENERATED_PAGE.offerText,
      deliveryInsideDhaka: Number(deliveryInside) || 0,
      deliveryOutsideDhaka: Number(deliveryOutside) || 0,
    }),
    [productName, description, regularPrice, offerPrice, offerText, deliveryInside, deliveryOutside, language, slug],
  );

  function handleGeneratePreview() {
    // TODO: call generatePageWithAi(...) once POST /api/v1/client/pages/generate-ai is wired.
    setGeneratedNotice(true);
  }

  function handleSave(mode: "draft" | "publish") {
    // TODO: call POST /api/v1/client/pages
    setActionNotice(
      mode === "draft"
        ? "Draft save is a UI placeholder — connect POST /api/v1/client/pages to persist."
        : "Publish is a UI placeholder — connect POST /api/v1/client/pages to go live.",
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col lg:h-screen">
      {/* Slim builder top bar */}
      <header className="sticky top-14 z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line bg-surface px-4 sm:px-6 lg:top-0">
        <div className="flex min-w-0 items-center gap-3">
          <Breadcrumbs
            items={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "My Pages", href: "/dashboard/pages" },
              { label: "New Page" },
            ]}
          />
          <Badge tone="emerald" className="hidden sm:inline-flex tabular-nums">
            {creditsLeft} of {MOCK_USAGE.aiGenLimit} AI credits left
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => handleSave("draft")}>
            Save Draft
          </Button>
          <Button variant="brand" size="sm" onClick={() => handleSave("publish")}>
            Publish
          </Button>
        </div>
      </header>

      {actionNotice ? (
        <div className="flex items-center justify-between gap-3 border-b border-line bg-recessed px-4 py-2 text-xs text-stone-text sm:px-6">
          <span className="inline-flex items-center gap-2">
            <Info className="size-3.5 text-brand" strokeWidth={1.75} />
            {actionNotice}
          </span>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            className="font-medium text-ink hover:underline"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {/* Split-screen builder: 42% form / 58% preview */}
      <div className="grid flex-1 overflow-hidden lg:grid-cols-[42%_58%]">
        {/* Left form panel */}
        <section className="overflow-y-auto border-b border-line bg-surface p-5 sm:p-6 lg:border-r lg:border-b-0">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-lg font-semibold text-ink">AI Page Generator</h1>
              <p className="mt-0.5 text-[13px] text-stone-text">
                Fill in your product details to preview a conversion-ready COD layout.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-6">
            {/* Group 1: Product details */}
            <div className="space-y-4">
              <p className="text-[11px] font-semibold tracking-[0.06em] text-muted uppercase">Product Details</p>
              <Field label="Product Name" htmlFor="gen-product-name">
                <Input
                  id="gen-product-name"
                  value={productName}
                  onChange={(e) => {
                    setProductName(e.target.value);
                    if (!slug) setSlug(slugify(e.target.value));
                  }}
                  placeholder="e.g. Sundarban Raw Honey (1kg)"
                />
              </Field>
              <Field label="Short Description" htmlFor="gen-description">
                <Textarea
                  id="gen-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Key ingredients, materials, warranty, or what makes it different..."
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Page Language">
                  <SegmentedControl<PageLanguage>
                    fullWidth
                    value={language}
                    onChange={setLanguage}
                    ariaLabel="Page language"
                    options={[
                      { value: "bn", label: "BN (Bangla)" },
                      { value: "en", label: "EN (English)" },
                    ]}
                  />
                </Field>
                <Field label="URL Slug" htmlFor="gen-slug">
                  <PrefixInput
                    id="gen-slug"
                    prefix="/p/"
                    value={slug}
                    onChange={(e) => setSlug(slugify(e.target.value))}
                    placeholder="sundarban-honey"
                  />
                </Field>
              </div>
            </div>

            {/* Group 2: Pricing & offer */}
            <div className="space-y-4 border-t border-line pt-6">
              <p className="text-[11px] font-semibold tracking-[0.06em] text-muted uppercase">Pricing &amp; Offer</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Regular Price" htmlFor="gen-regular">
                  <PrefixInput
                    id="gen-regular"
                    prefix="৳"
                    type="number"
                    min={0}
                    value={regularPrice}
                    onChange={(e) => setRegularPrice(e.target.value)}
                  />
                </Field>
                <Field label="Offer Price" htmlFor="gen-offer">
                  <PrefixInput
                    id="gen-offer"
                    prefix="৳"
                    type="number"
                    min={0}
                    value={offerPrice}
                    onChange={(e) => setOfferPrice(e.target.value)}
                  />
                </Field>
              </div>
              <Field label="Offer Text" htmlFor="gen-offer-text">
                <Input
                  id="gen-offer-text"
                  value={offerText}
                  onChange={(e) => setOfferText(e.target.value)}
                  placeholder="e.g. Today only: 25% off"
                />
              </Field>
            </div>

            {/* Group 3: Delivery fees */}
            <div className="space-y-4 border-t border-line pt-6">
              <p className="text-[11px] font-semibold tracking-[0.06em] text-muted uppercase">Delivery Fees</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Inside Dhaka" htmlFor="gen-dhaka">
                  <PrefixInput
                    id="gen-dhaka"
                    prefix="৳"
                    type="number"
                    min={0}
                    value={deliveryInside}
                    onChange={(e) => setDeliveryInside(e.target.value)}
                  />
                </Field>
                <Field label="Outside Dhaka" htmlFor="gen-outside">
                  <PrefixInput
                    id="gen-outside"
                    prefix="৳"
                    type="number"
                    min={0}
                    value={deliveryOutside}
                    onChange={(e) => setDeliveryOutside(e.target.value)}
                  />
                </Field>
              </div>
            </div>

            {/* Generate CTA + stub notice */}
            <div className="space-y-3 border-t border-line pt-6">
              <Button variant="brand" size="lg" className="w-full" onClick={handleGeneratePreview}>
                <Sparkles className="size-4" strokeWidth={1.75} />
                Generate Layout Preview
              </Button>
              {generatedNotice ? (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-md border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs leading-relaxed text-amber-900"
                >
                  <Info className="mt-0.5 size-3.5 shrink-0 text-amber-700" strokeWidth={1.75} />
                  <span>AI backend not connected yet — displaying sample layout</span>
                </div>
              ) : null}
            </div>
          </div>
        </section>

        {/* Right preview canvas */}
        <section className="bg-dotted flex flex-col overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-line bg-surface/80 px-4 py-2.5 backdrop-blur-[2px]">
            <span className="text-xs font-medium text-stone-text">Live Layout Preview</span>
            <SegmentedControl<Viewport>
              size="sm"
              value={viewport}
              onChange={setViewport}
              ariaLabel="Preview viewport"
              options={[
                {
                  value: "mobile",
                  label: (
                    <span className="inline-flex items-center gap-1.5">
                      <Smartphone className="size-3.5" strokeWidth={1.75} />
                      Mobile
                    </span>
                  ),
                },
                {
                  value: "desktop",
                  label: (
                    <span className="inline-flex items-center gap-1.5">
                      <Monitor className="size-3.5" strokeWidth={1.75} />
                      Desktop
                    </span>
                  ),
                },
              ]}
            />
          </div>

          <div className="flex flex-1 items-start justify-center overflow-y-auto p-5 sm:p-8">
            <div
              className={cn(
                "w-full overflow-hidden rounded-[14px] border border-zinc-300 bg-surface shadow-pop transition-[max-width] duration-200",
                viewport === "mobile" ? "max-w-[390px]" : "max-w-[680px]",
              )}
            >
              {/* Hardware / browser top bar */}
              <div className="flex items-center gap-2 border-b border-line bg-recessed px-3.5 py-2">
                <span className="flex gap-1.5">
                  <span className="size-2 rounded-full bg-line-strong" />
                  <span className="size-2 rounded-full bg-line-strong" />
                  <span className="size-2 rounded-full bg-line-strong" />
                </span>
                <div className="mx-auto flex h-6 max-w-[240px] flex-1 items-center justify-center gap-1 rounded border border-line bg-surface px-2 text-[11px] text-muted">
                  <Lock className="size-3" strokeWidth={1.75} />
                  <span className="truncate">/p/{previewPage.slug}</span>
                </div>
              </div>
              <div className="max-h-[70vh] overflow-y-auto">
                <LandingPageShell page={previewPage} preview />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
