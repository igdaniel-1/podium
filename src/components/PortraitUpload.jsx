import { useRef } from "react";
import { ImagePlus } from "lucide-react";
import { cn } from "@/lib/utils";

export default function PortraitUpload({ imageUrl, onFile, onClear }) {
  const inputRef = useRef(null);

  return (
    <div className="flex items-start gap-5">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={cn(
          "group relative aspect-[4/5] w-28 shrink-0 overflow-hidden rounded-2xl border border-dashed transition-colors sm:w-32",
          imageUrl ? "border-transparent" : "border-input bg-secondary/70 hover:border-primary/50",
        )}
      >
        {imageUrl ? (
          <img src={imageUrl} alt="Portrait preview" className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground transition-colors group-hover:text-primary">
            <ImagePlus className="h-5 w-5" strokeWidth={1.5} />
            <span className="text-[10px] uppercase tracking-[0.18em]">Add</span>
          </span>
        )}
      </button>

      <div className="pt-1">
        <p className="text-[15px] font-medium text-foreground">Portrait of the person</p>
        <p className="mt-1 max-w-[15rem] text-[15px] leading-relaxed text-muted-foreground">
          A clear, well-lit photo. JPG or PNG, up to 10&nbsp;MB.
        </p>
        <div className="mt-3 flex items-center gap-4">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="text-[15px] font-medium text-primary underline decoration-primary/30 underline-offset-4 transition-colors hover:decoration-primary"
          >
            {imageUrl ? "Replace photo" : "Choose a file"}
          </button>
          {imageUrl ? (
            <button
              type="button"
              onClick={onClear}
              className="text-[15px] text-muted-foreground transition-colors hover:text-foreground"
            >
              Remove
            </button>
          ) : null}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => onFile(event.target.files?.[0] ?? null)}
      />
    </div>
  );
}