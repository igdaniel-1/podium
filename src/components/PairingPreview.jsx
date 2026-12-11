import { cn } from "@/lib/utils";
import { Image } from "@/components/ui/image";

const SAMPLE_IMAGE =
  "https://base44.app/api/apps/6b1c3755398021622c884f97/files/mp/public/6b1c3755398021622c884f97/e1c39f6f171202a4034aa11b514be450_chalk-hands.png";

export default function PairingPreview({ productName, athleteName, personDescription, imageUrl }) {
  const isBlank = !productName && !personDescription && !imageUrl;

  return (
    <div className="lg:sticky lg:top-24">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">Preview</span>
        <span className="rounded-full border border-border px-2.5 py-0.5 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          {isBlank ? "Sample" : "Live"}
        </span>
      </div>

      <div className="overflow-hidden rounded-[26px] bg-[hsl(28_14%_10%)] text-[hsl(40_33%_96%)] shadow-[0_30px_60px_-40px_rgba(28,20,12,0.65)]">
        <div className="relative aspect-[5/4] w-full overflow-hidden bg-[hsl(28_12%_16%)]">
          {imageUrl ? (
            <img src={imageUrl} alt="The person" className="h-full w-full object-cover" />
          ) : (
            <Image
              src={SAMPLE_IMAGE}
              alt="Chalked hands over a chalk bowl"
              className="h-full w-full object-cover"
              fittingType="fill"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[hsl(28_14%_10%)] via-transparent to-transparent" />
        </div>

        <div className="px-6 pb-7 pt-5 sm:px-7">
          <p className="text-[10px] uppercase tracking-[0.24em] text-[hsl(40_20%_70%)]">Product</p>
          <h2
            className={cn(
              "mt-2 font-display text-[26px] sm:text-[30px]",
              productName ? "text-[hsl(40_33%_96%)]" : "text-[hsl(40_20%_70%)]/50",
            )}
          >
            {productName || "Untitled product"}
          </h2>

          <div className="mt-5 h-px w-full bg-[hsl(40_20%_70%)]/15" />

          <p className="mt-5 text-[10px] uppercase tracking-[0.24em] text-[hsl(40_20%_70%)]">Athlete</p>
          <p
            className={cn(
              "mt-1 font-display text-[19px]",
              athleteName ? "text-[hsl(40_33%_96%)]" : "text-[hsl(40_20%_70%)]/50",
            )}
          >
            {athleteName || "Athlete name"}
          </p>

          <p
            className={cn(
              "mt-3 text-[15px] leading-relaxed",
              personDescription ? "text-[hsl(40_20%_86%)]" : "text-[hsl(40_20%_70%)]/50",
            )}
          >
            {personDescription || "Describe the athlete and this space fills in as you type."}
          </p>
        </div>
      </div>

      <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
        After saving, we search the web for that product, write the slogan, and paint the ad.
      </p>
    </div>
  );
}