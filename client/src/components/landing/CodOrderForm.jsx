"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, Minus, Plus } from "lucide-react";
import { captureIncompleteOrder, createCodOrder } from "@/lib/actions/orders.actions";
import { trackPublicMetaEvent } from "@/lib/actions/integrations.actions";
import { generateEventId, getFbCookies, trackBrowserEvent } from "@/lib/metaPixel";
import { ApiError } from "@/lib/core/apiClient";
import { cn, formatBDT, isValidBdPhone } from "@/lib/utils";
import { LANDING_COPY } from "./copy";

const fieldClass =
  "h-12 w-full rounded-md border border-line bg-surface px-3.5 text-[15px] text-ink placeholder:text-muted transition-[border-color,box-shadow] duration-150 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15";

export function CodOrderForm({ page, preview = false }) {
  const router = useRouter();
  const t = LANDING_COPY[page.language];
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [zone, setZone] = useState("inside_dhaka");
  const [quantity, setQuantity] = useState(1);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const lastCapturedKey = useRef("");
  const firedCheckoutRef = useRef(false);

  // Auto-capture incomplete lead whenever a valid 11-digit BD phone is entered
  // (debounced 1.2s) even if the buyer never clicks Purchase.
  useEffect(() => {
    if (preview || orderId || submitting) return;
    const cleanPhone = phone.trim();
    if (!isValidBdPhone(cleanPhone)) return;

    const snapshot = `${cleanPhone}|${name.trim()}|${address.trim()}|${zone}|${quantity}`;
    if (lastCapturedKey.current === snapshot) return;

    const timer = setTimeout(() => {
      lastCapturedKey.current = snapshot;
      captureIncompleteOrder({
        pageSlug: page.slug,
        customerName: name.trim(),
        customerPhone: cleanPhone,
        customerAddress: address.trim(),
        deliveryZone: zone,
        quantity,
      }).catch(() => {});
    }, 1200);

    return () => clearTimeout(timer);
  }, [preview, orderId, submitting, phone, name, address, zone, quantity, page.slug]);

  function fireInitiateCheckoutOnce() {
    if (preview || firedCheckoutRef.current) return;
    const tracking = page?.tracking;
    if (!tracking?.pixelId || tracking.events?.initiateCheckout === false) return;
    firedCheckoutRef.current = true;

    const eventId = tracking.deduplication !== false ? generateEventId("ic") : undefined;
    const { fbp, fbc } = getFbCookies();
    trackBrowserEvent(
      "InitiateCheckout",
      {
        currency: "BDT",
        value: page.offerPrice * quantity,
        content_ids: [page.slug],
        content_name: page.productName,
        content_type: "product",
        num_items: quantity,
      },
      eventId,
    );
    trackPublicMetaEvent({
      pageSlug: page.slug,
      eventName: "InitiateCheckout",
      eventId,
      sourceUrl: window.location.href,
      fbp,
      fbc,
      value: page.offerPrice * quantity,
      contentName: page.productName,
    }).catch(() => {});
  }

  const deliveryFee = zone === "inside_dhaka" ? page.deliveryInsideDhaka : page.deliveryOutsideDhaka;
  const subtotal = page.offerPrice * quantity;
  const total = subtotal + deliveryFee;

  function validate() {
    const next = {};
    if (name.trim().length < 2) next.name = t.errName;
    if (!isValidBdPhone(phone)) next.phone = t.errPhone;
    if (address.trim().length < 8) next.address = t.errAddress;
    return next;
  }

  function handlePhoneBlur() {
    if (preview || orderId) return;
    const cleanPhone = phone.trim();
    if (!isValidBdPhone(cleanPhone)) return;
    const snapshot = `${cleanPhone}|${name.trim()}|${address.trim()}|${zone}|${quantity}`;
    if (lastCapturedKey.current === snapshot) return;
    lastCapturedKey.current = snapshot;
    captureIncompleteOrder({
      pageSlug: page.slug,
      customerName: name.trim(),
      customerPhone: cleanPhone,
      customerAddress: address.trim(),
      deliveryZone: zone,
      quantity,
    }).catch(() => {});
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError(null);
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    if (preview) {
      setOrderId("PF-PREVIEW");
      return;
    }

    setSubmitting(true);
    try {
      const tracking = page?.tracking;
      const shouldTrackPurchase = Boolean(tracking?.pixelId && tracking.events?.purchase !== false);
      const purchaseEventId =
        shouldTrackPurchase && tracking?.deduplication !== false ? generateEventId("pur") : undefined;
      const { fbp, fbc } = getFbCookies();

      const result = await createCodOrder({
        pageSlug: page.slug,
        customerName: name.trim(),
        customerPhone: phone.trim(),
        customerAddress: address.trim(),
        deliveryZone: zone,
        quantity,
        eventId: purchaseEventId,
        fbp,
        fbc,
        sourceUrl: typeof window !== "undefined" ? window.location.href : undefined,
      });

      const params = new URLSearchParams({
        order: result.orderId,
        total: String(result.total ?? total),
        qty: String(quantity),
        name: name.trim(),
        product: page.productName,
        lang: page.language,
      });
      if (shouldTrackPurchase && tracking?.pixelId) {
        params.set("pixel", tracking.pixelId);
        if (purchaseEventId) params.set("eid", purchaseEventId);
      }
      router.push(`/p/${page.slug}/thank-you?${params.toString()}`);
    } catch (error) {
      setSubmitError(error instanceof ApiError ? error.message : "Could not place order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (orderId) {
    return (
      <section id="order-form" className="border-t border-line px-5 py-10 @2xl:px-10 @2xl:py-14">
        <div className="mx-auto max-w-lg rounded-lg border border-emerald-200 bg-emerald-50 p-6 text-center">
          <CheckCircle2 className="mx-auto size-10 text-emerald-700" strokeWidth={1.5} />
          <h2 className="mt-3 text-lg font-bold text-ink">{t.successTitle}</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-stone-text">{t.successBody}</p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-md border border-emerald-200 bg-white px-3 py-1.5 text-sm">
            <span className="text-muted">{t.orderId}</span>
            <span className="font-semibold text-ink tabular-nums">{orderId}</span>
          </p>
          <button
            type="button"
            onClick={() => {
              setOrderId(null);
              setName("");
              setPhone("");
              setAddress("");
              setQuantity(1);
            }}
            className="mt-5 block w-full text-sm font-medium text-emerald-800 underline-offset-4 hover:underline"
          >
            {t.newOrder}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section id="order-form" className="scroll-mt-4 border-t border-line bg-[#FBFAF8] px-5 py-8 @2xl:px-10 @2xl:py-12">
      <h2 className="text-xl leading-snug font-bold text-ink @2xl:text-2xl">{page.content.formTitle}</h2>
      <form
        onSubmit={handleSubmit}
        onFocus={fireInitiateCheckoutOnce}
        className="mt-6 grid gap-6 @2xl:grid-cols-2 @2xl:items-start @2xl:gap-8"
        noValidate
      >
        {/* Left column: customer inputs */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`name-${page.id}`} className="text-sm font-semibold text-ink">
              {t.name}
            </label>
            <input
              id={`name-${page.id}`}
              className={cn(fieldClass, errors.name && "border-rose-400")}
              placeholder={t.namePlaceholder}
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
            />
            {errors.name ? <p className="text-xs text-rose-600">{errors.name}</p> : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={`phone-${page.id}`} className="text-sm font-semibold text-ink">
              {t.phone}
            </label>
            <div
              className={cn(
                "flex h-12 overflow-hidden rounded-md border border-line bg-surface focus-within:border-emerald-700 focus-within:ring-2 focus-within:ring-emerald-700/15",
                errors.phone && "border-rose-400",
              )}
            >
              <span className="flex items-center border-r border-line bg-recessed px-3 text-sm text-stone-text tabular-nums">
                +88
              </span>
              <input
                id={`phone-${page.id}`}
                type="tel"
                inputMode="numeric"
                maxLength={11}
                className="w-full bg-transparent px-3.5 text-[15px] text-ink tabular-nums placeholder:text-muted focus:outline-none"
                placeholder={t.phonePlaceholder}
                value={phone}
                onChange={(event) => setPhone(event.target.value.replace(/[^\d]/g, ""))}
                onBlur={handlePhoneBlur}
                autoComplete="tel"
              />
            </div>
            {errors.phone ? <p className="text-xs text-rose-600">{errors.phone}</p> : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={`address-${page.id}`} className="text-sm font-semibold text-ink">
              {t.address}
            </label>
            <textarea
              id={`address-${page.id}`}
              rows={3}
              className={cn(fieldClass, "h-auto py-3 leading-relaxed", errors.address && "border-rose-400")}
              placeholder={t.addressPlaceholder}
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              autoComplete="street-address"
            />
            {errors.address ? <p className="text-xs text-rose-600">{errors.address}</p> : null}
          </div>
        </div>

        {/* Right column: delivery, quantity, order summary & submit */}
        <div className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-4 @2xl:p-5">
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-ink">{t.deliveryArea}</span>
            <div className="grid grid-cols-2 gap-1 rounded-md border border-line bg-recessed p-1" role="radiogroup">
              {[
                { value: "inside_dhaka", label: t.insideDhaka, fee: page.deliveryInsideDhaka },
                { value: "outside_dhaka", label: t.outsideDhaka, fee: page.deliveryOutsideDhaka },
              ].map((option) => {
                const active = zone === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setZone(option.value)}
                    className={cn(
                      "flex flex-col items-center rounded-[5px] py-2 transition-[background-color,box-shadow] duration-150",
                      active
                        ? "bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.08),0_0_0_1px_rgba(6,95,70,0.35)]"
                        : "hover:bg-white/50",
                    )}
                  >
                    <span className={cn("text-sm font-semibold", active ? "text-emerald-800" : "text-ink")}>
                      {option.label}
                    </span>
                    <span className="text-xs text-muted tabular-nums">{formatBDT(option.fee)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-ink">{t.quantity}</span>
            <div className="flex items-center overflow-hidden rounded-md border border-line bg-surface">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                className="flex size-10 items-center justify-center text-ink transition-colors hover:bg-recessed disabled:opacity-40"
                disabled={quantity <= 1}
              >
                <Minus className="size-4" strokeWidth={1.75} />
              </button>
              <span className="w-10 text-center text-base font-semibold text-ink tabular-nums">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((value) => Math.min(10, value + 1))}
                className="flex size-10 items-center justify-center text-ink transition-colors hover:bg-recessed"
              >
                <Plus className="size-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          <div className="rounded-md border border-line bg-[#FAF9F7] p-4 text-[14px]">
            <div className="flex justify-between text-stone-text">
              <span>
                {t.subtotal} ({quantity} × {formatBDT(page.offerPrice)})
              </span>
              <span className="tabular-nums">{formatBDT(subtotal)}</span>
            </div>
            <div className="mt-2 flex justify-between text-stone-text">
              <span>{t.deliveryCharge}</span>
              <span className="tabular-nums">{formatBDT(deliveryFee)}</span>
            </div>
            <div className="mt-3 flex justify-between border-t border-line pt-3 text-base font-bold text-ink">
              <span>{t.total}</span>
              <span className="tabular-nums">{formatBDT(total)}</span>
            </div>
          </div>

          {submitError ? (
            <div role="alert" className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700">
              <AlertCircle className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.75} />
              <span>{submitError}</span>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="flex h-13 w-full items-center justify-center gap-2 rounded-md bg-[var(--page-accent,#065F46)] py-3.5 text-base font-semibold text-white shadow-micro transition-opacity duration-150 hover:opacity-95 active:scale-[0.99] disabled:opacity-70"
          >
            {submitting ? <Loader2 className="size-4 animate-spin" strokeWidth={1.75} /> : null}
            {submitting ? t.submitting : `${t.submit} · ${formatBDT(total)}`}
          </button>
          <p className="text-center text-xs text-muted">
            {t.cod}
            {preview ? " · Preview mode" : ""}
          </p>
        </div>
      </form>
    </section>
  );
}
