import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Search } from "lucide-react";
import { searchAthletes } from "@/lib/server-fns";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export default function AthleteSearch({ selected, onSelect }) {
  const search = useServerFn(searchAthletes);
  const [query, setQuery] = useState(selected || "");
  const [results, setResults] = useState([]);
  const [connected, setConnected] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const res = await search({ data: { query } });
        if (!active) return;
        setConnected(res.connected);
        setResults(res.results);
      } catch (err) {
        if (active) setError("Athlete search is unavailable right now.");
      } finally {
        if (active) setLoading(false);
      }
    }, query ? 350 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search the athlete database"
          maxLength={120}
          className="h-11 rounded-xl border-input bg-background/60 pl-10 pr-4 text-[14px] placeholder:text-muted-foreground/60 focus-visible:ring-primary/30"
        />
      </div>

      {!connected ? (
        <p className="text-[12px] leading-relaxed text-muted-foreground">
          The athlete database isn't connected yet.
        </p>
      ) : error ? (
        <p className="text-[12px] leading-relaxed text-destructive">{error}</p>
      ) : loading ? (
        <p className="text-[12px] text-muted-foreground">Searching…</p>
      ) : results.length === 0 ? (
        <p className="text-[12px] text-muted-foreground">No athletes match that search.</p>
      ) : (
        <ul className="max-h-72 divide-y divide-border/70 overflow-y-auto rounded-xl border border-border/80 bg-background/40">
          {results.map((athlete) => (
            <li key={athlete.id}>
              <button
                type="button"
                onClick={() => {
                  setQuery(athlete.name);
                  onSelect(athlete.name);
                }}
                className={cn(
                  "w-full px-4 py-2.5 text-left transition-colors hover:bg-primary/5",
                  selected === athlete.name && "bg-primary/5",
                )}
              >
                <span className="block text-[14px] font-medium leading-tight text-foreground">
                  {athlete.name}
                </span>
                {athlete.details.length ? (
                  <span className="mt-0.5 block text-[12px] leading-snug text-muted-foreground">
                    {athlete.details.map((detail) => `${detail.label}: ${detail.value}`).join(" · ")}
                  </span>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}