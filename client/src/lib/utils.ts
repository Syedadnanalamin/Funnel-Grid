import { CURRENCY_SYMBOL } from "./config";

/** Tiny className joiner (keeps deps minimal). */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function formatBDT(amount: number): string {
  return `${CURRENCY_SYMBOL}${amount.toLocaleString("en-US")}`;
}

export function formatNumber(value: number): string {
  return value.toLocaleString("en-US");
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * Deterministic ISO date formatter (no Date object => identical on server & client,
 * safe for prerendering). "2026-12-17T10:20:00Z" -> "17 Dec 2026"
 */
export function formatDate(iso: string, withYear = true): string {
  const [datePart] = iso.split("T");
  const [year, month, day] = datePart.split("-");
  const label = `${Number(day)} ${MONTHS[Number(month) - 1] ?? ""}`;
  return withYear ? `${label} ${year}` : label;
}

/** "2026-12-17T10:20:00Z" -> "10:20" */
export function formatTime(iso: string): string {
  const time = iso.split("T")[1] ?? "";
  return time.slice(0, 5);
}

export function formatDateTime(iso: string): string {
  return `${formatDate(iso, false)}, ${formatTime(iso)}`;
}

export function percent(used: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((used / total) * 100));
}

export function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

/** Bangladesh mobile: 01XXXXXXXXX (11 digits, operator prefix 3-9) */
export function isValidBdPhone(phone: string): boolean {
  return /^01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g, "").replace(/^\+?88/, ""));
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);
}
