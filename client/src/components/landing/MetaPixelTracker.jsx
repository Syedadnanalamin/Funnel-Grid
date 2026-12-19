"use client";

import { useEffect, useRef } from "react";
import { generateEventId, getFbCookies, initMetaPixel, trackBrowserEvent } from "@/lib/metaPixel";
import { trackPublicMetaEvent } from "@/lib/actions/integrations.actions";

/**
 * Mounted inside `LandingPageShell` (only on live `/p/[slug]` pages, never in builder preview).
 * Fires Browser Meta Pixel + mirrors to Server CAPI with the exact same `eventId`.
 */
export function MetaPixelTracker({ page }) {
  const firedRef = useRef(false);

  useEffect(() => {
    const tracking = page?.tracking;
    if (!tracking?.pixelId || firedRef.current) return;
    firedRef.current = true;

    initMetaPixel(tracking.pixelId);

    const { fbp, fbc } = getFbCookies();
    const sourceUrl = window.location.href;
    const useDedup = tracking.deduplication !== false;

    if (tracking.events?.pageView !== false) {
      const pvId = useDedup ? generateEventId("pv") : undefined;
      trackBrowserEvent("PageView", {}, pvId);
      trackPublicMetaEvent({
        pageSlug: page.slug,
        eventName: "PageView",
        eventId: pvId,
        sourceUrl,
        fbp,
        fbc,
      }).catch(() => {});
    }

    if (tracking.events?.viewContent !== false) {
      const vcId = useDedup ? generateEventId("vc") : undefined;
      trackBrowserEvent(
        "ViewContent",
        {
          currency: "BDT",
          value: page.offerPrice,
          content_ids: [page.slug],
          content_name: page.productName,
          content_type: "product",
        },
        vcId,
      );
      trackPublicMetaEvent({
        pageSlug: page.slug,
        eventName: "ViewContent",
        eventId: vcId,
        sourceUrl,
        fbp,
        fbc,
        value: page.offerPrice,
        contentName: page.productName,
      }).catch(() => {});
    }
  }, [page]);

  return null;
}
