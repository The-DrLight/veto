import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { GenerateInput } from "./ai.schema";
import { buildPrompt } from "./prompts.server";

// Per-user quotas, enforced from the generations table (shared across all server instances).
const BURST = { windowMs: 10 * 60 * 1000, max: 10 };
const DAILY = { windowMs: 24 * 60 * 60 * 1000, max: 40 };
const AI_TIMEOUT_MS = 90_000;

export const generate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => GenerateInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const apiKey = process.env.AI_API_KEY;
    const model = process.env.AI_MODEL;
    const baseUrl = (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, "");
    if (!apiKey || !model) {
      console.error("AI_API_KEY / AI_MODEL are not configured.");
      return { ok: false as const, error: "AI service is not configured." };
    }

    for (const { windowMs, max } of [BURST, DAILY]) {
      const since = new Date(Date.now() - windowMs).toISOString();
      const { count, error } = await supabase
        .from("generations")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .gte("created_at", since);
      if (error) {
        console.error("quota check failed:", error.message);
        return { ok: false as const, error: "Could not verify usage limits. Try again." };
      }
      if ((count ?? 0) >= max) {
        return {
          ok: false as const,
          error: "Usage limit reached. Please wait a while before generating again.",
        };
      }
    }

    const built = buildPrompt(data);

    let content: string;
    try {
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        signal: AbortSignal.timeout(AI_TIMEOUT_MS),
        body: JSON.stringify({
          model,
          max_tokens: 6000,
          messages: [
            { role: "system", content: built.system },
            { role: "user", content: built.prompt },
          ],
        }),
      });

      if (res.status === 429) {
        return { ok: false as const, error: "The AI service is busy. Please try again shortly." };
      }
      if (!res.ok) {
        console.error("AI provider error:", res.status, (await res.text()).slice(0, 500));
        return { ok: false as const, error: `AI service error (${res.status}).` };
      }
      const json = await res.json();
      content = json?.choices?.[0]?.message?.content ?? "";
    } catch (e) {
      console.error("generate failed:", e);
      return { ok: false as const, error: "Could not reach the AI service." };
    }

    if (!content.trim()) return { ok: false as const, error: "Empty response from AI." };

    // History is written server-side so it always matches what was actually generated.
    const { error: saveError } = await supabase.from("generations").insert({
      user_id: userId,
      feature: data.feature,
      title: built.title.slice(0, 200),
      input: built.saved as never,
      output: content,
    });
    if (saveError) console.error("saving generation failed:", saveError.message);

    return { ok: true as const, content };
  });
