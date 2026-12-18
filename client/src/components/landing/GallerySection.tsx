import type { LandingPage } from "@/types/landingPage";
import { cn } from "@/lib/utils";
import { ProductVisual } from "./ProductVisual";

export function GallerySection({ page }: { page: LandingPage }) {
  const { content } = page;
  const count = Math.max(content.gallery.length, page.galleryImages?.length ?? 0);
  const items = Array.from({ length: Math.min(Math.max(count, 3), 4) }).map((_, index) => ({
    caption: content.gallery[index] ?? `Photo ${index + 1}`,
    imageUrl: page.galleryImages?.[index],
  }));

  return (
    <section className="border-t border-line bg-[#FBFAF8] px-5 py-8">
      <h2 className="text-xl leading-snug font-bold text-ink">{content.galleryTitle}</h2>
      <div className={cn("mt-5 grid gap-3", items.length === 3 ? "grid-cols-3" : "grid-cols-2")}>
        {items.map((item, index) => (
          <ProductVisual
            key={`${item.caption}-${index}`}
            caption={item.caption}
            imageUrl={item.imageUrl}
            variant={index}
            className="aspect-square"
          />
        ))}
      </div>
    </section>
  );
}
