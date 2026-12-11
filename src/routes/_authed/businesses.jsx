import { createFileRoute } from "@tanstack/react-router";
import BusinessSearch from "@/components/BusinessSearch";

export const Route = createFileRoute("/_authed/businesses")({
  head: () => ({
    meta: [
      { title: "Businesses — Podium" },
      { name: "description", content: "Search the businesses database and compare them side by side." },
    ],
  }),
  component: BusinessesPage,
});

function BusinessesPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 pt-12 sm:px-8 lg:pt-16">
      <div className="max-w-3xl">
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Businesses</p>
        <h1 className="mt-5 font-display text-[40px] leading-[1.02] tracking-[-0.02em] text-foreground sm:text-[56px]">
          Every brand,
          <br />
          <span className="italic text-primary">in one table.</span>
        </h1>
        <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
          Search the businesses database. The top 20 matches appear below with every field from the table.
        </p>
      </div>

      <BusinessSearch />
    </main>
  );
}