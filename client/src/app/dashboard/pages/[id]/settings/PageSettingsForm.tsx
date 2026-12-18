"use client";

import { useState, type FormEvent } from "react";
import { Check, ExternalLink } from "lucide-react";
import { TopBar, PageContainer } from "@/components/dashboard/TopBar";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Field, Input, PrefixInput } from "@/components/ui/Input";
import { Switch } from "@/components/ui/Switch";
import { PageStatusBadge } from "@/components/ui/Badge";
import type { LandingPage } from "@/types/landingPage";

export function PageSettingsForm({ page }: { page: LandingPage }) {
  const [regularPrice, setRegularPrice] = useState(String(page.regularPrice));
  const [offerPrice, setOfferPrice] = useState(String(page.offerPrice));
  const [deliveryInside, setDeliveryInside] = useState(String(page.deliveryInsideDhaka));
  const [deliveryOutside, setDeliveryOutside] = useState(String(page.deliveryOutsideDhaka));
  const [stock, setStock] = useState(String(page.stock));
  const [whatsapp, setWhatsapp] = useState(page.whatsappNumber);
  const [isActive, setIsActive] = useState(page.status === "active");
  const [saved, setSaved] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // TODO: PATCH /api/v1/client/pages/:pageId/settings
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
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

        <form onSubmit={handleSubmit} className="mt-8 space-y-8">
          {/* Pricing & Delivery */}
          <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
            <div>
              <h2 className="text-sm font-semibold text-ink">Pricing &amp; Delivery</h2>
              <p className="mt-1 text-[13px] leading-relaxed text-stone-text">
                Changes update the live COD form calculation immediately once connected to the API.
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
                Saved locally (UI stub)
              </span>
            ) : null}
            <ButtonLink href="/dashboard/pages" variant="secondary">
              Cancel
            </ButtonLink>
            <Button type="submit" variant="brand">
              Save Changes
            </Button>
          </div>
        </form>
      </PageContainer>
    </>
  );
}
