import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import PortraitUpload from "@/components/PortraitUpload";
import FileFormatSelect from "@/components/FileFormatSelect";
import AthleteSearch from "@/components/AthleteSearch";

function Step({ index, title, children }) {
  return (
    <section className="border-t border-border/80 py-7 first:border-t-0 first:pt-0">
      <div className="mb-4 flex items-baseline gap-3">
        <span className="font-mono text-[11px] text-primary/70">{index}</span>
        <Label className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">{title}</Label>
      </div>
      {children}
    </section>
  );
}

export default function PairingForm({ value, onChange, onSubmit, submitting }) {
  const canSubmit =
    value.productName.trim() &&
    value.athleteName.trim() &&
    value.personDescription.trim() &&
    value.file &&
    value.fileFormat &&
    (value.fileFormat !== "other" || value.customRatio.trim()) &&
    !submitting;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (canSubmit) onSubmit();
      }}
      className="rounded-[26px] border border-border/80 bg-card p-6 shadow-[0_1px_2px_rgba(28,20,12,0.04),0_18px_40px_-28px_rgba(28,20,12,0.28)] sm:p-9"
    >
      <Step index="01" title="Athlete Name">
        <Input
          value={value.athleteName}
          onChange={(event) => onChange({ athleteName: event.target.value })}
          placeholder="Jordan Ellis"
          maxLength={120}
          className="h-12 rounded-xl border-input bg-background/60 px-4 text-[15px] placeholder:text-muted-foreground/60 focus-visible:ring-primary/30"
        />
        <AthleteSearch
          selected={value.athleteName}
          onSelect={(athleteName) => onChange({ athleteName })}
        />
      </Step>

      <Step index="02" title="Describe the Ad">
        <Textarea
          value={value.personDescription}
          onChange={(event) => onChange({ personDescription: event.target.value })}
          placeholder="Late forties, short silver hair, a worn navy chore coat, standing in a sunlit kitchen with a mug in one hand."
          rows={5}
          maxLength={1200}
          className="resize-none rounded-xl border-input bg-background/60 px-4 py-3.5 text-[15px] leading-relaxed placeholder:text-muted-foreground/60 focus-visible:ring-primary/30"
        />
        <p className="mt-2 text-right font-mono text-[10px] text-muted-foreground/70">
          {value.personDescription.length}/1200
        </p>
      </Step>

      <Step index="03" title="Product">
        <Input
          value={value.productName}
          onChange={(event) => onChange({ productName: event.target.value })}
          placeholder="Aurora wool throw"
          maxLength={120}
          className="h-12 rounded-xl border-input bg-background/60 px-4 text-[15px] placeholder:text-muted-foreground/60 focus-visible:ring-primary/30"
        />
      </Step>

      <Step index="04" title="Portrait">
        <PortraitUpload
          imageUrl={value.imageUrl}
          onFile={(file) => onChange({ file, imageUrl: file ? URL.createObjectURL(file) : "" })}
          onClear={() => onChange({ file: null, imageUrl: "" })}
        />
      </Step>

      <Step index="05" title="File Format">
        <FileFormatSelect
          value={value.fileFormat}
          onChange={(fileFormat) => onChange({ fileFormat })}
          customRatio={value.customRatio}
          onCustomRatioChange={(customRatio) => onChange({ customRatio })}
        />
      </Step>

      <div className="mt-2 flex flex-col gap-3 border-t border-border/80 pt-7 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[15px] leading-relaxed text-muted-foreground">
          All five parts are needed before a pairing can be saved.
        </p>
        <button
          type="submit"
          disabled={!canSubmit}
          className="inline-flex h-11 items-center justify-center rounded-full bg-foreground px-7 font-label text-[15px] font-medium tracking-wide text-background transition-all hover:bg-primary disabled:cursor-not-allowed disabled:bg-foreground/20 disabled:text-foreground/40"
        >
          {submitting ? "Saving…" : "Go"}
        </button>
      </div>
    </form>
  );
}