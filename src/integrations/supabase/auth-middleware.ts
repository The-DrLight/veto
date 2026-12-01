import { createMiddleware } from "@tanstack/react-start";
import { getRequest, setResponseStatus } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";
import { supabase as browserClient } from "./client";

// 403 rather than 401: under the local Cloudflare dev proxy (miniflare/undici) a 401 from a server
// function surfaces as an opaque "fetch failed" 500, while 403 passes through intact.
// Server functions serialise thrown Errors and honour the response status, whereas a thrown
// Response is not handled consistently across runtimes. Set the status, then throw an Error.
function fail(status: number, message: string): Error {
  setResponseStatus(status);
  return new Error(message);
}

export const requireSupabaseAuth = createMiddleware({ type: "function" })
  .client(async ({ next }) => {
    // Attach the signed-in user's access token to every server-function call.
    const { data } = await browserClient.auth.getSession();
    const token = data.session?.access_token;
    return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
  })
  .server(async ({ next }) => {
    const SUPABASE_URL = process.env.SUPABASE_URL;
    const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;

    if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
      console.error("SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY are not set.");
      throw fail(500, "Server is not configured.");
    }

    const authHeader = getRequest()?.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      throw fail(403, "Unauthorized");
    }

    const token = authHeader.slice("Bearer ".length).trim();
    if (!token) {
      throw fail(403, "Unauthorized");
    }

    const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    });

    let claims: { sub?: string } | null = null;
    try {
      const { data, error } = await supabase.auth.getClaims(token);
      if (!error) claims = data?.claims ?? null;
    } catch {
      // Malformed tokens can throw instead of returning an error.
    }
    if (!claims?.sub) {
      throw fail(403, "Unauthorized");
    }

    return next({
      context: {
        supabase,
        userId: claims.sub,
        claims,
      },
    });
  });
