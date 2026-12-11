import { createFileRoute } from "@tanstack/react-router";
import { ArchiveGrid } from "@/components/ArchiveGrid";

export const Route = createFileRoute("/_authed/ads/")({
  head: () => ({
    meta: [
      { title: "Archive — Pairing" },
      { name: "description", content: "Every ad you've composed, kept in one place." },
    ],
  }),
  component: ArchivePage,
});

function ArchivePage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 pt-12 sm:px-8 lg:pt-16">
      <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Archive</p>
      <h1 className="mt-5 font-display text-[40px] leading-[1.05] tracking-[-0.02em] text-foreground sm:text-[52px]">
        Every pairing, <span className="italic text-primary">kept.</span>
      </h1>
      <div className="mt-10">
        <ArchiveGrid />
      </div>
    </main>
  );
}