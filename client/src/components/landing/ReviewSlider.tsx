"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import type { LandingPage } from "@/types/landingPage";
import { cn } from "@/lib/utils";

export function ReviewSlider({ page }: { page: LandingPage }) {
  const { content } = page;
  const trackRef = useRef<HTMLDivElement>(null);

  function scroll(direction: 1 | -1) {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * track.clientWidth * 0.85, behavior: "smooth" });
  }

  return (
    <section className="border-t border-line px-5 py-8">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl leading-snug font-bold text-ink">{content.reviewsTitle}</h2>
        <div className="flex gap-1.5">
          {[-1, 1].map((direction) => (
            <button
              key={direction}
              type="button"
              aria-label={direction === -1 ? "Previous review" : "Next review"}
              onClick={() => scroll(direction as 1 | -1)}
              className="inline-flex size-8 items-center justify-center rounded-md border border-line bg-surface text-ink transition-colors hover:border-zinc-300"
            >
              {direction === -1 ? (
                <ChevronLeft className="size-4" strokeWidth={1.75} />
              ) : (
                <ChevronRight className="size-4" strokeWidth={1.75} />
              )}
            </button>
          ))}
        </div>
      </div>
      <div ref={trackRef} className="scrollbar-none mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto">
        {content.reviews.map((review) => (
          <figure
            key={review.name}
            className="w-[85%] shrink-0 snap-start rounded-lg border border-line bg-surface p-4"
          >
            <div className="flex gap-0.5" aria-label={`${review.rating} out of 5`}>
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  className={cn("size-4", index < review.rating ? "fill-amber-400 text-amber-400" : "text-line-strong")}
                  strokeWidth={1.5}
                />
              ))}
            </div>
            <blockquote className="mt-3 text-[15px] leading-relaxed text-ink">“{review.text}”</blockquote>
            <figcaption className="mt-4 flex items-center gap-2.5 border-t border-line pt-3">
              <span className="flex size-8 items-center justify-center rounded-full bg-recessed text-sm font-semibold text-stone-text">
                {review.name.slice(0, 1)}
              </span>
              <span>
                <span className="block text-sm font-semibold text-ink">{review.name}</span>
                <span className="block text-xs text-muted">{review.location}</span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
