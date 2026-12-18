"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { ImagePlus, Info, Lock, Monitor, Smartphone, Sparkles, Upload, X } from "lucide-react";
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

interface UploadedImage {
  id: string;
  name: string;
  sizeKb: number;
  url: string;
}

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_GALLERY = 4;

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

  // Image uploads (local preview only — upload to cloud storage when backend is wired)
  const [heroImage, setHeroImage] = useState<UploadedImage | null>(null);
  const [galleryImages, setGalleryImages] = useState<UploadedImage[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [draggingHero, setDraggingHero] = useState(false);
  const heroInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const createdUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = createdUrlsRef.current;
    return () => {
      for (const url of urls) URL.revokeObjectURL(url);
    };
  }, []);

  function toUploadedImage(file: File): UploadedImage | null {
    if (!file.type.startsWith("image/")) {
      setUploadError("Please select a valid image file (PNG, JPG, or WebP).");
      return null;
    }
    if (file.size > MAX_FILE_BYTES) {
      setUploadError(`"${file.name}" exceeds the 5MB limit.`);
      return null;
    }
    const url = URL.createObjectURL(file);
    createdUrlsRef.current.push(url);
    return {
      id: `${file.name}-${file.size}-${createdUrlsRef.current.length}`,
      name: file.name,
      sizeKb: Math.max(1, Math.round(file.size / 1024)),
      url,
    };
  }

  function handleHeroFile(file: File | undefined) {
    if (!file) return;
    setUploadError(null);
    const uploaded = toUploadedImage(file);
    if (!uploaded) return;
    if (heroImage) URL.revokeObjectURL(heroImage.url);
    setHeroImage(uploaded);
  }

  function handleHeroInputChange(event: ChangeEvent<HTMLInputElement>) {
    handleHeroFile(event.target.files?.[0]);
    event.target.value = "";
  }

  function handleHeroDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDraggingHero(false);
    handleHeroFile(event.dataTransfer.files?.[0]);
  }

  function removeHeroImage() {
    if (heroImage) URL.revokeObjectURL(heroImage.url);
    setHeroImage(null);
  }

  function handleGalleryInputChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;

    setUploadError(null);
    const remaining = MAX_GALLERY - galleryImages.length;
    if (remaining <= 0) {
      setUploadError(`You can upload up to ${MAX_GALLERY} gallery images.`);
      return;
    }

    const next: UploadedImage[] = [];
    for (const file of files.slice(0, remaining)) {
      const uploaded = toUploadedImage(file);
      if (uploaded) next.push(uploaded);
    }
    if (next.length > 0) {
      setGalleryImages((prev) => [...prev, ...next]);
    }
  }

  function removeGalleryImage(id: string) {
    setGalleryImages((prev) => {
      const target = prev.find((img) => img.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((img) => img.id !== id);
    });
  }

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
      heroImage: heroImage?.url,
      galleryImages: galleryImages.map((img) => img.url),
    }),
    [
      productName,
      description,
      regularPrice,
      offerPrice,
      offerText,
      deliveryInside,
      deliveryOutside,
      language,
      slug,
      heroImage,
      galleryImages,
    ],
  );

  function handleGeneratePreview() {
    // TODO: call generatePageWithAi(...) once POST /api/v1/client/pages/generate-ai is wired.
    setGeneratedNotice(true);
  }

  function handleSave(mode: "draft" | "publish") {
    // TODO: upload heroImage / galleryImages to storage (R2/S3/Cloudinary) & POST /api/v1/client/pages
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
                Fill in your product details and upload photos to preview a conversion-ready COD layout.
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

            {/* Group 2: Product images */}
            <div className="space-y-4 border-t border-line pt-6">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold tracking-[0.06em] text-muted uppercase">Product Images</p>
                <span className="text-[11px] text-muted tabular-nums">
                  {(heroImage ? 1 : 0) + galleryImages.length} / {1 + MAX_GALLERY} uploaded
                </span>
              </div>

              {uploadError ? (
                <p className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {uploadError}
                </p>
              ) : null}

              {/* Hero image dropzone */}
              <Field
                label="Hero / Main Product Image"
                hint="Recommended 4:3 or 1:1 (PNG, JPG, WebP up to 5MB). Previewed live on the right."
              >
                <input
                  ref={heroInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleHeroInputChange}
                  className="hidden"
                />
                {heroImage ? (
                  <div className="flex items-center gap-3 rounded-lg border border-line bg-[#FAF9F7] p-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={heroImage.url}
                      alt={heroImage.name}
                      className="size-16 shrink-0 rounded-md border border-line object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-ink">{heroImage.name}</p>
                      <p className="mt-0.5 text-xs text-muted tabular-nums">{heroImage.sizeKb} KB · Hero image</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Button variant="secondary" size="sm" onClick={() => heroInputRef.current?.click()}>
                        Replace
                      </Button>
                      <button
                        type="button"
                        onClick={removeHeroImage}
                        aria-label="Remove hero image"
                        className="inline-flex size-8 items-center justify-center rounded-md text-muted transition-colors hover:bg-recessed hover:text-rose-600"
                      >
                        <X className="size-4" strokeWidth={1.75} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => heroInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        heroInputRef.current?.click();
                      }
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDraggingHero(true);
                    }}
                    onDragLeave={() => setDraggingHero(false)}
                    onDrop={handleHeroDrop}
                    className={cn(
                      "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-4 py-6 text-center transition-colors duration-150",
                      draggingHero
                        ? "border-brand bg-brand-tint/60"
                        : "border-line-strong bg-[#FAF9F7] hover:border-zinc-400 hover:bg-recessed/70",
                    )}
                  >
                    <span className="flex size-9 items-center justify-center rounded-md border border-line bg-surface text-stone-text shadow-micro">
                      <Upload className="size-4" strokeWidth={1.75} />
                    </span>
                    <div>
                      <p className="text-[13px] font-medium text-ink">
                        Click to upload <span className="font-normal text-stone-text">or drag and drop</span>
                      </p>
                      <p className="mt-0.5 text-xs text-muted">PNG, JPG or WebP · Max 5MB</p>
                    </div>
                  </div>
                )}
              </Field>

              {/* Gallery images (up to 4) */}
              <Field
                label={`Gallery Images (Up to ${MAX_GALLERY})`}
                hint="Shown in the product gallery section of your landing page."
              >
                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleGalleryInputChange}
                  className="hidden"
                />
                <div className="grid grid-cols-4 gap-2.5">
                  {galleryImages.map((img) => (
                    <div
                      key={img.id}
                      className="group relative aspect-square overflow-hidden rounded-md border border-line bg-recessed"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img.url} alt={img.name} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeGalleryImage(img.id)}
                        aria-label={`Remove ${img.name}`}
                        className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-ink/80 text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 hover:bg-ink"
                      >
                        <X className="size-3.5" strokeWidth={2} />
                      </button>
                    </div>
                  ))}
                  {galleryImages.length < MAX_GALLERY ? (
                    <button
                      type="button"
                      onClick={() => galleryInputRef.current?.click()}
                      className="flex aspect-square flex-col items-center justify-center gap-1 rounded-md border border-dashed border-line-strong bg-[#FAF9F7] text-stone-text transition-colors duration-150 hover:border-zinc-400 hover:bg-recessed/70 hover:text-ink"
                    >
                      <ImagePlus className="size-4" strokeWidth={1.75} />
                      <span className="text-[11px] font-medium">Add</span>
                    </button>
                  ) : null}
                </div>
              </Field>
            </div>

            {/* Group 3: Pricing & offer */}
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

            {/* Group 4: Delivery fees */}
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
