import { CheckCircle2 } from "lucide-react";

export function BenefitsSection({ page }) {
  const { content } = page;
  return (
    <section className="border-t border-line px-5 py-8 @2xl:px-10 @2xl:py-12">
      <h2 className="text-xl leading-snug font-bold text-ink @2xl:text-2xl">{content.benefitsTitle}</h2>
      <div className="mt-5 grid gap-3.5 @xl:grid-cols-2 @3xl:grid-cols-3">
        {content.benefits.map((benefit) => (
          <div key={benefit.title} className="flex items-start gap-3 rounded-lg border border-line bg-surface p-4 @2xl:flex-col">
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
