// supabase/functions/instant-auth/index.ts
// Instant sign-up used by signUpInstant() in src/lib/supabase-auth.ts.
// Creates the user already confirmed (no confirmation email), then signs in
// with the same password and returns the GoTrue session JSON
// ({ access_token, refresh_token, expires_in, user }).
//
// Called from the browser with only the publishable key, so JWT verification
// is turned off for this function in supabase/config.toml.
//
// Uses SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and SUPABASE_ANON_KEY, which
// Supabase provides to every Edge Function automatically.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function reply(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply({ ok: false, error: "Method not allowed." }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!url || !serviceKey || !anonKey) {
    return reply({ ok: false, error: "Sign-up is not configured." }, 500);
  }

  let body: { mode?: unknown; email?: unknown; password?: unknown };
  try {
    body = await req.json();
  } catch {
    return reply({ ok: false, error: "Invalid request." }, 400);
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (body.mode !== "signup") return reply({ ok: false, error: "Unsupported mode." }, 400);
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return reply({ ok: false, error: "Enter a valid email address." }, 400);
  }
  if (password.length < 6 || password.length > 72) {
    return reply({ ok: false, error: "Password must be 6 to 72 characters." }, 400);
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
          ? "An account with this email already exists. Please sign in."
          : "Could not create account.",
      },
      taken ? 409 : 400,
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
    return reply({ ok: false, error: "Account created. Please sign in." }, 400);
  }
  return reply({ ok: true, ...session });
});
