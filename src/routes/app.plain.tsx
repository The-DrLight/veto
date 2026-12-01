import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { generate } from "@/lib/ai.functions";
import type { GenerateData } from "@/lib/ai.schema";
import { PLAIN_LANGUAGES, PLAIN_ROLES } from "@/lib/constants";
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

export const Route = createFileRoute("/app/plain")({
  head: () => ({
    meta: [
      { title: "Plain English: Veto" },
      {
        name: "description",
        content:
          "Translate any legal clause into plain English, Nigerian Pidgin, Yoruba, Igbo, or Hausa.",
      },
    ],
  }),
  component: PlainPage,
});

function PlainPage() {
  const generateFn = useServerFn(generate);
  const [clause, setClause] = useState("");
  const [language, setLanguage] = useState("Simple English");
  const [role, setRole] = useState("Regular person");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState("");

  async function onTranslate() {
    if (!clause.trim()) {
      setError(true);
      toast.error("Paste a clause first.");
      return;
    }
    setError(false);
    setLoading(true);
    setOutput("");
    try {
      const res = await generateFn({
        data: { feature: "plain", language, role, clause } as GenerateData,
      });
      if (!res.ok) toast.error(res.error);
      else {
        setOutput(res.content);
      }
    } catch {
      toast.error("Translation failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <FeatureShell
      title="Plain English"
      description="Confused by a clause? Get a clear, conversational explanation in your language."
    >
      <div className="space-y-6">
        <div className="rounded-xl border border-border bg-card p-5 md:p-6">
          <Label htmlFor="clause">Paste a clause or legal term</Label>
          <Textarea
            id="clause"
            rows={8}
            value={clause}
            onChange={(e) => {
              setClause(e.target.value);
              if (error) setError(false);
            }}
            placeholder="e.g. The Tenant shall indemnify and hold harmless the Landlord against all claims arising from…"
            aria-invalid={error}
            className={error ? "border-destructive" : ""}
          />
          {error && <p className="mt-1 text-xs text-destructive">Required</p>}

          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div>
              <Label htmlFor="language">Explain in</Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger id="language">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PLAIN_LANGUAGES.map((l) => (
                    <SelectItem key={l} value={l}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="role">I am the</Label>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger id="role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PLAIN_ROLES.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button onClick={onTranslate} disabled={loading} className="w-full" size="lg">
                {loading ? "Translating…" : "Translate"}
              </Button>
            </div>
          </div>
        </div>

        {loading && <LoadingState message="Translating legalese…" />}
        {!loading && output && (
          <div className="rounded-xl border border-border bg-card p-5 md:p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold">In {language}</h2>
              <CopyButton text={output} />
            </div>
            <div className="whitespace-pre-wrap text-base leading-relaxed text-foreground">
              {output}
            </div>
          </div>
        )}
      </div>
    </FeatureShell>
  );
}
