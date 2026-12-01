import { DISCLAIMER } from "@/lib/constants";

export function Disclaimer({ className = "" }: { className?: string }) {
  return <p className={`text-xs italic text-muted-foreground ${className}`}>{DISCLAIMER}</p>;
}
