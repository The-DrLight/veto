import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { generate } from "@/lib/ai.functions";
import type { GenerateData } from "@/lib/ai.schema";
import { parseClauses, type ParsedClause } from "@/lib/prompts";
import { SUGGESTER_DOC_TYPES, SUGGESTER_JURISDICTIONS } from "@/lib/constants";
import { FeatureShell } from "@/components/FeatureShell";
import { LoadingState } from "@/components/LoadingState";
import { CopyButton } from "@/components/CopyButton";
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
import { Plus } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/clauses")({
  head: () => ({
    meta: [
      { title: "Clause Suggester: Veto" },
      {
        name: "description",
        content: "Find missing standard protections in your draft Nigerian contract.",
      },
    ],
  }),
  component: ClausesPage,
});

function ClausesPage() {
  const generateFn = useServerFn(generate);
  const [draft, setDraft] = useState("");
  const [docType, setDocType] = useState<string>("Tenancy Agreement");
  const [jurisdiction, setJurisdiction] = useState<string>("Lagos State");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [clauses, setClauses] = useState<ParsedClause[] | null>(null);
  const [raw, setRaw] = useState("");

  async function onSuggest() {
    if (!draft.trim()) {
      setError(true);
      toast.error("Paste your draft contract first.");
      return;
    }
    setError(false);
    setLoading(true);
    setClauses(null);
    setRaw("");
    try {
      const res = await generateFn({
        data: { feature: "clauses", docType, jurisdiction, draft } as GenerateData,
      });
      if (!res.ok) toast.error(res.error);
      else {
        const parsed = parseClauses(res.content);
        setClauses(parsed);
        setRaw(res.content);
      }
    } catch {
      toast.error("Failed to suggest clauses.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <FeatureShell
      title="Clause Suggester"
      description="Identify standard Nigerian legal protections that are missing from your draft."
    >
      <div className="space-y-6">
        <div className="rounded-xl border border-border bg-card p-5 md:p-6">
          <Label htmlFor="draft">Draft contract</Label>
          <Textarea
            id="draft"
            rows={10}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              if (error) setError(false);
            }}
            placeholder="Paste the full draft contract here…"
            aria-invalid={error}
            className={error ? "border-destructive" : ""}
          />
          {error && <p className="mt-1 text-xs text-destructive">Required</p>}

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="doc">Document type</Label>
              <Select value={docType} onValueChange={setDocType}>
                <SelectTrigger id="doc">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SUGGESTER_DOC_TYPES.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="jur">Jurisdiction</Label>
              <Select value={jurisdiction} onValueChange={setJurisdiction}>
                <SelectTrigger id="jur">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SUGGESTER_JURISDICTIONS.map((j) => (
                    <SelectItem key={j} value={j}>
                      {j}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <Button onClick={onSuggest} disabled={loading} size="lg">
              {loading ? "Analysing…" : "Find Missing Clauses"}
            </Button>
          </div>
        </div>

        {loading && <LoadingState message="Identifying missing protections…" />}

        {!loading && clauses && clauses.length === 0 && raw && (
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold">Suggestions</h2>
              <CopyButton text={raw} />
            </div>
            <div className="whitespace-pre-wrap text-sm">{raw}</div>
          </div>
        )}

        {!loading && clauses && clauses.length > 0 && (
          <div className="space-y-3">
            <h2 className="font-serif text-xl font-semibold">
              {clauses.length} missing {clauses.length === 1 ? "clause" : "clauses"}
            </h2>
            {clauses.map((c, i) => (
              <div key={i} className="rounded-xl border border-border bg-card p-5">
                <div className="mb-2 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2">
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold-light text-gold-dark">
                      <Plus className="h-3.5 w-3.5" />
                    </span>
                    <h3 className="font-serif text-lg font-semibold">{c.name}</h3>
                  </div>
                  <CopyButton text={c.sample} label="Copy clause" />
                </div>
                <p className="mb-3 ml-8 text-sm text-muted-foreground">{c.why}</p>
                <pre className="document-paper ml-8 max-h-[280px] overflow-auto whitespace-pre-wrap rounded-md border border-border p-4">
                  {c.sample}
                </pre>
              </div>
            ))}
          </div>
        )}
      </div>
    </FeatureShell>
  );
}
