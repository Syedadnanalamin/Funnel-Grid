"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function ReviewSlider({ page }) {
  const { content } = page;
  const trackRef = useRef(null);

  function scroll(direction) {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * track.clientWidth * 0.85, behavior: "smooth" });
  }

  return (
    <section className="border-t border-line px-5 py-8 @2xl:px-10 @2xl:py-12">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl leading-snug font-bold text-ink @2xl:text-2xl">{content.reviewsTitle}</h2>
        <div className="flex gap-1.5 @2xl:hidden">
          {[-1, 1].map((direction) => (
            <button
              key={direction}
              type="button"
              aria-label={direction === -1 ? "Previous review" : "Next review"}
              onClick={() => scroll(direction)}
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

      {/* Horizontal swipe on mobile; clean multi-column grid on tablet/PC */}
      <div
        ref={trackRef}
        className="scrollbar-none mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto @2xl:grid @2xl:grid-cols-2 @2xl:gap-4 @2xl:overflow-visible @3xl:grid-cols-3"
      >
        {content.reviews.map((review) => (
          <figure
            key={review.name}
            className="flex w-[85%] shrink-0 snap-start flex-col justify-between rounded-lg border border-line bg-surface p-4 @2xl:w-auto"
          >
            <div>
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
            </div>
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
