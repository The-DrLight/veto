export type ParsedRisk = {
  level: "HIGH" | "MEDIUM" | "LOW";
  clause: string;
  problem: string;
  fix: string;
};

export function parseRisks(text: string): ParsedRisk[] | "none" {
  if (text.trim() === "NO_RISKS_FOUND") return "none";
  const blocks = text
    .split(/\n---\n|\n---|\n\n---\n\n/)
    .map((b) => b.trim())
    .filter(Boolean);
  const out: ParsedRisk[] = [];
  for (const block of blocks) {
    const level = /RISK_LEVEL:\s*(HIGH|MEDIUM|LOW)/i.exec(block)?.[1]?.toUpperCase();
    const clause = /CLAUSE:\s*([\s\S]*?)(?=\n[A-Z_]+:|$)/i.exec(block)?.[1]?.trim();
    const problem = /PROBLEM:\s*([\s\S]*?)(?=\n[A-Z_]+:|$)/i.exec(block)?.[1]?.trim();
    const fix = /FIX:\s*([\s\S]*?)(?=\n[A-Z_]+:|$)/i.exec(block)?.[1]?.trim();
    if (level && clause && problem && fix) {
      out.push({ level: level as ParsedRisk["level"], clause, problem, fix });
    }
  }
  return out;
}

export type ParsedClause = {
  name: string;
  why: string;
  sample: string;
};

export function parseClauses(text: string): ParsedClause[] {
  const blocks = text
    .split(/\n---\n|\n---|\n\n---\n\n/)
    .map((b) => b.trim())
    .filter(Boolean);
  const out: ParsedClause[] = [];
  for (const block of blocks) {
    const name = /CLAUSE NAME:\s*([\s\S]*?)(?=\n\d\.|\nWHY|\nSAMPLE|$)/i.exec(block)?.[1]?.trim();
    const why = /WHY IT MATTERS:\s*([\s\S]*?)(?=\n\d\.|\nSAMPLE|$)/i.exec(block)?.[1]?.trim();
    const sample = /SAMPLE LANGUAGE:\s*([\s\S]*?)$/i.exec(block)?.[1]?.trim();
    if (name && why && sample) out.push({ name, why, sample });
  }
  return out;
}
