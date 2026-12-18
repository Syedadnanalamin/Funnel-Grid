"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, Check, ExternalLink, Loader2 } from "lucide-react";
import { TopBar, PageContainer } from "@/components/dashboard/TopBar";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Field, Input, PrefixInput } from "@/components/ui/Input";
import { Switch } from "@/components/ui/Switch";
import { PageStatusBadge } from "@/components/ui/Badge";
import { getPageById, updatePageSettings } from "@/lib/actions/pages.actions";
import { ApiError } from "@/lib/core/apiClient";
import type { LandingPage } from "@/types/landingPage";

export function PageSettingsForm({ pageId }: { pageId: string }) {
  const [page, setPage] = useState<LandingPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [regularPrice, setRegularPrice] = useState("");
  const [offerPrice, setOfferPrice] = useState("");
  const [deliveryInside, setDeliveryInside] = useState("");
  const [deliveryOutside, setDeliveryOutside] = useState("");
  const [stock, setStock] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [isActive, setIsActive] = useState(false);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let mounted = true;
    getPageById(pageId)
      .then((data) => {
        if (!mounted) return;
        setPage(data);
        setRegularPrice(String(data.regularPrice));
        setOfferPrice(String(data.offerPrice));
        setDeliveryInside(String(data.deliveryInsideDhaka));
        setDeliveryOutside(String(data.deliveryOutsideDhaka));
        setStock(String(data.stock));
        setWhatsapp(data.whatsappNumber);
        setIsActive(data.status === "active");
      })
      .catch((err) => {
        if (mounted) setLoadError(err instanceof ApiError ? err.message : "Landing page not found.");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [pageId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!page) return;
    setSaveError(null);
    setSaved(false);
    setSaving(true);
    try {
      const updated = await updatePageSettings(page.id, {
        regularPrice: Number(regularPrice) || 0,
        offerPrice: Number(offerPrice) || 0,
        deliveryInsideDhaka: Number(deliveryInside) || 0,
        deliveryOutsideDhaka: Number(deliveryOutside) || 0,
        stock: Number(stock) || 0,
        whatsappNumber: whatsapp.trim(),
        status: isActive ? "active" : "paused",
      });
      setPage(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setSaveError(err instanceof ApiError ? err.message : "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <>
        <TopBar crumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "My Pages", href: "/dashboard/pages" }, { label: "Settings" }]} />
        <PageContainer>
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted">
            <Loader2 className="size-4 animate-spin" strokeWidth={1.75} />
            Loading page settings...
          </div>
        </PageContainer>
      </>
    );
  }

  if (loadError || !page) {
    return (
      <>
        <TopBar crumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "My Pages", href: "/dashboard/pages" }, { label: "Settings" }]} />
        <PageContainer>
          <Card className="p-6 text-center">
            <p className="text-sm font-medium text-ink">{loadError ?? "Landing page not found."}</p>
            <ButtonLink href="/dashboard/pages" variant="secondary" className="mt-4">
              Back to My Pages
            </ButtonLink>
          </Card>
        </PageContainer>
      </>
    );
  }

  return (
    <>
      <TopBar
        crumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "My Pages", href: "/dashboard/pages" },
          { label: page.slug },
          { label: "Settings" },
        ]}
        actions={
          <ButtonLink href={`/p/${page.slug}`} target="_blank" variant="secondary" size="sm">
            View Live
            <ExternalLink className="size-3.5 text-muted" strokeWidth={1.75} />
          </ButtonLink>
        }
      />

      <PageContainer>
        <PageHeader
          title="Page Settings"
          description={
            <span className="inline-flex items-center gap-2">
              <span className="font-bangla">{page.productName}</span>
              <PageStatusBadge status={isActive ? "active" : "paused"} />
            </span>
          }
        />

        {saveError ? (
          <div
            role="alert"
            className="mt-5 flex items-center gap-2 rounded-md border border-rose-200 bg-rose-50 px-4 py-2.5 text-[13px] text-rose-700"
          >
            <AlertCircle className="size-4 shrink-0" strokeWidth={1.75} />
            {saveError}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-8 space-y-8">
          {/* Pricing & Delivery */}
          <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
            <div>
              <h2 className="text-sm font-semibold text-ink">Pricing &amp; Delivery</h2>
              <p className="mt-1 text-[13px] leading-relaxed text-stone-text">
                Changes update the live COD form calculation immediately.
              </p>
            </div>
            <Card className="p-5 sm:p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Regular Price" htmlFor="set-regular">
                  <PrefixInput
                    id="set-regular"
                    prefix="৳"
                    type="number"
                    min={0}
                    value={regularPrice}
                    onChange={(e) => setRegularPrice(e.target.value)}
                  />
                </Field>
                <Field label="Offer Price" htmlFor="set-offer">
                  <PrefixInput
                    id="set-offer"
                    prefix="৳"
                    type="number"
                    min={0}
                    value={offerPrice}
                    onChange={(e) => setOfferPrice(e.target.value)}
                  />
                </Field>
                <Field label="Inside Dhaka Fee" htmlFor="set-inside">
                  <PrefixInput
                    id="set-inside"
                    prefix="৳"
                    type="number"
                    min={0}
                    value={deliveryInside}
                    onChange={(e) => setDeliveryInside(e.target.value)}
                  />
                </Field>
                <Field label="Outside Dhaka Fee" htmlFor="set-outside">
                  <PrefixInput
                    id="set-outside"
                    prefix="৳"
                    type="number"
                    min={0}
                    value={deliveryOutside}
                    onChange={(e) => setDeliveryOutside(e.target.value)}
                  />
                </Field>
              </div>
            </Card>
          </div>

          {/* Inventory & Contact */}
          <div className="grid gap-6 border-t border-line pt-8 lg:grid-cols-[260px_minmax(0,1fr)]">
            <div>
              <h2 className="text-sm font-semibold text-ink">Inventory &amp; Contact</h2>
              <p className="mt-1 text-[13px] leading-relaxed text-stone-text">
                Shown on the product badge and sticky mobile call button.
              </p>
            </div>
            <Card className="p-5 sm:p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Available Stock" htmlFor="set-stock" hint="Set to 0 to mark out of stock.">
                  <Input
                    id="set-stock"
                    type="number"
                    min={0}
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                  />
                </Field>
                <Field label="WhatsApp / Call Number" htmlFor="set-wa" hint="Bangladesh 11-digit mobile number.">
                  <PrefixInput
                    id="set-wa"
                    prefix="+88"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                  />
                </Field>
              </div>
            </Card>
          </div>

          {/* Visibility */}
          <div className="grid gap-6 border-t border-line pt-8 lg:grid-cols-[260px_minmax(0,1fr)]">
            <div>
              <h2 className="text-sm font-semibold text-ink">Page Status</h2>
              <p className="mt-1 text-[13px] leading-relaxed text-stone-text">
                Pause this page at any time to free up an active page slot in your plan.
              </p>
            </div>
            <Card className="flex items-center justify-between gap-4 p-5 sm:p-6">
              <div>
                <p className="text-sm font-medium text-ink">Page Active</p>
                <p className="mt-0.5 text-[13px] text-stone-text">
                  {isActive
                    ? "Visible to customers at /p/" + page.slug
                    : "Paused — visitors will see a temporarily unavailable notice."}
                </p>
              </div>
              <Switch checked={isActive} onChange={setIsActive} label="Toggle page active status" />
            </Card>
          </div>

          {/* Save bar */}
          <div className="flex items-center justify-end gap-3 border-t border-line pt-6">
            {saved ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-brand">
                <Check className="size-3.5" strokeWidth={2} />
                Changes saved
              </span>
            ) : null}
            <ButtonLink href="/dashboard/pages" variant="secondary">
              Cancel
            </ButtonLink>
            <Button type="submit" variant="brand" disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin" /> : null}
              Save Changes
            </Button>
          </div>
        </form>
      </PageContainer>
    </>
  );
}
