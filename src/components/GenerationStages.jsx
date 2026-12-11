import { cn } from "@/lib/utils";
import { Check, Loader2 } from "lucide-react";

const STEPS = [
  { key: "search", label: "Finding the top-ranked pick at Sephora" },
  { key: "slogan", label: "Writing the slogan" },
  { key: "paint", label: "Painting the advertisement" },
];

function statusFor(stepKey, stage) {
  if (stage === "done") return "done";
  if (stepKey === "paint") return stage === "paint" ? "active" : "pending";
  return stage === "research" ? "active" : "done";
}

export default function GenerationStages({ stage }) {
  return (
    <div className="rounded-[26px] border border-border/80 bg-card p-7 sm:p-9">
      <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">In the studio</p>
      <h2 className="mt-3 font-display text-2xl leading-snug text-foreground">
        Composing your advertisement
      </h2>
      <ul className="mt-7 space-y-4">
        {STEPS.map((step) => {
          const status = statusFor(step.key, stage);
          return (
            <li key={step.key} className="flex items-start gap-3.5">
              <span
                className={cn(
                  "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border",
                  status === "done" && "border-primary bg-primary text-primary-foreground",
                  status === "active" && "border-primary/40 bg-primary/5 text-primary",
                  status === "pending" && "border-border text-muted-foreground/50",
                )}
              >
                {status === "done" ? (
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                ) : status === "active" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={2} />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                )}
              </span>
              <span
                className={cn(
                  "text-[14px] leading-relaxed transition-colors",
                  status === "pending" ? "text-muted-foreground/60" : "text-foreground",
                )}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-8 border-t border-border/70 pt-5 text-[11px] leading-relaxed text-muted-foreground">
        The image usually takes around fifteen seconds. Keep this page open.
      </p>
    </div>
  );
}