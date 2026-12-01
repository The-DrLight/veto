# Veto

**Your legal edge.** An AI assistant for Nigerian legal documents (proof of concept).

- **Draft** tenancy, employment, NDA, affidavit, partnership and service agreements
- **Scan & Flag** risky clauses, colour-coded HIGH / MEDIUM / LOW for your role
- **Plain English** explanations in English, Nigerian Pidgin, Yoruba, Igbo or Hausa
- **Negotiation Coach** playbook with exact phrasing
- **Clause Suggester** for missing standard protections

Every result is saved to a per-user History page.

> **Proof of concept. Not legal advice or legal representation.** Veto is not a law firm and creates no lawyer-client relationship. Output is AI-generated, may be wrong or cite non-existent law, and has not been reviewed by a lawyer. Always consult a qualified Nigerian lawyer before signing or acting on anything.

## Stack

- [TanStack Start](https://tanstack.com/start) (React 19, Vite), Tailwind CSS v4, shadcn/ui
- Supabase: email/password auth and Postgres with row-level security
- Cloudflare Workers for hosting
- Any OpenAI-compatible chat-completions API for the model

## Architecture and security model

All AI calls go through one server function, `generate` ([src/lib/ai.functions.ts](src/lib/ai.functions.ts)):

1. **Authenticated.** A Supabase JWT is required and verified server-side.
2. **No client-controlled prompts.** The client sends only a feature name plus validated form values (closed enums and length caps, see [ai.schema.ts](src/lib/ai.schema.ts)). System prompts live in server-only code ([prompts.server.ts](src/lib/prompts.server.ts)), and user text is delimited and treated as untrusted data.
3. **Rate limited per user** (10 per 10 minutes, 40 per day), counted from the `generations` table.
4. **History is written server-side**, so it matches what was generated.
5. Provider keys exist only as server secrets and are never bundled.

The database enforces RLS on every table, whitelists `profiles.user_type`, and revokes API access to the signup trigger (see `supabase/migrations`).

Known limits (it's a PoC): quota checks are not atomic under heavy parallel bursts; there is no CAPTCHA or email-domain filtering on signup; no security headers/CSP are set at the edge yet.

## Setup

Requires Node 22+.

```bash
npm install
cp .env.example .env          # client-side Supabase vars
cp .dev.vars.example .dev.vars  # server secrets (Supabase + AI provider)
npm run dev
```

1. Create a Supabase project and apply `supabase/migrations/*.sql` in order (SQL editor or `supabase db push`).
2. Put the project URL and publishable key in `.env` and `.dev.vars`.
3. Set `AI_API_KEY` and `AI_MODEL` (and optionally `AI_BASE_URL`) in `.dev.vars`.
4. In Supabase → Authentication, review email confirmation, password rules and redirect URLs for your domain.

| Variable | Where | Purpose |
|---|---|---|
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` | `.env` | Browser Supabase client (public by design) |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | `.dev.vars` / Worker secrets | Server-side token verification and RLS queries |
| `AI_API_KEY`, `AI_MODEL`, `AI_BASE_URL` | `.dev.vars` / Worker secrets | Model provider (OpenAI-compatible) |

## Deploy (Cloudflare Workers)

```bash
npx wrangler secret put SUPABASE_URL
npx wrangler secret put SUPABASE_PUBLISHABLE_KEY
npx wrangler secret put AI_API_KEY
npx wrangler secret put AI_MODEL
npm run deploy
```

Provide the two `VITE_*` variables at build time.

## Scripts

`npm run dev` · `build` · `typecheck` · `lint` · `format`

## License

MIT, see [LICENSE](LICENSE).
