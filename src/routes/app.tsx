import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { AppHeader } from "@/components/AppHeader";
import { Disclaimer } from "@/components/Disclaimer";
import { Scale } from "lucide-react";

export const Route = createFileRoute("/app")({
  component: AppLayout,
});

function AppLayout() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [loading, user, navigate]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-parchment">
        <Scale className="h-10 w-10 animate-pulse text-gold" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-parchment">
      <AppHeader />
      <div className="border-b border-border bg-warning-bg px-4 py-2 text-center text-xs text-foreground">
        Proof of concept. Not legal advice or legal representation.
      </div>
      <main className="pb-20">
        <Outlet />
      </main>
      <footer className="border-t border-border bg-card/40">
        <div className="mx-auto max-w-6xl px-4 py-6">
          <Disclaimer />
        </div>
      </footer>
    </div>
  );
}
