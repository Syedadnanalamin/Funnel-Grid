import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Neutral product image placeholder. Replace with <Image> once real product
 * photos are uploaded / generated.
 */
export function ProductVisual({
  caption,
  className,
  variant = 0,
}: {
  caption: string;
  className?: string;
  variant?: number;
}) {
  const tones = ["bg-[#EFEDE6]", "bg-[#E8EDE9]", "bg-[#ECEAE4]", "bg-[#E6EAE8]"];
  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center gap-2 overflow-hidden rounded-lg border border-black/5",
        tones[variant % tones.length],
        className,
      )}
    >
      <div className="absolute inset-x-6 bottom-6 h-3 rounded-full bg-black/[0.06] blur-[2px]" aria-hidden />
      <div className="relative flex size-16 items-center justify-center rounded-xl border border-black/5 bg-white/70">
        <ImageIcon className="size-6 text-stone-text/70" strokeWidth={1.5} />
      </div>
      <span className="relative px-4 text-center text-xs font-medium text-stone-text">{caption}</span>
    </div>
  );
}
