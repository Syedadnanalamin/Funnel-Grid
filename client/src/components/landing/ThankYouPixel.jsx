"use client";

import { useEffect, useRef } from "react";
import { initMetaPixel, trackBrowserEvent } from "@/lib/metaPixel";

/**
 * Fires Browser Meta Pixel `Purchase` on `/p/[slug]/thank-you` using the exact
 * `eventId` already sent server-side via Meta CAPI on order creation.
 */
export function ThankYouPixel({ pixelId, eventId, slug, productName, total, quantity }) {
  const firedRef = useRef(false);

  useEffect(() => {
    if (!pixelId || firedRef.current) return;
    firedRef.current = true;

    initMetaPixel(pixelId);
    trackBrowserEvent(
      "Purchase",
      {
        currency: "BDT",
        value: total,
        content_ids: [slug],
        content_name: productName,
        content_type: "product",
        num_items: quantity,
      },
      eventId || undefined,
    );
  }, [pixelId, eventId, slug, productName, total, quantity]);

  return null;
}
