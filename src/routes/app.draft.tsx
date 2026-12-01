import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { generate } from "@/lib/ai.functions";
import type { GenerateData } from "@/lib/ai.schema";
import { DOC_TYPES, JURISDICTIONS } from "@/lib/constants";
import { FeatureShell } from "@/components/FeatureShell";
import { LoadingState } from "@/components/LoadingState";
import { CopyButton } from "@/components/CopyButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FileText, Building2, Briefcase, Lock, Stamp, Users, Wrench } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/draft")({
  head: () => ({
    meta: [
      { title: "Draft Document: Veto" },
      {
        name: "description",
        content:
          "Generate a complete, Nigerian-law-compliant legal document from a structured intake form.",
      },
    ],
  }),
  component: DraftPage,
});

const DOC_ICONS: Record<string, typeof FileText> = {
  "Tenancy Agreement": Building2,
  "Employment Contract": Briefcase,
  NDA: Lock,
  Affidavit: Stamp,
  "Business Partnership Agreement": Users,
  "Service Agreement": Wrench,
};

type FieldDef = { key: string; label: string; type?: "text" | "textarea" | "date" | "number" };

const FIELDS: Record<string, FieldDef[]> = {
  "Tenancy Agreement": [
    { key: "landlord", label: "Landlord name" },
    { key: "tenant", label: "Tenant name" },
    { key: "property", label: "Property address" },
    { key: "rent", label: "Annual rent (₦)", type: "number" },
    { key: "duration", label: "Duration" },
    { key: "start", label: "Start date", type: "date" },
  ],
  "Employment Contract": [
    { key: "employer", label: "Employer / Company name" },
    { key: "employee", label: "Employee name" },
    { key: "title", label: "Job title" },
    { key: "salary", label: "Monthly salary (₦)", type: "number" },
    { key: "start", label: "Start date", type: "date" },
    { key: "probation", label: "Probation period" },
  ],
  NDA: [
    { key: "disclosing", label: "Disclosing party" },
    { key: "receiving", label: "Receiving party" },
    { key: "purpose", label: "Purpose of disclosure", type: "textarea" },
    { key: "period", label: "Confidentiality period" },
  ],
  Affidavit: [
    { key: "deponent", label: "Deponent full name" },
    { key: "address", label: "Deponent address" },
    { key: "purpose", label: "Purpose of affidavit" },
    { key: "facts", label: "Key facts to depose", type: "textarea" },
  ],
  "Business Partnership Agreement": [
    { key: "partner1", label: "Partner 1 name" },
    { key: "partner2", label: "Partner 2 name" },
    { key: "business", label: "Business name" },
    { key: "split", label: "Profit / equity split" },
    { key: "roles", label: "Roles and responsibilities", type: "textarea" },
  ],
  "Service Agreement": [
    { key: "provider", label: "Service provider name" },
    { key: "client", label: "Client name" },
    { key: "service", label: "Service description", type: "textarea" },
    { key: "fee", label: "Fee (₦)", type: "number" },
    { key: "duration", label: "Duration" },
  ],
};

function DraftPage() {
  const generateFn = useServerFn(generate);
  const [docType, setDocType] = useState<string>("Tenancy Agreement");
  const [jurisdiction, setJurisdiction] = useState<string>("Lagos State");
  const [values, setValues] = useState<Record<string, string>>({});
  const [extra, setExtra] = useState("");
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState("");

  const fields = FIELDS[docType];

  function setVal(k: string, v: string) {
    setValues((prev) => ({ ...prev, [k]: v }));
    if (errors[k] && v.trim()) setErrors((e) => ({ ...e, [k]: false }));
  }

  async function onGenerate() {
    const errs: Record<string, boolean> = {};
    for (const f of fields) {
      if (!values[f.key]?.trim()) errs[f.key] = true;
    }
    if (Object.keys(errs).length) {
      setErrors(errs);
      toast.error("Please fill in all required fields.");
      return;
    }
    setLoading(true);
    setOutput("");

    try {
      const res = await generateFn({
        data: {
          feature: "draft",
          docType,
          jurisdiction,
          fields: fields.map((f) => ({ label: f.label, value: values[f.key] })),
          extra: extra.trim() || undefined,
        } as GenerateData,
      });
      if (!res.ok) {
        toast.error(res.error);
      } else {
        setOutput(res.content);
      }
    } catch {
      toast.error("Failed to generate document.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <FeatureShell
      title="Draft Document"
      description="Choose a document type, fill in the details, and generate a complete Nigerian-law-compliant draft."
    >
      <div className="space-y-8">
        {/* Doc type grid */}
        <div>
          <Label className="mb-3 block">Document type</Label>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {DOC_TYPES.map((t) => {
              const Icon = DOC_ICONS[t] ?? FileText;
              const active = docType === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setDocType(t);
                    setValues({});
                    setErrors({});
                  }}
                  className={`group flex items-start gap-3 rounded-lg border p-4 text-left transition-all ${
                    active
                      ? "border-foreground bg-foreground text-primary-foreground shadow-sm"
                      : "border-border bg-card hover:border-gold/50 hover:bg-secondary/50"
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 shrink-0 ${active ? "text-gold" : "text-muted-foreground"}`}
                    strokeWidth={1.6}
                  />
                  <span className="text-sm font-medium leading-snug">{t}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Fields */}
        <div className="rounded-xl border border-border bg-card p-5 md:p-6">
          <h2 className="mb-4 font-serif text-lg font-semibold">{docType} details</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {fields.map((f) => (
              <div key={f.key} className={f.type === "textarea" ? "md:col-span-2" : ""}>
                <Label htmlFor={f.key}>{f.label}</Label>
                {f.type === "textarea" ? (
                  <Textarea
                    id={f.key}
                    rows={3}
                    value={values[f.key] ?? ""}
                    onChange={(e) => setVal(f.key, e.target.value)}
                    aria-invalid={errors[f.key]}
                    className={errors[f.key] ? "border-destructive" : ""}
                  />
                ) : (
                  <Input
                    id={f.key}
                    type={f.type ?? "text"}
                    value={values[f.key] ?? ""}
                    onChange={(e) => setVal(f.key, e.target.value)}
                    aria-invalid={errors[f.key]}
                    className={errors[f.key] ? "border-destructive" : ""}
                  />
                )}
                {errors[f.key] && <p className="mt-1 text-xs text-destructive">Required</p>}
              </div>
            ))}

            <div>
              <Label htmlFor="jurisdiction">Jurisdiction</Label>
              <Select value={jurisdiction} onValueChange={setJurisdiction}>
                <SelectTrigger id="jurisdiction">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {JURISDICTIONS.map((j) => (
                    <SelectItem key={j} value={j}>
                      {j}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="extra">Additional instructions (optional)</Label>
              <Textarea
                id="extra"
                rows={2}
                value={extra}
                onChange={(e) => setExtra(e.target.value)}
                placeholder="e.g. include a 3-month notice clause, arbitration in Lagos"
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <Button onClick={onGenerate} disabled={loading} size="lg">
              {loading ? "Drafting…" : "Generate Document"}
            </Button>
          </div>
        </div>

        {/* Output */}
        {loading && <LoadingState message="Drafting your document…" />}
        {!loading && output && (
          <div className="rounded-xl border border-border bg-card p-5 md:p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold">{docType}</h2>
              <CopyButton text={output} />
            </div>
            <pre className="document-paper max-h-[600px] overflow-auto whitespace-pre-wrap rounded-md border border-border p-5">
              {output}
            </pre>
          </div>
        )}
      </div>
    </FeatureShell>
  );
}
