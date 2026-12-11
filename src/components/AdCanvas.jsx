import { Download } from "lucide-react";
import { Image } from "@/components/ui/image";

export default function AdCanvas({ ad }) {
  return (
    <div className="overflow-hidden rounded-[26px] bg-[hsl(28_14%_10%)] shadow-[0_40px_80px_-50px_rgba(28,20,12,0.7)]">
      <div className="relative aspect-[4/5] w-full">
        <Image
          src={ad.ad_image_url}
          alt={`Advertisement for ${ad.sephora_product_name || ad.product_name}`}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent px-6 pb-7 pt-24 sm:px-8">
          <p className="font-campaign text-[11px] font-medium uppercase tracking-[0.22em] text-white/70">
            {ad.sephora_brand || "Sephora"}
          </p>
          <p className="mt-2 max-w-md font-campaign text-[25px] font-medium leading-tight tracking-[-0.01em] text-white sm:text-[29px]">
            {ad.slogan}
          </p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 px-6 py-4">
        <p className="truncate text-[11px] uppercase tracking-[0.2em] text-white/50">
          {ad.sephora_product_name || ad.product_name}
        </p>
        <a
          href={ad.ad_image_url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.14em] text-white/80 transition-colors hover:border-white/50 hover:text-white"
        >
          <Download className="h-3 w-3" strokeWidth={2} />
          Open
        </a>
      </div>
    </div>
  );
}