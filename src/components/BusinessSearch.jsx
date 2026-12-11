import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Search } from "lucide-react";
import { searchBusinesses } from "@/lib/server-fns";
import { Input } from "@/components/ui/input";

// Accepts a plain number as well as "500K", "1.5M" or "1,000,000".
function parseAmount(value) {
  const match = value.trim().replace(/,/g, "").match(/^(\d+(?:\.\d+)?)\s*([kKmM])?$/);
  if (!match) return undefined;
  const unit = (match[2] || "").toLowerCase();
  const multiplier = unit === "k" ? 1000 : unit === "m" ? 1000000 : 1;
  return Math.trunc(Number(match[1]) * multiplier);
}

export default function BusinessSearch() {
  const search = useServerFn(searchBusinesses);
  const [query, setQuery] = useState("");
  const [columns, setColumns] = useState([]);
  const [rows, setRows] = useState([]);
  const [connected, setConnected] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [costInput, setCostInput] = useState("");
  const [costField, setCostField] = useState(null);
  const [followerInput, setFollowerInput] = useState("");
  const [followerField, setFollowerField] = useState(null);
  const trimmedQuery = query.trim();
  const maxCost = parseAmount(costInput);
  const minFollowers = parseAmount(followerInput);
  const bothFilters = maxCost !== undefined && minFollowers !== undefined;
  const [refreshKey, setRefreshKey] = useState(0);
  const [isSample, setIsSample] = useState(false);
  const hasCriteria =
    Boolean(trimmedQuery) || maxCost !== undefined || minFollowers !== undefined;

  useEffect(() => {
    if (!hasCriteria) {
      let active = true;
      setLoading(true);
      setError("");
      (async () => {
        try {
          const res = await search({ data: { query: "" } });
          if (!active) return;
          setConnected(res.connected);
          setColumns(res.columns);
          setCostField(res.costField || null);
          setFollowerField(res.followerField || null);
          setRows(res.rows.slice(0, 2));
          setIsSample(true);
        } catch (err) {
          if (!active) return;
          setRows([]);
          setColumns([]);
          setIsSample(false);
        } finally {
          if (active) setLoading(false);
        }
      })();
      return () => {
        active = false;
      };
    }

    setIsSample(false);
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const res = await search({ data: { query: trimmedQuery, maxCost, minFollowers } });
        if (!active) return;
        setConnected(res.connected);
        setColumns(res.columns);
        setCostField(res.costField || null);
        setFollowerField(res.followerField || null);
        setRows(res.rows);
      } catch (err) {
        if (active) setError("The athletes database is unavailable right now.");
      } finally {
        if (active) setLoading(false);
      }
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [trimmedQuery, maxCost, minFollowers, refreshKey]);

  return (
    <div className="mt-9">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <div className="relative w-full max-w-xl">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search athletes"
            maxLength={120}
            className="h-11 rounded-xl border-input bg-background/60 pl-10 pr-4 text-[14px] placeholder:text-muted-foreground/60 focus-visible:ring-primary/30"
          />
        </div>
        <div className="w-full sm:w-[200px]">
          <label
            htmlFor="cost-per-feature"
            className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
          >
            Cost per Feature
          </label>
          <Input
            id="cost-per-feature"
            type="text"
            inputMode="numeric"
            maxLength={20}
            value={costInput}
            onChange={(event) => setCostInput(event.target.value)}
            placeholder="Max, e.g. 15000"
            className="h-11 rounded-xl border-input bg-background/60 px-4 text-[14px] placeholder:text-muted-foreground/60 focus-visible:ring-primary/30"
          />
        </div>
        <div className="w-full sm:w-[200px]">
          <label
            htmlFor="follower-count"
            className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
          >
            Follower Count
          </label>
          <Input
            id="follower-count"
            type="text"
            inputMode="numeric"
            maxLength={20}
            value={followerInput}
            onChange={(event) => setFollowerInput(event.target.value)}
            placeholder="Min, e.g. 500K"
            className="h-11 rounded-xl border-input bg-background/60 px-4 text-[14px] placeholder:text-muted-foreground/60 focus-visible:ring-primary/30"
          />
        </div>
        <button
          type="button"
          onClick={() => setRefreshKey((key) => key + 1)}
          disabled={!hasCriteria || loading}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-foreground px-6 font-label text-[14px] font-medium tracking-wide text-background transition-all hover:bg-primary disabled:cursor-not-allowed disabled:bg-foreground/20 disabled:text-foreground/40"
        >
          <Search className="h-4 w-4" />
          Search
        </button>
      </div>

      {maxCost !== undefined && costField === null ? (
        <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">
          This table has no Est. Cost field yet, so the cost filter has nothing to compare against.
        </p>
      ) : null}

      {minFollowers !== undefined && followerField === null ? (
        <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">
          This table has no follower count field yet, so the follower filter has nothing to compare against.
        </p>
      ) : null}

      {bothFilters && !loading && rows.length > 0 ? (
        <p className="mt-6 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          {rows.length} matching both: cost at or below {maxCost.toLocaleString("en-US")} and{" "}
          {minFollowers.toLocaleString("en-US")}+ followers
        </p>
      ) : null}

      {isSample && rows.length > 0 ? (
        <p className="mt-6 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Two athletes from the table
        </p>
      ) : null}

      {!hasCriteria && !isSample ? (
        <p className="mt-6 text-[13px] leading-relaxed text-muted-foreground">
          Type a name or set a cost or follower filter to search the athletes table.
        </p>
      ) : !connected ? (
        <p className="mt-6 text-[13px] leading-relaxed text-muted-foreground">
          The athletes database isn't connected yet.
        </p>
      ) : error ? (
        <p className="mt-6 text-[13px] leading-relaxed text-destructive">{error}</p>
      ) : loading && rows.length === 0 ? (
        <p className="mt-6 text-[13px] text-muted-foreground">Searching…</p>
      ) : rows.length === 0 ? (
        <p className="mt-6 text-[13px] text-muted-foreground">
          {isSample ? "The athletes table has no records yet." : "No athletes match that search."}
        </p>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-[22px] border border-border/80 bg-card shadow-[0_1px_2px_rgba(28,20,12,0.04),0_18px_40px_-28px_rgba(28,20,12,0.28)]">
          <table className="w-full min-w-[1000px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border/80 bg-secondary/40">
                {columns.map((column) => (
                  <th
                    key={column}
                    className="whitespace-nowrap px-4 py-3 text-[10px] uppercase tracking-[0.18em] text-muted-foreground"
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-border/60 align-top last:border-0">
                  {columns.map((column) => (
                    <td
                      key={column}
                      className="max-w-[280px] px-4 py-3 text-[13px] leading-relaxed text-foreground/90"
                    >
                      {row.values[column] ? (
                        <span className="line-clamp-3">{row.values[column]}</span>
                      ) : (
                        <span className="text-muted-foreground/50">—</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {loading && rows.length > 0 ? (
        <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Searching…</p>
      ) : null}
    </div>
  );
}