import { Link, useLocation } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import {
  Scale,
  FileText,
  ShieldAlert,
  Languages,
  Handshake,
  ListChecks,
  History,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const tabs = [
  { to: "/app/draft", label: "Draft Document", icon: FileText },
  { to: "/app/scan", label: "Scan & Flag", icon: ShieldAlert },
  { to: "/app/plain", label: "Plain English", icon: Languages },
  { to: "/app/negotiate", label: "Negotiation Coach", icon: Handshake },
  { to: "/app/clauses", label: "Clause Suggester", icon: ListChecks },
] as const;

export function AppHeader() {
  const { user, signOut } = useAuth();
  const loc = useLocation();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-parchment/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-foreground">
            <Scale className="h-5 w-5 text-gold" strokeWidth={1.8} />
          </div>
          <div className="leading-tight">
            <div className="font-serif text-lg font-bold tracking-tight">Veto</div>
            <div className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              Your Legal Edge
            </div>
          </div>
        </Link>

        <div className="hidden items-center gap-2 md:flex">
          {user && (
            <>
              <Link to="/app/history">
                <Button variant="ghost" size="sm" className="gap-1.5">
                  <History className="h-4 w-4" /> History
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={signOut} className="gap-1.5">
                <LogOut className="h-4 w-4" /> Sign out
              </Button>
            </>
          )}
          {!user && (
            <Link to="/auth">
              <Button size="sm">Sign in</Button>
            </Link>
          )}
        </div>

        <button className="md:hidden" onClick={() => setOpen((v) => !v)} aria-label="Menu">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {user && (
        <nav className="border-t border-border bg-card/40">
          <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-2 py-1.5">
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = loc.pathname.startsWith(t.to);
              return (
                <Link
                  key={t.to}
                  to={t.to}
                  className={`flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-foreground text-primary-foreground"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="whitespace-nowrap">{t.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}

      {open && user && (
        <div className="border-t border-border bg-card md:hidden">
          <div className="flex flex-col gap-1 p-3">
            <Link
              to="/app/history"
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-2 text-sm hover:bg-secondary"
            >
              History
            </Link>
            <button
              onClick={() => {
                setOpen(false);
                signOut();
              }}
              className="rounded-md px-3 py-2 text-left text-sm hover:bg-secondary"
            >
              Sign out
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
