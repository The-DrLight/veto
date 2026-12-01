import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { generate } from "@/lib/ai.functions";
import type { GenerateData } from "@/lib/ai.schema";
import { parseRisks, type ParsedRisk } from "@/lib/prompts";
import { SCAN_ROLES } from "@/lib/constants";
import { FeatureShell } from "@/components/FeatureShell";
import { LoadingState } from "@/components/LoadingState";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ShieldCheck, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/scan")({
  head: () => ({
    meta: [
      { title: "Scan & Flag: Veto" },
      {
        name: "description",
        content:
          "Paste a Nigerian contract and get colour-coded risk flags from your role's perspective.",
      },
    ],
  }),
  component: ScanPage,
});

const STYLES: Record<ParsedRisk["level"], { card: string; badge: string; label: string }> = {
  HIGH: {
    card: "border-l-4 border-l-destructive bg-danger-bg",
    badge: "bg-destructive text-destructive-foreground",
    label: "High risk",
  },
  MEDIUM: {
    card: "border-l-4 border-l-warning-fg bg-warning-bg",
    badge: "bg-warning-fg text-white",
    label: "Medium risk",
  },
  LOW: {
    card: "border-l-4 border-l-success-fg bg-success-bg",
    badge: "bg-success-fg text-white",
    label: "Low risk",
  },
};

function ScanPage() {
  const generateFn = useServerFn(generate);
  const [contract, setContract] = useState("");
  const [role, setRole] = useState<string>("Tenant");
  const [errors, setErrors] = useState<{ contract?: boolean }>({});
  const [loading, setLoading] = useState(false);
  const [risks, setRisks] = useState<ParsedRisk[] | "none" | null>(null);

  async function onScan() {
    if (!contract.trim()) {
      setErrors({ contract: true });
      toast.error("Paste a contract first.");
      return;
    }
    setErrors({});
    setLoading(true);
    setRisks(null);
    try {
      const res = await generateFn({ data: { feature: "scan", role, contract } as GenerateData });
      if (!res.ok) {
        toast.error(res.error);
      } else {
        const parsed = parseRisks(res.content);
        setRisks(parsed);
      }
    } catch {
      toast.error("Scan failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <FeatureShell
      title="Scan & Flag"
      description="Paste any contract or clause. We'll surface risky, unfair, or exploitative terms from your perspective."
    >
      <div className="space-y-6">
        <div className="rounded-xl border border-border bg-card p-5 md:p-6">
          <div className="grid gap-4 md:grid-cols-[1fr_240px]">
            <div>
              <Label htmlFor="contract">Paste your contract or clause</Label>
              <Textarea
                id="contract"
                rows={12}
                value={contract}
                onChange={(e) => {
                  setContract(e.target.value);
                  if (errors.contract) setErrors({});
                }}
                placeholder="Paste the full contract or specific clauses here…"
                aria-invalid={errors.contract}
                className={errors.contract ? "border-destructive" : ""}
              />
              {errors.contract && <p className="mt-1 text-xs text-destructive">Required</p>}
            </div>
            <div>
              <Label htmlFor="role">Your role</Label>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger id="role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SCAN_ROLES.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={onScan} disabled={loading} className="mt-4 w-full" size="lg">
                {loading ? "Scanning…" : "Scan for Risks"}
              </Button>
            </div>
          </div>
        </div>

        {loading && <LoadingState message="Scanning for risks…" />}

        {!loading && risks === "none" && (
          <div className="flex items-center gap-3 rounded-xl border border-success-fg/30 bg-success-bg p-5 text-success-fg">
            <ShieldCheck className="h-6 w-6 shrink-0" />
            <div>
              <p className="font-serif text-lg font-semibold">No major risks detected</p>
              <p className="text-sm opacity-90">
                From your perspective as {role}, this contract appears reasonable. Still review with
                a lawyer before signing.
              </p>
            </div>
          </div>
        )}

        {!loading && Array.isArray(risks) && risks.length === 0 && (
          <div className="rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground">
            We couldn't parse a structured response. Try pasting a more focused excerpt.
          </div>
        )}

        {!loading && Array.isArray(risks) && risks.length > 0 && (
          <div className="space-y-3">
            <h2 className="font-serif text-xl font-semibold">
              {risks.length} {risks.length === 1 ? "issue" : "issues"} found
            </h2>
            {risks.map((r, i) => {
              const s = STYLES[r.level];
              return (
                <div key={i} className={`rounded-lg p-5 ${s.card}`}>
                  <div className="mb-2 flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${s.badge}`}
                    >
                      <AlertTriangle className="h-3 w-3" />
                      {s.label}
                    </span>
                    <h3 className="font-serif text-base font-semibold text-foreground">
                      {r.clause}
                    </h3>
                  </div>
                  <p className="text-sm text-foreground/90">{r.problem}</p>
                  <p className="mt-2 text-sm italic text-success-fg">→ {r.fix}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </FeatureShell>
  );
}
