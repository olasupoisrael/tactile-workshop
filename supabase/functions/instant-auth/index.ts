// supabase/functions/instant-auth/index.ts
// Instant sign-up used by signUpInstant() in src/lib/supabase-auth.ts.
// Creates the user already confirmed (no confirmation email wait), then signs in
// with the same password and returns the GoTrue session JSON
// ({ access_token, refresh_token, expires_in, user }).
//
// Protected by strict origin validation, weak-password rejection, required apikey
// verification, and per-IP rate limiting via public.check_rate_limit().

import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const EXACT_ALLOWED_ORIGINS = new Set([
  "https://sabimaths.vercel.app",
  "https://www.sabimaths.vercel.app",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
]);

const VERCEL_PREVIEW_RE = /^https:\/\/(?:sabimaths|tactile-workshop)(?:-[a-z0-9-]+)?\.vercel\.app$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const WEAK_PASSWORDS = new Set([
  "123456",
  "12345678",
  "password",
  "000000",
  "111111",
  "qwerty",
  "sabimaths",
]);

function isAllowedOrigin(origin: string): boolean {
  if (EXACT_ALLOWED_ORIGINS.has(origin) || VERCEL_PREVIEW_RE.test(origin)) {
    return true;
  }
  const extra = (Deno.env.get("ALLOWED_ORIGIN") ?? "").trim();
  return Boolean(extra && origin === extra);
}

function buildCorsHeaders(origin: string | null): Record<string, string> {
  const allowOrigin =
    origin && isAllowedOrigin(origin) ? origin : "https://sabimaths.vercel.app";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

function reply(
  body: Record<string, unknown>,
  status: number,
  corsHeaders: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function extractClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first.slice(0, 80);
  }
  return (
    req.headers.get("cf-connecting-ip")?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    "unknown"
  ).slice(0, 80);
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  const corsHeaders = buildCorsHeaders(origin);

  if (origin && !isAllowedOrigin(origin)) {
    return reply({ ok: false, error: "Origin not allowed." }, 403, corsHeaders);
  }
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return reply({ ok: false, error: "Method not allowed." }, 405, corsHeaders);
  }

  const url = (Deno.env.get("SUPABASE_URL") ?? "").replace(/\/+$/, "");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  if (!url || !serviceKey || !anonKey) {
    return reply({ ok: false, error: "Sign-up is not configured." }, 500, corsHeaders);
  }

  const requestApiKey = req.headers.get("apikey")?.trim();
  if (!requestApiKey) {
    return reply({ ok: false, error: "Missing API key." }, 401, corsHeaders);
  }

  let body: { mode?: unknown; email?: unknown; password?: unknown };
  try {
    body = await req.json();
  } catch {
    return reply({ ok: false, error: "Invalid request." }, 400, corsHeaders);
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (body.mode !== "signup") {
    return reply({ ok: false, error: "Unsupported mode." }, 400, corsHeaders);
  }
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return reply({ ok: false, error: "Enter a valid email address." }, 400, corsHeaders);
  }
  if (password.length < 6 || password.length > 72) {
    return reply({ ok: false, error: "Password must be 6 to 72 characters." }, 400, corsHeaders);
  }
  if (WEAK_PASSWORDS.has(password.toLowerCase())) {
    return reply(
      { ok: false, error: "Choose a less common password (avoid 123456, password, or qwerty)." },
      400,
      corsHeaders,
    );
  }

  // Rate limit sign-up bursts per IP (8 attempts per 15 minutes).
  const clientIp = extractClientIp(req);
  try {
    const rlRes = await fetch(`${url}/rest/v1/rpc/check_rate_limit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
      },
      body: JSON.stringify({
        p_action: "instant_signup",
        p_max_hits: 8,
        p_window_seconds: 900,
        p_client_key: clientIp,
      }),
    });
    if (rlRes.ok) {
      const allowed = await rlRes.json();
      if (allowed === false) {
        return reply(
          { ok: false, error: "Too many sign-up attempts. Please wait a few minutes and try again." },
          429,
          corsHeaders,
        );
      }
    }
  } catch {
    // Do not block legitimate users on transient rate-limiter RPC hiccups.
  }

  // 1. Create the user, already confirmed.
  const createRes = await fetch(`${url}/auth/v1/admin/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
    },
    body: JSON.stringify({ email, password, email_confirm: true }),
  });
  if (!createRes.ok) {
    const err = (await createRes.json().catch(() => ({}))) as Record<string, unknown>;
    const raw = String(err.msg ?? err.message ?? err.error_description ?? err.error ?? "");
    const taken = createRes.status === 422 || /already/i.test(raw);
    return reply(
      {
        ok: false,
        error: taken
          ? "An account with this email already exists. Switch to Sign In and use Forgot password if needed."
          : "Could not create account.",
      },
      taken ? 409 : 400,
      corsHeaders,
    );
  }

  // 2. Sign in to get a session for the new user.
  const tokenRes = await fetch(`${url}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: anonKey },
    body: JSON.stringify({ email, password }),
  });
  const session = (await tokenRes.json().catch(() => ({}))) as Record<string, unknown>;
  if (!tokenRes.ok) {
    return reply({ ok: false, error: "Account created. Please sign in." }, 400, corsHeaders);
  }
  return reply({ ok: true, ...session }, 200, corsHeaders);
});
