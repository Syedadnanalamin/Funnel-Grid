/** Single source of truth for branding. Rename the product here. */
export const APP_NAME = "PageFlow";
export const APP_TAGLINE = "COD landing pages that sell, built in minutes.";
export const APP_DESCRIPTION =
  "Launch high-converting Cash on Delivery landing pages for your F-commerce brand, capture every order, and ship with one click.";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const SUPPORT_EMAIL = "support@pageflow.app";
export const CURRENCY_SYMBOL = "৳";

export function liveUrl(slug: string): string {
  return `${APP_URL.replace(/^https?:\/\//, "")}/p/${slug}`;
}
