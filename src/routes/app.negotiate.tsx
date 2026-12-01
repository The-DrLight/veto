import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { generate } from "@/lib/ai.functions";
import type { GenerateData } from "@/lib/ai.schema";
import { NEGOTIATION_GOALS, NEGOTIATION_POSITIONS } from "@/lib/constants";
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
import { toast } from "sonner";

export const Route = createFileRoute("/app/negotiate")({
  head: () => ({
    meta: [
      { title: "Negotiation Coach: Veto" },
      {
        name: "description",
        content: "Get a practical clause-by-clause negotiation playbook for any Nigerian contract.",
      },
    ],
  }),
  component: NegotiatePage,
});

function NegotiatePage() {
  const generateFn = useServerFn(generate);
  const [contract, setContract] = useState("");
  const [position, setPosition] = useState<string>("Tenant (less leverage)");
  const [goal, setGoal] = useState<string>("Better terms overall");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState("");

  async function onCoach() {
    if (!contract.trim()) {
      setError(true);
      toast.error("Paste a contract or clauses first.");
      return;
    }
    setError(false);
    setLoading(true);
    setOutput("");

    try {
      const res = await generateFn({
        data: { feature: "negotiate", position, goal, contract } as GenerateData,
      });
      if (!res.ok) toast.error(res.error);
      else {
        setOutput(res.content);
      }
    } catch {
      toast.error("Failed to generate playbook.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <FeatureShell
      title="Negotiation Coach"
      description="A practical, clause-by-clause playbook with the exact phrasing to use."
    >
      <div className="space-y-6">
        <div className="rounded-xl border border-border bg-card p-5 md:p-6">
          <Label htmlFor="contract">Contract or clauses to negotiate</Label>
          <Textarea
            id="contract"
            rows={10}
            value={contract}
            onChange={(e) => {
              setContract(e.target.value);
              if (error) setError(false);
            }}
            aria-invalid={error}
            className={error ? "border-destructive" : ""}
          />
          {error && <p className="mt-1 text-xs text-destructive">Required</p>}

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="position">Your position</Label>
              <Select value={position} onValueChange={setPosition}>
                <SelectTrigger id="position">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {NEGOTIATION_POSITIONS.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="goal">Your main goal</Label>
              <Select value={goal} onValueChange={setGoal}>
                <SelectTrigger id="goal">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {NEGOTIATION_GOALS.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <Button onClick={onCoach} disabled={loading} size="lg">
              {loading ? "Building playbook…" : "Build Negotiation Playbook"}
            </Button>
          </div>
        </div>

        {loading && <LoadingState message="Building your negotiation playbook…" />}
        {!loading && output && (
          <div className="rounded-xl border border-border bg-card p-5 md:p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold">Your Playbook</h2>
              <CopyButton text={output} />
            </div>
            <div className="max-h-[600px] overflow-auto whitespace-pre-wrap rounded-md border border-border bg-secondary/30 p-5 text-sm leading-relaxed">
              {output}
            </div>
          </div>
        )}
      </div>
    </FeatureShell>
  );
}
