import { CheckCircle2 } from "lucide-react";
import type { LandingPage } from "@/types/landingPage";

export function BenefitsSection({ page }: { page: LandingPage }) {
  const { content } = page;
  return (
    <section className="border-t border-line px-5 py-8">
      <h2 className="text-xl leading-snug font-bold text-ink">{content.benefitsTitle}</h2>
      <div className="mt-5 grid gap-3">
        {content.benefits.map((benefit) => (
          <div key={benefit.title} className="flex items-start gap-3 rounded-lg border border-line bg-surface p-4">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="size-[18px]" strokeWidth={1.75} />
            </span>
            <div>
              <h3 className="text-base font-semibold text-ink">{benefit.title}</h3>
              <p className="mt-1 text-[14px] leading-relaxed text-stone-text">{benefit.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
