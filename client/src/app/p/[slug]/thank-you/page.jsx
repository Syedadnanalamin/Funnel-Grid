import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, PhoneCall, ShieldCheck, Truck } from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";
import { ThankYouPixel } from "@/components/landing/ThankYouPixel";
import { APP_NAME } from "@/lib/config";
import { formatBDT } from "@/lib/utils";

export const instant = false;

const COPY = {
  bn: {
    badge: "অর্ডার কনফার্ম হয়েছে",
    title: "ধন্যবাদ! আপনার অর্ডারটি গ্রহণ করা হয়েছে",
    subtitle: "আমাদের প্রতিনিধি শীঘ্রই আপনাকে কল করে অর্ডারটি নিশ্চিত করবেন।",
    orderId: "অর্ডার আইডি",
    summaryTitle: "অর্ডারের বিবরণ",
    product: "পণ্য",
    customer: "গ্রাহকের নাম",
    quantity: "পরিমাণ",
    payment: "পেমেন্ট মাধ্যম",
    paymentValue: "ক্যাশ অন ডেলিভারি (হাতে পেয়ে টাকা)",
    total: "সর্বমোট মূল্য",
    nextStep1Title: "কনফার্মেশন কল",
    nextStep1Desc: "কিছুক্ষণের মধ্যে আমাদের টিম আপনার নম্বরে কল করবে।",
    nextStep2Title: "দ্রুত হোম ডেলিভারি",
    nextStep2Desc: "পণ্য হাতে পেয়ে চেক করে ডেলিভারি ম্যানকে টাকা দিন।",
    backToPage: "পণ্য পেজে ফিরে যান",
  },
  en: {
    badge: "Order received",
    title: "Thank you! Your order has been placed",
    subtitle: "Our team will call you shortly to confirm your delivery details.",
    orderId: "Order ID",
    summaryTitle: "Order summary",
    product: "Product",
    customer: "Customer",
    quantity: "Quantity",
    payment: "Payment method",
    paymentValue: "Cash on Delivery",
    total: "Total payable",
    nextStep1Title: "Confirmation call",
    nextStep1Desc: "Our representative will call you shortly to verify your order.",
    nextStep2Title: "Fast home delivery",
    nextStep2Desc: "Inspect your parcel on arrival and pay cash to the rider.",
    backToPage: "Back to product page",
  },
};

async function ThankYouContent({ params, searchParams }) {
  const { slug } = await params;
  const sp = await searchParams;

  const lang = sp?.lang === "en" ? "en" : "bn";
  const t = COPY[lang];
  const orderId = typeof sp?.order === "string" ? sp.order : "";
  const product = typeof sp?.product === "string" ? sp.product : "";
  const customer = typeof sp?.name === "string" ? sp.name : "";
  const qty = Number(sp?.qty) || 1;
  const total = Number(sp?.total) || 0;
  const pixelId = typeof sp?.pixel === "string" ? sp.pixel : "";
  const eventId = typeof sp?.eid === "string" ? sp.eid : "";

  return (
    <div lang={lang} className="min-h-screen bg-[#ECECE8] px-4 py-8 font-bangla text-ink sm:py-14">
      {pixelId ? (
        <ThankYouPixel
          pixelId={pixelId}
          eventId={eventId}
          slug={slug}
          productName={product}
          total={total}
          quantity={qty}
        />
      ) : null}
      <div className="mx-auto max-w-xl overflow-hidden rounded-xl border border-line bg-surface shadow-card">
        {/* Top confirmation header */}
        <div className="border-b border-line bg-[#FAF9F7] px-6 py-8 text-center sm:px-8">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700">
            <CheckCircle2 className="size-7" strokeWidth={1.75} />
          </span>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
            <span className="size-1.5 rounded-full bg-emerald-600" />
            {t.badge}
          </span>
          <h1 className="mt-3 text-2xl leading-snug font-bold text-ink sm:text-[26px]">{t.title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-stone-text">{t.subtitle}</p>

          {orderId ? (
            <div className="mt-5 inline-flex items-center gap-2 rounded-md border border-line bg-surface py-1.5 pr-1.5 pl-3.5 shadow-micro">
              <span className="text-xs text-muted">{t.orderId}</span>
              <span className="text-sm font-bold text-ink tabular-nums">{orderId}</span>
              <CopyButton value={orderId} label="Copy Order ID" />
            </div>
          ) : null}
        </div>

        {/* Order receipt summary */}
        <div className="space-y-6 p-6 sm:p-8">
          {(product || total > 0) ? (
            <div className="rounded-lg border border-line bg-[#FBFAF8] p-4 sm:p-5">
              <h2 className="text-xs font-semibold tracking-[0.05em] text-muted uppercase">{t.summaryTitle}</h2>
              <dl className="mt-3.5 space-y-2.5 text-sm">
                {product ? (
                  <div className="flex justify-between gap-4">
                    <dt className="text-stone-text">{t.product}</dt>
                    <dd className="text-right font-medium text-ink">{product}</dd>
                  </div>
                ) : null}
                {customer ? (
                  <div className="flex justify-between gap-4">
                    <dt className="text-stone-text">{t.customer}</dt>
                    <dd className="text-right font-medium text-ink">{customer}</dd>
                  </div>
                ) : null}
                <div className="flex justify-between gap-4">
                  <dt className="text-stone-text">{t.quantity}</dt>
                  <dd className="text-right font-medium text-ink tabular-nums">{qty}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-stone-text">{t.payment}</dt>
                  <dd className="text-right font-medium text-ink">{t.paymentValue}</dd>
                </div>
                {total > 0 ? (
                  <div className="flex justify-between gap-4 border-t border-line pt-3 text-base font-bold text-ink">
                    <dt>{t.total}</dt>
                    <dd className="text-emerald-800 tabular-nums">{formatBDT(total)}</dd>
                  </div>
                ) : null}
              </dl>
            </div>
          ) : null}

          {/* Next steps */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-lg border border-line bg-surface p-3.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-recessed text-ink">
                <PhoneCall className="size-4" strokeWidth={1.75} />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">{t.nextStep1Title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-stone-text">{t.nextStep1Desc}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-lg border border-line bg-surface p-3.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-recessed text-ink">
                <Truck className="size-4" strokeWidth={1.75} />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">{t.nextStep2Title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-stone-text">{t.nextStep2Desc}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center gap-3 border-t border-line pt-5">
            <Link
              href={`/p/${slug}`}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-line bg-surface px-4 text-sm font-medium text-ink shadow-micro transition-colors hover:border-zinc-300 hover:bg-[#FCFCFB]"
            >
              <ArrowLeft className="size-4" strokeWidth={1.75} />
              {t.backToPage}
            </Link>
            <p className="inline-flex items-center gap-1.5 text-xs text-muted">
              <ShieldCheck className="size-3.5" strokeWidth={1.75} />
              Powered by {APP_NAME}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ThankYouPage({ params, searchParams }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#ECECE8] text-sm text-muted">
          Loading confirmation...
        </div>
      }
    >
      <ThankYouContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
