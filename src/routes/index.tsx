import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import {
  Scale,
  FileText,
  ShieldAlert,
  Languages,
  Handshake,
  ListChecks,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Disclaimer } from "@/components/Disclaimer";
import { useAuth } from "@/lib/auth";
import heroImg from "@/assets/hero-law.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Veto: Your Legal Edge" },
      {
        name: "description",
        content:
          "AI-powered Nigerian legal platform. Draft documents, scan contracts for risks, translate legal language into Pidgin, Yoruba, Igbo or Hausa, and negotiate better terms.",
      },
      { property: "og:title", content: "Veto: Your Legal Edge" },
      {
        property: "og:description",
        content: "AI-assisted Nigerian legal drafting, risk scanning, and negotiation.",
      },
    ],
  }),
  component: Landing,
});

const features = [
  {
    icon: FileText,
    title: "Draft Document",
    desc: "Generate Nigerian-law-compliant tenancy, employment, NDA and more.",
  },
  {
    icon: ShieldAlert,
    title: "Scan & Flag",
    desc: "Spot risky, unfair or exploitative clauses for your role.",
  },
  {
    icon: Languages,
    title: "Plain English",
    desc: "Translate legalese into Pidgin, Yoruba, Igbo, Hausa or simple English.",
  },
  {
    icon: Handshake,
    title: "Negotiation Coach",
    desc: "Get a clause-by-clause playbook with exact phrasing to use.",
  },
  {
    icon: ListChecks,
    title: "Clause Suggester",
    desc: "Find the standard protections your draft is missing.",
  },
];

function Landing() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) navigate({ to: "/app/draft" });
  }, [loading, user, navigate]);

  return (
    <div className="min-h-screen bg-parchment">
      {/* Header */}
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-foreground">
              <Scale className="h-5 w-5 text-gold" strokeWidth={1.8} />
            </div>
            <div className="leading-tight">
              <div className="font-serif text-xl font-bold tracking-tight">Veto</div>
              <div className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                Your Legal Edge
              </div>
            </div>
          </Link>
          <Link to="/auth">
            <Button size="sm">Sign in</Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 py-12 md:py-20">
        <div className="grid gap-10 md:grid-cols-2 md:items-center">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold-light/40 px-3 py-1 text-xs font-medium text-gold-dark">
              <Sparkles className="h-3 w-3" />
              AI-powered Nigerian legal intelligence
            </div>
            <h1 className="font-serif text-5xl font-bold leading-[1.05] tracking-tight md:text-6xl">
              Legal clarity,
              <br />
              <span className="text-gold-dark">built for Nigeria.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base text-muted-foreground md:text-lg">
              Draft contracts, scan for risks, decode legalese in your language, and negotiate with
              confidence, all in one place.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/auth">
                <Button
                  size="lg"
                  className="gap-2 bg-foreground text-primary-foreground hover:bg-foreground/90"
                >
                  Get started free <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#features">
                <Button size="lg" variant="outline">
                  See features
                </Button>
              </a>
            </div>
            <Disclaimer className="mt-8 max-w-lg" />
          </div>
          <div className="relative">
            <div className="absolute -inset-4 -z-10 rounded-2xl bg-gradient-to-br from-gold-light/60 via-transparent to-transparent blur-2xl" />
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-lg">
              <img
                src={heroImg}
                alt="Gavel resting on legal documents"
                width={1536}
                height={1024}
                className="h-auto w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-border bg-card/40">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-20">
          <h2 className="font-serif text-3xl font-bold tracking-tight md:text-4xl">
            Five tools. One platform.
          </h2>
          <div className="gold-rule mt-3 max-w-[120px]" />
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="group rounded-xl border border-border bg-card p-6 transition-all hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-md"
                >
                  <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-md bg-foreground text-gold">
                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                  </div>
                  <h3 className="font-serif text-xl font-semibold">{f.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <Disclaimer />
          <p className="mt-3 text-[13px] text-muted-foreground">
            © {new Date().getFullYear()} Veto. Your Legal Edge.
          </p>
        </div>
      </footer>
    </div>
  );
}
