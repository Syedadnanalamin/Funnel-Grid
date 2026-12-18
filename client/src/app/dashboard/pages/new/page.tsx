"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  ExternalLink,
  GripVertical,
  ImagePlus,
  LayoutTemplate,
  Loader2,
  Lock,
  Monitor,
  Palette,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { Breadcrumbs } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Field, Input, PrefixInput, Textarea } from "@/components/ui/Input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Badge } from "@/components/ui/Badge";
import { LandingPageShell } from "@/components/landing/LandingPageShell";
import { SAMPLE_GENERATED_PAGE } from "@/lib/mockData";
import { createLandingPage, generatePageWithAi } from "@/lib/actions/pages.actions";
import { getClientUsage } from "@/lib/actions/billing.actions";
import { ApiError } from "@/lib/core/apiClient";
import {
  ACCENT_PRESETS,
  ALL_SECTIONS,
  FONT_PRESETS,
  LAYOUT_TEMPLATES,
  SECTION_META,
} from "@/lib/layoutTemplates";
import { cn, slugify } from "@/lib/utils";
import type {
  LandingPage,
  LandingPageContent,
  LayoutTemplateId,
  PageFontId,
  PageLanguage,
  SectionType,
} from "@/types/landingPage";

type Viewport = "mobile" | "desktop";
type BuilderStep = "setup" | "reorder" | "customize";

interface UploadedImage {
  id: string;
  name: string;
  sizeKb: number;
  url: string;
}

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_GALLERY = 4;

