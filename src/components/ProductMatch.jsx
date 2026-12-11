import { ExternalLink, Star } from "lucide-react";
import { Image } from "@/components/ui/image";

export default function ProductMatch({ ad }) {
  const name = ad.sephora_product_name || ad.product_name;

  return (
    <div className="rounded-[22px] border border-border/80 bg-card p-5">
      <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">Top-ranked at Sephora</p>

      <div className="mt-4 flex gap-4">
        <div className="h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-secondary">
          {ad.sephora_image_url ? (
            <Image
              src={ad.sephora_image_url}
              alt={name}
              fittingType="fit"
              className="h-full w-full object-contain"
            />
          ) : null}
        </div>
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            {ad.sephora_brand || "Sephora"}
          </p>
          <h3 className="mt-1 font-display text-[17px] leading-snug text-foreground">{name}</h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-muted-foreground">
            {ad.sephora_price ? <span className="font-medium text-foreground">{ad.sephora_price}</span> : null}
            {typeof ad.sephora_rating === "number" ? (
              <span className="inline-flex items-center gap-1">
                <Star className="h-3 w-3 fill-primary text-primary" />
                {ad.sephora_rating.toFixed(1)}
              </span>
            ) : null}
            {typeof ad.sephora_review_count === "number" ? (
              <span>{ad.sephora_review_count.toLocaleString("en-US")} reviews</span>
            ) : null}
          </div>
        </div>
      </div>

      {ad.sephora_match_note ? (
        <p className="mt-4 border-t border-border/70 pt-4 text-[12.5px] leading-relaxed text-muted-foreground">
          {ad.sephora_match_note}
        </p>
      ) : null}

      {ad.sephora_url ? (
        <a
          href={ad.sephora_url}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-primary underline decoration-primary/30 underline-offset-4 transition-colors hover:decoration-primary"
        >
          View on Sephora
          <ExternalLink className="h-3 w-3" strokeWidth={2} />
        </a>
      ) : null}
    </div>
  );
}