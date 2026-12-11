import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Download, RefreshCw, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { paintAd, researchProduct } from "@/lib/server-fns";
import AdCanvas from "@/components/AdCanvas";
import ProductMatch from "@/components/ProductMatch";
import GenerationStages from "@/components/GenerationStages";

export const Route = createFileRoute("/_authed/ads/$adId")({
  head: () => ({ meta: [{ title: "Your advertisement — Pairing" }] }),
  component: AdPage,
});

function AdPage() {
  const { adId } = Route.useParams();
  const navigate = useNavigate();
  const research = useServerFn(researchProduct);
  const paint = useServerFn(paintAd);
  const [ad, setAd] = useState(null);
  const [stage, setStage] = useState("research");
  const [error, setError] = useState("");
  const started = useRef(false);

  const run = async () => {
    setError("");
    try {
      let current = await base44.entities.Ad.get(adId);
      setAd(current);
      if (current.status === "ready" && current.ad_image_url) {
        setStage("done");
        return;
      }
      if (!current.slogan) {
        setStage("research");
        current = await research({ data: { id: adId } });
        setAd(current);
      }
      setStage("paint");
      current = await paint({ data: { id: adId } });
      setAd(current);
      setStage("done");
    } catch (err) {
      setError(err?.message || "The studio hit a snag.");
      setStage("error");
    }
  };

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adId]);

  const regenerate = async () => {
    setStage("paint");
    setError("");
    try {
      const updated = await paint({ data: { id: adId } });
      setAd(updated);
      setStage("done");
    } catch (err) {
      setError(err?.message || "The studio hit a snag.");
      setStage("error");
    }
  };

  const remove = async () => {
    await base44.entities.Ad.delete(adId);
    navigate({ to: "/ads" });
  };

  const ready = stage === "done" && ad?.ad_image_url;

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 pt-10 sm:px-8 lg:pt-14">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/ads"
          className="inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
          Archive
        </Link>
        <button
          type="button"
          onClick={remove}
          className="inline-flex items-center gap-1.5 text-[12px] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-destructive"
        >
          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
          Delete
        </button>
      </div>

      <div className="mt-9 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_0.85fr] lg:gap-14">
        <div>
          {ready ? (
            <AdCanvas ad={ad} />
          ) : stage === "error" ? (
            <div className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-3 rounded-[26px] border border-dashed border-border bg-card/60 px-8 text-center">
              <p className="font-display text-2xl text-foreground">The studio stalled.</p>
              <p className="max-w-xs text-[15px] leading-relaxed text-muted-foreground">
                {error || "Something went wrong while composing the ad."}
              </p>
            </div>
          ) : (
            <div className="flex aspect-[4/5] w-full items-center justify-center rounded-[26px] border border-border/70 bg-card/60">
              <div className="flex flex-col items-center gap-3 text-muted-foreground">
                <RefreshCw className="h-5 w-5 animate-spin" strokeWidth={1.5} />
                <span className="text-[10px] uppercase tracking-[0.24em]">Working</span>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-8">
          {ad ? (
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground">Slogan</p>
              <p className="mt-4 font-display text-[30px] text-foreground sm:text-[36px]">
                {ad.slogan || "—"}
              </p>
              <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
                {ad.sephora_brand ? `${ad.sephora_brand} · ` : ""}
                {ad.sephora_product_name || ad.product_name}
              </p>
            </div>
          ) : null}

          {!ready && stage !== "error" ? <GenerationStages stage={stage} /> : null}

          {ad?.sephora_product_name ? <ProductMatch ad={ad} /> : null}

          {ad?.person_description ? (
            <div className="rounded-[22px] border border-border/80 bg-card p-5">
              <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">The athlete</p>
              {ad.athlete_name ? (
                <p className="mt-2 font-display text-[19px] leading-tight text-foreground">{ad.athlete_name}</p>
              ) : null}
              <p className="mt-2 text-[15px] leading-relaxed text-foreground/80">{ad.person_description}</p>
            </div>
          ) : null}

          {ready ? (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={regenerate}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-border px-5 text-[15px] font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.8} />
                Regenerate image
              </button>
              <a
                href={ad.ad_image_url}
                download={`${ad.athlete_name || "podium"}-pairing.jpg`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-border px-5 text-[15px] font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.8} />
                Download Image
              </a>
              <Link
                to="/"
                className="inline-flex h-10 items-center rounded-full bg-foreground px-5 text-[15px] font-medium text-background transition-colors hover:bg-primary"
              >
                New pairing
              </Link>
            </div>
          ) : null}

          {stage === "error" ? (
            <button
              type="button"
              onClick={run}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-5 text-[15px] font-medium text-background transition-colors hover:bg-primary"
            >
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.8} />
              Try again
            </button>
          ) : null}
        </div>
      </div>
    </main>
  );
}