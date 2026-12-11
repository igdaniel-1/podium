import { Link } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

function Mark() {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true" className="h-[26px] w-[26px]">
      <circle cx="11" cy="14" r="8" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="18" cy="14" r="8" fill="hsl(var(--primary))" fillOpacity="0.85" />
    </svg>
  );
}

export default function Layout({ children }) {
  const { logout } = useAuth();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5 text-foreground">
              <Mark />
              <span className="text-[13px] font-medium uppercase tracking-[0.34em]">Pairing</span>
            </Link>
            <nav className="hidden items-center gap-6 sm:flex">
              <Link
                to="/"
                className="text-[12px] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{ className: "text-foreground" }}
              >
                Compose
              </Link>
              <Link
                to="/ads"
                className="text-[12px] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{ className: "text-foreground" }}
              >
                Archive
              </Link>
            </nav>
          </div>
          <button
            type="button"
            onClick={() => logout()}
            className="flex items-center gap-2 rounded-full px-3 py-1.5 font-label text-[13px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.6} />
            Sign out
          </button>
        </div>
      </header>

      <div className="flex-1">{children}</div>

      <footer className="border-t border-border/70">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-5 py-7 text-[11px] uppercase tracking-[0.22em] text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>Pairing Studio</span>
          <span>Product · Person · Portrait</span>
        </div>
      </footer>
    </div>
  );
}