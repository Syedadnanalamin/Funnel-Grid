"use client";

/**
 * Generates a unique event_id shared between Browser Meta Pixel and Server CAPI
 * so Meta automatically deduplicates the two events.
 */
export const generateEventId = (prefix = "ev") => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
};

/** Reads `_fbp` and `_fbc` cookies set by Meta Pixel for higher Event Match Quality. */
export const getFbCookies = () => {
  if (typeof document === "undefined") return { fbp: undefined, fbc: undefined };
  const read = (name) => {
    const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
    return match ? decodeURIComponent(match[1]) : undefined;
  };
  return {
    fbp: read("_fbp"),
    fbc: read("_fbc"),
  };
};

/**
 * Loads Meta Pixel (`fbevents.js`) once and initializes the given Pixel ID.
 */
export const initMetaPixel = (pixelId) => {
  if (typeof window === "undefined" || !pixelId) return;

  if (!window.fbq) {
    const fbq = function (...args) {
      if (fbq.callMethod) {
        fbq.callMethod.apply(fbq, args);
      } else {
        fbq.queue.push(args);
      }
    };
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.queue = [];
    window.fbq = fbq;
    if (!window._fbq) window._fbq = fbq;

    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);
  }

  window.__initializedPixels = window.__initializedPixels || new Set();
  if (!window.__initializedPixels.has(pixelId)) {
    window.fbq("init", pixelId);
    window.__initializedPixels.add(pixelId);
  }
};

/** Fires a browser Meta Pixel standard event with optional `eventID` for CAPI deduplication. */
export const trackBrowserEvent = (eventName, params = {}, eventId) => {
  if (typeof window === "undefined" || typeof window.fbq !== "function") return;
  if (eventId) {
    window.fbq("track", eventName, params, { eventID: eventId });
  } else {
    window.fbq("track", eventName, params);
  }
};
