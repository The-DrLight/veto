import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { FeatureShell } from "@/components/FeatureShell";
import { CopyButton } from "@/components/CopyButton";
import { Button } from "@/components/ui/button";
import { FEATURE_LABELS } from "@/lib/constants";
import { Trash2, Clock, FileText } from "lucide-react";
import { toast } from "sonner";

type Row = {
  id: string;
  feature: string;
  title: string;
  output: string;
  created_at: string;
};

export const Route = createFileRoute("/app/history")({
  head: () => ({
    meta: [{ title: "History: Veto" }],
  }),
  component: HistoryPage,
});

function HistoryPage() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  async function load() {
    const { data, error } = await supabase
      .from("generations")
      .select("id, feature, title, output, created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) {
      toast.error(error.message);
      setRows([]);
      return;
    }
    setRows(data ?? []);
  }

  useEffect(() => {
    load();
  }, []);

  async function onDelete(id: string) {
    const { error } = await supabase.from("generations").delete().eq("id", id);
    if (error) return toast.error(error.message);
    setRows((r) => (r ? r.filter((x) => x.id !== id) : r));
    if (openId === id) setOpenId(null);
  }

  return (
    <FeatureShell title="History" description="Everything you've generated, saved automatically.">
      {rows === null && <p className="text-sm text-muted-foreground">Loading…</p>}
      {rows && rows.length === 0 && (
        <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
          <FileText className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 font-serif text-lg">Nothing yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Generate your first document to see it here.
          </p>
          <Link to="/app/draft">
            <Button className="mt-4">Draft a document</Button>
          </Link>
        </div>
      )}
      {rows && rows.length > 0 && (
        <div className="space-y-3">
          {rows.map((r) => {
            const open = openId === r.id;
            return (
              <div key={r.id} className="rounded-xl border border-border bg-card">
                <div className="flex items-center justify-between gap-3 p-4">
                  <button
                    onClick={() => setOpenId(open ? null : r.id)}
                    className="flex flex-1 items-center gap-3 text-left"
                  >
                    <span className="rounded-md bg-foreground px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-gold">
                      {FEATURE_LABELS[r.feature] ?? r.feature}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-serif text-base font-semibold">{r.title}</p>
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {new Date(r.created_at).toLocaleString()}
                      </p>
                    </div>
                  </button>
                  <div className="flex items-center gap-2">
                    <CopyButton text={r.output} />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(r.id)}
                      aria-label="Delete"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
                {open && (
                  <div className="border-t border-border p-4">
                    <pre className="document-paper max-h-[500px] overflow-auto whitespace-pre-wrap rounded-md border border-border p-4">
                      {r.output}
                    </pre>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </FeatureShell>
  );
}
