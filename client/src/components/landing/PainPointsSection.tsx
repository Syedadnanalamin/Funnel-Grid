import { XCircle } from "lucide-react";
import type { LandingPage } from "@/types/landingPage";

export function PainPointsSection({ page }: { page: LandingPage }) {
  const { content } = page;
  return (
    <section className="border-t border-line bg-[#FBFAF8] px-5 py-8">
      <h2 className="text-xl leading-snug font-bold text-ink">{content.painPointsTitle}</h2>
      <ul className="mt-5 space-y-2.5">
        {content.painPoints.map((point) => (
          <li key={point} className="flex items-start gap-3 rounded-lg border border-line bg-surface px-4 py-3 text-[15px] leading-relaxed text-ink">
            <XCircle className="mt-0.5 size-[18px] shrink-0 text-rose-500" strokeWidth={1.75} />
            {point}
          </li>
        ))}
      </ul>
    </section>
  );
}
