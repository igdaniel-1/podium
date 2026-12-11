import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";

export default function AdArchiveCard({ ad }) {
  return (
    <Link
      to="/ads/$adId"
      params={{ adId: ad.id }}
      className="group block overflow-hidden rounded-[22px] border border-border/80 bg-card transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_24px_50px_-32px_rgba(28,20,12,0.4)]"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-secondary">
        {ad.ad_image_url ? (
          <Image
            src={ad.ad_image_url}
            alt={ad.sephora_product_name || ad.product_name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            {ad.status === "draft" ? "In progress" : "No image"}
          </div>
        )}
      </div>
      <div className="px-5 pb-5 pt-4">
        <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          {ad.sephora_brand || "Product"}
        </p>
        <h3 className="mt-1.5 truncate font-display text-lg leading-snug text-foreground">
          {ad.sephora_product_name || ad.product_name}
        </h3>
        {ad.slogan ? (
          <p className="mt-1.5 line-clamp-2 text-[13px] italic leading-snug text-muted-foreground">
            {ad.slogan}
          </p>
        ) : null}
      </div>
    </Link>
  );
}