export default function NewPageBuilderPage() {
  // Active builder step
  const [step, setStep] = useState<BuilderStep>("setup");

  // Step 1: Layout + Product Info
  const [layoutId, setLayoutId] = useState<LayoutTemplateId>("classic");
  const [sectionOrder, setSectionOrder] = useState<SectionType[]>(LAYOUT_TEMPLATES[0].sections);
  const [productName, setProductName] = useState(SAMPLE_GENERATED_PAGE.productName);
  const [description, setDescription] = useState(SAMPLE_GENERATED_PAGE.description);
  const [regularPrice, setRegularPrice] = useState(String(SAMPLE_GENERATED_PAGE.regularPrice));
  const [offerPrice, setOfferPrice] = useState(String(SAMPLE_GENERATED_PAGE.offerPrice));
  const [offerText, setOfferText] = useState(SAMPLE_GENERATED_PAGE.offerText);
  const [deliveryInside, setDeliveryInside] = useState(String(SAMPLE_GENERATED_PAGE.deliveryInsideDhaka));
  const [deliveryOutside, setDeliveryOutside] = useState(String(SAMPLE_GENERATED_PAGE.deliveryOutsideDhaka));
  const [language, setLanguage] = useState<PageLanguage>(SAMPLE_GENERATED_PAGE.language);
  const [slug, setSlug] = useState(SAMPLE_GENERATED_PAGE.slug);
  const [slugTouched, setSlugTouched] = useState(false);

  // Editable AI-generated content
  const [content, setContent] = useState<LandingPageContent>(SAMPLE_GENERATED_PAGE.content);

  // Step 3: Theme customization
  const [accentColor, setAccentColor] = useState("#065F46");
  const [fontFamily, setFontFamily] = useState<PageFontId>("bangla");

  // Drag & drop state
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Preview + API state
  const [viewport, setViewport] = useState<Viewport>("mobile");
  const [aiQuota, setAiQuota] = useState({ used: 0, limit: 3 });
  const [generating, setGenerating] = useState(false);
  const [savingMode, setSavingMode] = useState<"draft" | "publish" | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiSuccess, setAiSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedPage, setSavedPage] = useState<LandingPage | null>(null);

  // Image uploads (local preview only)
  const [heroImage, setHeroImage] = useState<UploadedImage | null>(null);
  const [galleryImages, setGalleryImages] = useState<UploadedImage[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [draggingHero, setDraggingHero] = useState(false);
  const heroInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const createdUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    getClientUsage()
      .then((u) => setAiQuota({ used: u.aiGenUsed, limit: u.aiGenLimit }))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const urls = createdUrlsRef.current;
    return () => {
      for (const url of urls) URL.revokeObjectURL(url);
    };
  }, []);

  /* --------------------------- Layout selection -------------------------- */

  function handleSelectLayout(id: LayoutTemplateId) {
    setLayoutId(id);
    const tpl = LAYOUT_TEMPLATES.find((item) => item.id === id);
    if (tpl) setSectionOrder([...tpl.sections]);
  }

  /* --------------------------- AI Content (Gemini) ----------------------- */

  async function handleGenerateAiContent() {
    setAiError(null);
    setAiSuccess(false);
    setGenerating(true);
    try {
      const result = await generatePageWithAi({
        productName: productName.trim(),
        description: description.trim(),
        regularPrice: Number(regularPrice) || 0,
        offerPrice: Number(offerPrice) || 0,
        offerText: offerText.trim(),
        deliveryInsideDhaka: Number(deliveryInside) || 0,
        deliveryOutsideDhaka: Number(deliveryOutside) || 0,
        language,
        layoutId,
      });
      setContent(result.content);
      setAiQuota({ used: result.aiGenUsed, limit: result.aiGenLimit });
      setAiSuccess(true);
    } catch (error) {
      setAiError(error instanceof ApiError ? error.message : "Failed to generate AI content.");
    } finally {
      setGenerating(false);
    }
  }

  /* ------------------------- Drag & Drop Reorder ------------------------- */

  function moveSection(fromIndex: number, toIndex: number) {
    if (toIndex < 0 || toIndex >= sectionOrder.length || fromIndex === toIndex) return;
    setSectionOrder((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }

  function handleSectionDragStart(index: number) {
    setDragIndex(index);
  }

  function handleSectionDragOver(event: DragEvent<HTMLLIElement>, index: number) {
    event.preventDefault();
    if (dragOverIndex !== index) setDragOverIndex(index);
  }

  function handleSectionDrop(event: DragEvent<HTMLLIElement>, targetIndex: number) {
    event.preventDefault();
    if (dragIndex !== null && dragIndex !== targetIndex) {
      moveSection(dragIndex, targetIndex);
    }
    setDragIndex(null);
    setDragOverIndex(null);
  }

  function handleSectionDragEnd() {
    setDragIndex(null);
    setDragOverIndex(null);
  }

  function removeSection(section: SectionType) {
    setSectionOrder((prev) => prev.filter((item) => item !== section));
  }

  function addSection(section: SectionType) {
    setSectionOrder((prev) => (prev.includes(section) ? prev : [...prev, section]));
  }

  function resetSectionsToLayout() {
    const tpl = LAYOUT_TEMPLATES.find((item) => item.id === layoutId);
    if (tpl) setSectionOrder([...tpl.sections]);
  }

  /* ---------------------------- Image uploads ---------------------------- */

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

  /* ---------------------------- Live preview ----------------------------- */

  const creditsLeft = Math.max(0, aiQuota.limit - aiQuota.used);
  const availableToAdd = ALL_SECTIONS.filter((s) => !sectionOrder.includes(s));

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
      layoutId,
      sectionOrder,
      theme: { accentColor, fontFamily },
      content,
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
      layoutId,
      sectionOrder,
      accentColor,
      fontFamily,
      content,
    ],
  );

  async function handleSave(mode: "draft" | "publish") {
    setSaveError(null);
    setSavedPage(null);
    const cleanSlug = slugify(slug || productName);
    if (cleanSlug.length < 2) {
      setSaveError("Please enter a valid URL slug (at least 2 lowercase characters).");
      return;
    }

    setSavingMode(mode);
    try {
      const created = await createLandingPage({
        slug: cleanSlug,
        language,
        productName: productName.trim(),
        description: description.trim(),
        regularPrice: Number(regularPrice) || 0,
        offerPrice: Number(offerPrice) || 0,
        offerText: offerText.trim(),
        deliveryInsideDhaka: Number(deliveryInside) || 0,
        deliveryOutsideDhaka: Number(deliveryOutside) || 0,
        layoutId,
        sectionOrder,
        theme: { accentColor, fontFamily },
        // Only persist non-blob URLs until cloud image storage is connected
        heroImage: heroImage?.url.startsWith("http") ? heroImage.url : null,
        galleryImages: galleryImages.map((img) => img.url).filter((u) => u.startsWith("http")),
        content,
        status: mode === "publish" ? "active" : "draft",
      });
      setSavedPage(created);
    } catch (error) {
      setSaveError(error instanceof ApiError ? error.message : "Failed to save landing page.");
    } finally {
      setSavingMode(null);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] w-full max-w-full flex-col overflow-x-hidden lg:h-screen">
      {/* Slim builder top bar */}
      <header className="sticky top-14 z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line bg-surface px-4 sm:px-6 lg:top-0">
        <div className="flex min-w-0 items-center gap-3 overflow-hidden">
          <Breadcrumbs
            items={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "My Pages", href: "/dashboard/pages" },
              { label: "New Page" },
            ]}
          />
          <Badge tone="emerald" className="hidden shrink-0 sm:inline-flex tabular-nums">
            {creditsLeft} of {aiQuota.limit} AI credits left
          </Badge>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button variant="secondary" size="sm" disabled={savingMode !== null} onClick={() => handleSave("draft")}>
            {savingMode === "draft" ? <Loader2 className="size-3.5 animate-spin" /> : null}
            Save Draft
          </Button>
          <Button variant="brand" size="sm" disabled={savingMode !== null} onClick={() => handleSave("publish")}>
            {savingMode === "publish" ? <Loader2 className="size-3.5 animate-spin" /> : null}
            Publish
          </Button>
        </div>
      </header>

      {saveError ? (
        <div role="alert" className="flex items-center justify-between gap-3 border-b border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-700 sm:px-6">
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="size-3.5 shrink-0" strokeWidth={1.75} />
            {saveError}
          </span>
          <button type="button" onClick={() => setSaveError(null)} className="font-medium hover:underline">
            Dismiss
          </button>
        </div>
      ) : null}

      {savedPage ? (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-900 sm:px-6">
          <span className="inline-flex items-center gap-2 font-medium">
            <Check className="size-3.5 text-emerald-700" strokeWidth={2} />
            {savedPage.status === "active"
              ? `Published live at /p/${savedPage.slug}`
              : `Saved draft "${savedPage.productName}"`}
          </span>
          <div className="flex items-center gap-3">
            {savedPage.status === "active" ? (
              <Link
                href={`/p/${savedPage.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1 font-semibold text-emerald-800 underline underline-offset-2"
              >
                View Live Page
                <ExternalLink className="size-3" strokeWidth={2} />
              </Link>
            ) : null}
            <Link href="/dashboard/pages" className="font-semibold text-ink underline underline-offset-2">
              My Pages →
            </Link>
          </div>
        </div>
      ) : null}

      {/* Split-screen builder: 44% left form / 56% right preview */}
      <div className="grid min-w-0 flex-1 overflow-hidden lg:grid-cols-[minmax(0,44%)_minmax(0,56%)]">
        {/* Left panel */}
        <section className="flex min-w-0 flex-col overflow-hidden border-b border-line bg-surface lg:border-r lg:border-b-0">
          {/* Stepper tabs */}
          <div className="border-b border-line bg-[#FAF9F7] px-5 py-3">
            <SegmentedControl<BuilderStep>
              fullWidth
              size="sm"
              value={step}
              onChange={setStep}
              ariaLabel="Builder steps"
              options={[
                {
                  value: "setup",
                  label: (
                    <span className="inline-flex items-center gap-1.5">
                      <LayoutTemplate className="size-3.5" strokeWidth={1.75} />
                      1. Layout &amp; Info
                    </span>
                  ),
                },
                {
                  value: "reorder",
                  label: (
                    <span className="inline-flex items-center gap-1.5">
                      <SlidersHorizontal className="size-3.5" strokeWidth={1.75} />
                      2. Reorder
                    </span>
                  ),
                  count: sectionOrder.length,
                },
                {
                  value: "customize",
                  label: (
                    <span className="inline-flex items-center gap-1.5">
                      <Palette className="size-3.5" strokeWidth={1.75} />
                      3. Customize
                    </span>
                  ),
                },
              ]}
            />
          </div>

          <div className="flex-1 overflow-y-auto p-5 sm:p-6">
            {/* ============================================================ */}
            {/* STEP 1: 4 Basic Layouts + Product Info + Images + AI Generate */}
            {/* ============================================================ */}
            {step === "setup" ? (
              <div className="space-y-6">
                {/* 4 Basic Layouts */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-semibold tracking-[0.06em] text-muted uppercase">
                      Choose a Layout (4 Ready-Made)
                    </p>
                    <span className="text-[11px] text-muted">Same clean structure, custom content</span>
                  </div>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {LAYOUT_TEMPLATES.map((tpl) => {
                      const active = layoutId === tpl.id;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => handleSelectLayout(tpl.id)}
                          className={cn(
                            "flex flex-col rounded-lg border p-3 text-left transition-[border-color,background-color] duration-150",
                            active
                              ? "border-brand bg-brand-tint/35 ring-1 ring-brand/15"
                              : "border-line bg-surface hover:border-zinc-300",
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[13px] font-semibold text-ink">{tpl.name}</span>
                            {active ? (
                              <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                                <Check className="size-2.5" strokeWidth={2.5} />
                              </span>
                            ) : (
                              <span className="rounded border border-line bg-recessed px-1.5 py-0.5 text-[10px] font-medium text-stone-text">
                                {tpl.tag}
                              </span>
                            )}
                          </div>
                          {/* Mini wireframe blocks showing section flow */}
                          <div className="mt-2.5 flex flex-wrap gap-1">
                            {tpl.sections.map((sec) => (
                              <span
                                key={sec}
                                className={cn(
                                  "rounded px-1.5 py-0.5 text-[10px] font-medium",
                                  active
                                    ? "bg-surface text-emerald-900 ring-1 ring-emerald-200"
                                    : "bg-recessed text-stone-text",
                                )}
                              >
                                {SECTION_META[sec].shortLabel}
                              </span>
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Product Info */}
                <div className="space-y-4 border-t border-line pt-6">
                  <p className="text-[11px] font-semibold tracking-[0.06em] text-muted uppercase">Product Info</p>
                  <Field label="Product Title" htmlFor="gen-product-name">
                    <Input
                      id="gen-product-name"
                      value={productName}
                      onChange={(e) => {
                        const nextName = e.target.value;
                        setProductName(nextName);
                        if (!slugTouched) {
                          const nextSlug = slugify(nextName);
                          if (nextSlug) setSlug(nextSlug);
                        }
                      }}
                      placeholder="e.g. Sundarban Raw Honey (1kg)"
                    />
                  </Field>
                  <Field label="Product Details / Summary" htmlFor="gen-description">
                    <Textarea
                      id="gen-description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe key features, materials, benefits, and warranty..."
                    />
                  </Field>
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
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Inside Dhaka Fee" htmlFor="gen-dhaka">
                      <PrefixInput
                        id="gen-dhaka"
                        prefix="৳"
                        type="number"
                        min={0}
                        value={deliveryInside}
                        onChange={(e) => setDeliveryInside(e.target.value)}
                      />
                    </Field>
                    <Field label="Outside Dhaka Fee" htmlFor="gen-outside">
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
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Language">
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
                        onChange={(e) => {
                          setSlugTouched(true);
                          setSlug(slugify(e.target.value));
                        }}
                        placeholder="sundarban-honey"
                      />
                    </Field>
                  </div>
                </div>

                {/* Product Images */}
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

                  <Field label="Banner / Hero Image" hint="PNG, JPG or WebP up to 5MB.">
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
                          className="size-14 shrink-0 rounded-md border border-line object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-medium text-ink">{heroImage.name}</p>
                          <p className="mt-0.5 text-xs text-muted tabular-nums">{heroImage.sizeKb} KB</p>
                        </div>
                        <Button variant="secondary" size="sm" onClick={() => heroInputRef.current?.click()}>
                          Replace
                        </Button>
                        <button
                          type="button"
                          onClick={removeHeroImage}
                          aria-label="Remove hero image"
                          className="inline-flex size-8 items-center justify-center rounded-md text-muted hover:bg-recessed hover:text-rose-600"
                        >
                          <X className="size-4" strokeWidth={1.75} />
                        </button>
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
                          "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed px-4 py-5 text-center transition-colors duration-150",
                          draggingHero
                            ? "border-brand bg-brand-tint/60"
                            : "border-line-strong bg-[#FAF9F7] hover:border-zinc-400 hover:bg-recessed/70",
                        )}
                      >
                        <Upload className="size-4 text-stone-text" strokeWidth={1.75} />
                        <p className="text-[13px] font-medium text-ink">
                          Upload hero photo <span className="font-normal text-stone-text">or drag &amp; drop</span>
                        </p>
                      </div>
                    )}
                  </Field>

                  <Field label={`3-Photo Grid / Gallery (Up to ${MAX_GALLERY})`}>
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
                            className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-ink/80 text-white opacity-0 transition-opacity group-hover:opacity-100"
                          >
                            <X className="size-3.5" strokeWidth={2} />
                          </button>
                        </div>
                      ))}
                      {galleryImages.length < MAX_GALLERY ? (
                        <button
                          type="button"
                          onClick={() => galleryInputRef.current?.click()}
                          className="flex aspect-square flex-col items-center justify-center gap-1 rounded-md border border-dashed border-line-strong bg-[#FAF9F7] text-stone-text transition-colors hover:border-zinc-400 hover:text-ink"
                        >
                          <ImagePlus className="size-4" strokeWidth={1.75} />
                          <span className="text-[11px] font-medium">Add</span>
                        </button>
                      ) : null}
                    </div>
                  </Field>
                </div>

                {/* AI Generate CTA */}
                <div className="space-y-3 border-t border-line pt-6">
                  <Button
                    variant="brand"
                    size="lg"
                    className="w-full"
                    disabled={generating}
                    onClick={handleGenerateAiContent}
                  >
                    {generating ? (
                      <Loader2 className="size-4 animate-spin" strokeWidth={1.75} />
                    ) : (
                      <Sparkles className="size-4" strokeWidth={1.75} />
                    )}
                    {generating ? "Generating with Gemini AI..." : "Generate AI Content for Selected Layout"}
                  </Button>
                  {aiError ? (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs leading-relaxed text-rose-700"
                    >
                      <AlertCircle className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.75} />
                      <span>{aiError}</span>
                    </div>
                  ) : null}
                  {aiSuccess ? (
                    <div
                      role="status"
                      className="flex items-start justify-between gap-2.5 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs leading-relaxed text-emerald-900"
                    >
                      <span className="inline-flex items-start gap-2">
                        <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-700" strokeWidth={2} />
                        AI content generated and applied to your layout preview.
                      </span>
                      <button
                        type="button"
                        onClick={() => setStep("reorder")}
                        className="shrink-0 font-semibold text-emerald-950 underline underline-offset-2"
                      >
                        Reorder →
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}

            {/* ============================================================ */}
            {/* STEP 2: Drag & Drop Section Reorder                          */}
            {/* ============================================================ */}
            {step === "reorder" ? (
              <div className="space-y-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-ink">Drag &amp; Drop Sections</h2>
                    <p className="mt-0.5 text-xs text-stone-text">
                      Drag any block up or down to reorder your landing page. Changes appear live on the right.
                    </p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={resetSectionsToLayout}>
                    <RotateCcw className="size-3.5" strokeWidth={1.75} />
                    Reset
                  </Button>
                </div>

                <ul className="space-y-2">
                  {sectionOrder.map((sec, index) => {
                    const meta = SECTION_META[sec];
                    const isDragging = dragIndex === index;
                    const isOver = dragOverIndex === index && dragIndex !== index;
                    return (
                      <li
                        key={sec}
                        draggable
                        onDragStart={() => handleSectionDragStart(index)}
                        onDragOver={(e) => handleSectionDragOver(e, index)}
                        onDrop={(e) => handleSectionDrop(e, index)}
                        onDragEnd={handleSectionDragEnd}
                        className={cn(
                          "flex items-center gap-3 rounded-lg border bg-surface px-3 py-2.5 shadow-micro transition-[border-color,opacity,transform] duration-150 cursor-grab active:cursor-grabbing",
                          isDragging && "opacity-45",
                          isOver ? "border-brand ring-1 ring-brand/25" : "border-line hover:border-zinc-300",
                        )}
                      >
                        <GripVertical className="size-4 shrink-0 text-muted" strokeWidth={1.75} />
                        <span className="flex size-5 shrink-0 items-center justify-center rounded bg-recessed text-[11px] font-semibold text-stone-text tabular-nums">
                          {index + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-medium text-ink">{meta.label}</p>
                          <p className="truncate text-[11px] text-muted">{meta.description}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-0.5">
                          <button
                            type="button"
                            aria-label={`Move ${meta.label} up`}
                            disabled={index === 0}
                            onClick={() => moveSection(index, index - 1)}
                            className="inline-flex size-7 items-center justify-center rounded text-muted hover:bg-recessed hover:text-ink disabled:opacity-30"
                          >
                            <ArrowUp className="size-3.5" strokeWidth={1.75} />
                          </button>
                          <button
                            type="button"
                            aria-label={`Move ${meta.label} down`}
                            disabled={index === sectionOrder.length - 1}
                            onClick={() => moveSection(index, index + 1)}
                            className="inline-flex size-7 items-center justify-center rounded text-muted hover:bg-recessed hover:text-ink disabled:opacity-30"
                          >
                            <ArrowDown className="size-3.5" strokeWidth={1.75} />
                          </button>
                          {sectionOrder.length > 1 ? (
                            <button
                              type="button"
                              aria-label={`Remove ${meta.label}`}
                              onClick={() => removeSection(sec)}
                              className="inline-flex size-7 items-center justify-center rounded text-muted hover:bg-rose-50 hover:text-rose-600"
                            >
                              <X className="size-3.5" strokeWidth={1.75} />
                            </button>
                          ) : null}
                        </div>
                      </li>
                    );
                  })}
                </ul>

                {availableToAdd.length > 0 ? (
                  <div className="border-t border-line pt-5">
                    <p className="text-[11px] font-semibold tracking-[0.06em] text-muted uppercase">
                      Add More Sections
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {availableToAdd.map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => addSection(sec)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-line bg-[#FAF9F7] px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-zinc-300 hover:bg-recessed"
                        >
                          <Plus className="size-3.5 text-brand" strokeWidth={2} />
                          {SECTION_META[sec].label}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div className="flex justify-end border-t border-line pt-5">
                  <Button variant="primary" onClick={() => setStep("customize")}>
                    Continue to Customize →
                  </Button>
                </div>
              </div>
            ) : null}

            {/* ============================================================ */}
            {/* STEP 3: Easy Customization (Color, Font & Inline Text Edit)  */}
            {/* ============================================================ */}
            {step === "customize" ? (
              <div className="space-y-6">
                {/* Color picker */}
                <div className="space-y-3">
                  <p className="text-[11px] font-semibold tracking-[0.06em] text-muted uppercase">Accent Color</p>
                  <div className="flex flex-wrap items-center gap-2">
                    {ACCENT_PRESETS.map((preset) => {
                      const active = accentColor.toLowerCase() === preset.hex.toLowerCase();
                      return (
                        <button
                          key={preset.hex}
                          type="button"
                          onClick={() => setAccentColor(preset.hex)}
                          title={preset.name}
                          className={cn(
                            "inline-flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors",
                            active
                              ? "border-ink bg-recessed text-ink"
                              : "border-line bg-surface text-stone-text hover:border-zinc-300",
                          )}
                        >
                          <span
                            className="size-3.5 rounded-full border border-black/15"
                            style={{ backgroundColor: preset.hex }}
                          />
                          {preset.name}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-2.5 pt-1">
                    <label htmlFor="custom-accent-color" className="text-xs font-medium text-stone-text">
                      Custom hex:
                    </label>
                    <input
                      id="custom-accent-color"
                      type="color"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="h-8 w-10 cursor-pointer rounded border border-line bg-surface p-0.5"
                    />
                    <Input
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="h-8 w-28 font-mono text-xs uppercase"
                      aria-label="Custom accent hex"
                    />
                  </div>
                </div>

                {/* Font selector */}
                <div className="space-y-2.5 border-t border-line pt-6">
                  <p className="text-[11px] font-semibold tracking-[0.06em] text-muted uppercase">Typography</p>
                  <div className="grid gap-2">
                    {FONT_PRESETS.map((font) => {
                      const active = fontFamily === font.id;
                      return (
                        <button
                          key={font.id}
                          type="button"
                          onClick={() => setFontFamily(font.id)}
                          className={cn(
                            "flex items-center justify-between rounded-md border px-3.5 py-2.5 text-left transition-colors",
                            active
                              ? "border-brand bg-brand-tint/35 text-ink"
                              : "border-line bg-surface text-stone-text hover:border-zinc-300",
                          )}
                        >
                          <span>
                            <span className="block text-[13px] font-semibold text-ink">{font.label}</span>
                            <span className="block text-xs text-muted">{font.sample}</span>
                          </span>
                          {active ? <Check className="size-4 text-brand" strokeWidth={2} /> : null}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Easy inline text editing */}
                <div className="space-y-4 border-t border-line pt-6">
                  <p className="text-[11px] font-semibold tracking-[0.06em] text-muted uppercase">Edit Page Text</p>
                  <Field label="Hero Badge" htmlFor="edit-badge">
                    <Input
                      id="edit-badge"
                      value={content.heroBadge}
                      onChange={(e) => setContent((prev) => ({ ...prev, heroBadge: e.target.value }))}
                    />
                  </Field>
                  <Field label="Main Headline" htmlFor="edit-headline">
                    <Input
                      id="edit-headline"
                      value={content.headline}
                      onChange={(e) => setContent((prev) => ({ ...prev, headline: e.target.value }))}
                    />
                  </Field>
                  <Field label="Subheadline" htmlFor="edit-subheadline">
                    <Textarea
                      id="edit-subheadline"
                      value={content.subheadline}
                      onChange={(e) => setContent((prev) => ({ ...prev, subheadline: e.target.value }))}
                    />
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="CTA Button Text" htmlFor="edit-cta">
                      <Input
                        id="edit-cta"
                        value={content.ctaLabel}
                        onChange={(e) => setContent((prev) => ({ ...prev, ctaLabel: e.target.value }))}
                      />
                    </Field>
                    <Field label="Why Choose Us Heading" htmlFor="edit-benefits-title">
                      <Input
                        id="edit-benefits-title"
                        value={content.benefitsTitle}
                        onChange={(e) => setContent((prev) => ({ ...prev, benefitsTitle: e.target.value }))}
                      />
                    </Field>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Order Form Heading" htmlFor="edit-form-title">
                      <Input
                        id="edit-form-title"
                        value={content.formTitle}
                        onChange={(e) => setContent((prev) => ({ ...prev, formTitle: e.target.value }))}
                      />
                    </Field>
                    <Field label="Guarantee Footer Note" htmlFor="edit-guarantee">
                      <Input
                        id="edit-guarantee"
                        value={content.guaranteeText}
                        onChange={(e) => setContent((prev) => ({ ...prev, guaranteeText: e.target.value }))}
                      />
                    </Field>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {/* Always-visible bottom Save & Publish bar */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-t border-line bg-[#FAF9F7] px-5 py-3">
            <span className="truncate text-xs text-muted">/p/{slug || "your-slug"}</span>
            <div className="flex shrink-0 items-center gap-2">
              <Button variant="secondary" size="sm" disabled={savingMode !== null} onClick={() => handleSave("draft")}>
                {savingMode === "draft" ? <Loader2 className="size-3.5 animate-spin" /> : null}
                Save Draft
              </Button>
              <Button variant="brand" size="sm" disabled={savingMode !== null} onClick={() => handleSave("publish")}>
                {savingMode === "publish" ? <Loader2 className="size-3.5 animate-spin" /> : null}
                Publish Page
              </Button>
            </div>
          </div>
        </section>

        {/* Right preview canvas */}
        <section className="bg-dotted flex min-w-0 flex-col overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-line bg-surface/80 px-4 py-2.5 backdrop-blur-[2px]">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-stone-text">Live Preview</span>
              <span className="hidden rounded border border-line bg-recessed px-1.5 py-0.5 text-[11px] text-stone-text sm:inline">
                {LAYOUT_TEMPLATES.find((t) => t.id === layoutId)?.name}
              </span>
            </div>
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
              <div className="max-h-[72vh] overflow-y-auto">
                <LandingPageShell page={previewPage} preview />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
