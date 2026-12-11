import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import AdArchiveCard from "@/components/AdArchiveCard";

export function ArchiveGrid() {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    base44.entities.Ad.list({ sort: "-created_date", limit: 48 })
      .then((page) => {
        if (active) setAds(page.items ?? []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((key) => (
          <div key={key} className="animate-pulse rounded-[22px] border border-border/60 bg-card">
            <div className="aspect-[4/5] rounded-t-[22px] bg-secondary" />
            <div className="space-y-2 p-5">
              <div className="h-2 w-16 rounded-full bg-secondary" />
              <div className="h-3 w-3/4 rounded-full bg-secondary" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!ads.length) {
    return (
      <div className="rounded-[26px] border border-dashed border-border bg-card/50 px-8 py-20 text-center">
        <p className="font-display text-2xl text-foreground">Nothing kept yet.</p>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Compose your first pairing and it lands here, ad and all.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex h-10 items-center rounded-full bg-foreground px-6 text-[13px] font-medium text-background transition-colors hover:bg-primary"
        >
          Compose a pairing
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
      {ads.map((ad) => (
        <AdArchiveCard key={ad.id} ad={ad} />
      ))}
    </div>
  );
}