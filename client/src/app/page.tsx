import Link from "next/link";
import {
  ArrowRight,
  Check,
  ExternalLink,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { APP_NAME, SUPPORT_EMAIL } from "@/lib/config";
import { PLANS } from "@/lib/mockData";
import { cn, formatBDT } from "@/lib/utils";

const steps = [
  {
    number: "01",
    title: "Enter product details",
    description:
      "Add your product name, offer price, Dhaka/outside delivery fees, and pick Bangla or English copy.",
    icon: Sparkles,
  },
  {
    number: "02",
    title: "Publish a fast COD page",
    description:
      "Get a mobile-first page on a clean slug with built-in phone validation, incomplete lead capture, and Pixel hooks.",
    icon: Layers,
  },
  {
    number: "03",
    title: "Confirm & dispatch",
    description:
      "Review pending orders in one queue, block fake numbers, and push confirmed parcels to Steadfast in one click.",
    icon: Truck,
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Sticky navbar */}
      <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur-[2px]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-8">
            <Logo href="/" />
            <nav className="hidden items-center gap-6 text-sm text-stone-text md:flex">
              <a href="#how-it-works" className="transition-colors hover:text-ink">
                How it works
              </a>
              <a href="#pricing" className="transition-colors hover:text-ink">
                Pricing
              </a>
              <Link href="/p/sundarban-honey" className="inline-flex items-center gap-1 transition-colors hover:text-ink">
                Live Demo
                <ExternalLink className="size-3.5 text-muted" strokeWidth={1.75} />
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <ButtonLink href="/login" variant="ghost" size="sm">
              Login
            </ButtonLink>
            <ButtonLink href="/register" variant="primary" size="sm">
              Get Started
              <ArrowRight className="size-3.5" strokeWidth={1.75} />
            </ButtonLink>
          </div>
        </div>
      </header>

      {/* Asymmetric hero */}
      <section className="bg-grid-light border-b border-line">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:py-24">
          <div>
            <Badge tone="emerald" className="mb-5">
              Built for Bangladeshi F-commerce
            </Badge>
            <h1 className="text-[36px] leading-[1.08] font-semibold tracking-[-0.035em] text-ink sm:text-[48px]">
              High-converting COD landing pages, ready in minutes.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-text sm:text-[17px]">
              Turn any Facebook ad product into a fast, mobile-first Bangla or English order page. Capture incomplete
              leads, verify orders, and ship with one click.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href="/register" variant="brand" size="lg">
                Create your first page
                <ArrowRight className="size-4" strokeWidth={1.75} />
              </ButtonLink>
              <ButtonLink href="/p/sundarban-honey" variant="secondary" size="lg">
                View live COD page
              </ButtonLink>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-stone-text">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-brand" strokeWidth={1.75} />
                No coding required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="size-4 text-brand" strokeWidth={1.75} />
                Bangla &amp; English layouts
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="size-4 text-brand" strokeWidth={1.75} />
                Steadfast courier ready
              </span>
            </div>
          </div>

          {/* Realistic browser + live order toast mockup */}
          <div className="relative">
            <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-card">
              {/* Browser chrome */}
              <div className="flex items-center gap-2 border-b border-line bg-recessed px-3.5 py-2.5">
                <span className="flex gap-1.5">
                  <span className="size-2.5 rounded-full bg-line-strong" />
                  <span className="size-2.5 rounded-full bg-line-strong" />
                  <span className="size-2.5 rounded-full bg-line-strong" />
                </span>
                <div className="mx-auto flex h-6 max-w-[260px] flex-1 items-center justify-center gap-1.5 rounded border border-line bg-surface px-2.5 text-[11px] text-stone-text">
                  <Lock className="size-3 text-muted" strokeWidth={1.75} />
                  <span className="truncate">pageflow.app/p/sundarban-honey</span>
                </div>
                <Badge tone="emerald" className="h-5 px-1.5 text-[10px]">
                  Live
                </Badge>
              </div>

              {/* Page preview interior */}
              <div className="grid gap-5 p-5 sm:grid-cols-[1.1fr_0.9fr]">
                <div className="font-bangla">
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                    সীমিত সময়ের অফার
                  </span>
                  <h2 className="mt-2.5 text-lg leading-snug font-bold text-ink">
                    সুন্দরবনের খাঁটি চাকের মধু (১ কেজি)
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-text">
                    ১০০% প্রাকৃতিক ও ল্যাব টেস্টেড। ঘরে বসে ক্যাশ অন ডেলিভারিতে অর্ডার করুন।
                  </p>
                  <div className="mt-4 flex items-baseline gap-2.5">
                    <span className="text-xs text-muted line-through tabular-nums">৳1,450</span>
                    <span className="text-2xl font-bold text-ink tabular-nums">৳1,090</span>
                    <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                      Save ৳360
                    </span>
                  </div>
                  <div className="mt-4 space-y-2 rounded-md border border-line bg-recessed p-3 text-xs">
                    <div className="flex items-center justify-between text-stone-text">
                      <span>Inside Dhaka</span>
                      <span className="font-medium text-ink tabular-nums">৳60</span>
                    </div>
                    <div className="flex items-center justify-between text-stone-text">
                      <span>Outside Dhaka</span>
                      <span className="font-medium text-ink tabular-nums">৳120</span>
                    </div>
                  </div>
                  <div className="mt-4 flex h-9 items-center justify-center rounded-md bg-brand text-xs font-semibold text-white">
                    এখনই অর্ডার করুন
                  </div>
                </div>

                {/* Live metrics column inside mockup */}
                <div className="flex flex-col justify-between gap-3 rounded-lg border border-line bg-[#FAF9F7] p-3.5">
                  <div>
                    <p className="text-[11px] font-medium tracking-[0.04em] text-muted uppercase">Today&apos;s funnel</p>
                    <div className="mt-2.5 grid grid-cols-2 gap-2">
                      <div className="rounded-md border border-line bg-surface p-2.5">
                        <p className="text-[11px] text-muted">Orders</p>
                        <p className="mt-0.5 text-lg font-semibold text-ink tabular-nums">29</p>
                      </div>
                      <div className="rounded-md border border-line bg-surface p-2.5">
                        <p className="text-[11px] text-muted">Conv. rate</p>
                        <p className="mt-0.5 text-lg font-semibold text-brand tabular-nums">3.5%</p>
                      </div>
                    </div>
                  </div>

                  {/* Live order toast card */}
                  <div className="rounded-md border border-emerald-200 bg-surface p-3 shadow-micro">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800">
                        <span className="size-1.5 rounded-full bg-emerald-600" />
                        New COD Order
                      </span>
                      <span className="text-[11px] text-muted tabular-nums">Just now</span>
                    </div>
                    <p className="mt-1.5 text-xs font-medium text-ink">Nusrat Jahan · Mirpur 10</p>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-stone-text">
                      <span className="tabular-nums">PF-10248 · Qty 2</span>
                      <span className="font-semibold text-ink tabular-nums">৳2,240</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-step workflow strip */}
      <section id="how-it-works" className="border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-[0.08em] text-brand uppercase">How it works</p>
            <h2 className="mt-2 text-2xl font-semibold text-ink sm:text-[30px]">
              From product photo to confirmed courier parcel.
            </h2>
          </div>
          <div className="mt-10 grid divide-y divide-line rounded-lg border border-line bg-surface md:grid-cols-3 md:divide-x md:divide-y-0">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.number} className="p-6 sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-muted tabular-nums">{step.number}</span>
                    <Icon className="size-4 text-stone-text" strokeWidth={1.75} />
                  </div>
                  <h3 className="mt-5 text-base font-semibold text-ink">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-text">{step.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-lg">
            <p className="text-xs font-semibold tracking-[0.08em] text-brand uppercase">Pricing</p>
            <h2 className="mt-2 text-2xl font-semibold text-ink sm:text-[30px]">
              Simple monthly plans in BDT.
            </h2>
            <p className="mt-2 text-sm text-stone-text">
              No per-order commission. Upgrade or renew anytime as your ad volume grows.
            </p>
          </div>
          <p className="text-xs text-muted">All plans include SSL hosting &amp; unlimited COD orders.</p>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={cn(
                "flex flex-col rounded-lg border bg-surface p-6 shadow-micro transition-[border-color] duration-150",
                plan.highlighted ? "border-brand ring-1 ring-brand/15" : "border-line hover:border-zinc-300",
              )}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-ink">{plan.name}</h3>
                {plan.highlighted ? <Badge tone="emerald">Most Popular</Badge> : null}
              </div>
              <p className="mt-1.5 text-[13px] text-stone-text">{plan.description}</p>
              <div className="mt-6 flex items-baseline gap-1 border-b border-line pb-6">
                <span className="text-3xl font-semibold text-ink tabular-nums">{formatBDT(plan.priceBdt)}</span>
                <span className="text-xs text-muted">/ month</span>
              </div>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm text-ink">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-brand" strokeWidth={2} />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <ButtonLink
                href="/register"
                variant={plan.highlighted ? "brand" : "secondary"}
                className="mt-8 w-full"
              >
                Choose {plan.name}
              </ButtonLink>
            </div>
          ))}
        </div>
      </section>

      {/* Compact dark footer */}
      <footer className="border-t border-line bg-ink text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6">
          <div>
            <Logo href="/" inverted />
            <p className="mt-2 text-xs text-white/60">
              COD landing pages and order operations for Bangladeshi F-commerce teams.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-white/70">
            <a href="#how-it-works" className="hover:text-white">
              How it works
            </a>
            <a href="#pricing" className="hover:text-white">
              Pricing
            </a>
            <Link href="/login" className="hover:text-white">
              Login
            </Link>
            <a href={`mailto:${SUPPORT_EMAIL}`} className="hover:text-white">
              {SUPPORT_EMAIL}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
