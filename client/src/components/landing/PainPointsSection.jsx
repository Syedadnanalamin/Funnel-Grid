import { XCircle } from "lucide-react";

export function PainPointsSection({ page }) {
  const { content } = page;
  return (
    <section className="border-t border-line bg-[#FBFAF8] px-5 py-8 @2xl:px-10 @2xl:py-12">
      <h2 className="text-xl leading-snug font-bold text-ink @2xl:text-2xl">{content.painPointsTitle}</h2>
      <ul className="mt-5 grid gap-3 @2xl:grid-cols-2">
        {content.painPoints.map((point) => (
          <li
            key={point}
            className="flex items-start gap-3 rounded-lg border border-line bg-surface px-4 py-3.5 text-[15px] leading-relaxed text-ink"
          >
            <XCircle className="mt-0.5 size-[18px] shrink-0 text-rose-500" strokeWidth={1.75} />
            {point}
          </li>
        ))}
      </ul>
    </section>
  );
}
