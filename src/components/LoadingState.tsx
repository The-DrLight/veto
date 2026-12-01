import { Loader2, Scale } from "lucide-react";

export function LoadingState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-border bg-card p-10 text-center">
      <div className="relative">
        <Scale className="h-10 w-10 text-gold" strokeWidth={1.5} />
        <Loader2 className="absolute -bottom-2 -right-2 h-5 w-5 animate-spin text-foreground" />
      </div>
      <p className="font-serif text-lg text-foreground">{message}</p>
      <p className="text-xs text-muted-foreground">Working with Nigerian legal context…</p>
    </div>
  );
}
