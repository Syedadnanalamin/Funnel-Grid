import type { LandingPage } from "@/types/landingPage";
import { ProductVisual } from "./ProductVisual";

export function GallerySection({ page }: { page: LandingPage }) {
  const { content } = page;
  return (
    <section className="border-t border-line bg-[#FBFAF8] px-5 py-8">
      <h2 className="text-xl leading-snug font-bold text-ink">{content.galleryTitle}</h2>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {content.gallery.map((caption, index) => (
          <ProductVisual
            key={caption}
            caption={caption}
            imageUrl={page.galleryImages?.[index]}
            variant={index}
            className="aspect-square"
          />
        ))}
      </div>
    </section>
  );
}
