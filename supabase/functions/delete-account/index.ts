// supabase/functions/delete-account/index.ts
// Settings → Delete account (deleteAccount() in src/lib/supabase-auth.ts).
// Checks the caller's own sign-in token, then deletes that user from Supabase
// Auth with the service role. public.user_accounts references auth.users with
// "on delete cascade", and is also deleted explicitly first, so the saved
// progress, learner profiles and settings go with the account.
// Classrooms, homework and Study Pods are not tied to an account (they only
// hold the nicknames pupils typed), so they are not touched.
//
// Deploy with verify_jwt = false (see config.toml): the function checks the
// token itself through /auth/v1/user, which works with both the legacy JWT
// secret and the newer signing keys.

import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const EXACT_ALLOWED_ORIGINS = new Set([
  "https://sabimaths.vercel.app",
  "https://www.sabimaths.vercel.app",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
]);
const VERCEL_PREVIEW_RE = /^https:\/\/(?:sabimaths|tactile-workshop)(?:-[a-z0-9-]+)?\.vercel\.app$/i;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isAllowedOrigin(origin: string): boolean {
  if (EXACT_ALLOWED_ORIGINS.has(origin) || VERCEL_PREVIEW_RE.test(origin)) return true;
  const extra = (Deno.env.get("ALLOWED_ORIGIN") ?? "").trim();
  return Boolean(extra && origin === extra);
}

function buildCorsHeaders(origin: string | null): Record<string, string> {
  const allowOrigin = origin && isAllowedOrigin(origin) ? origin : "https://sabimaths.vercel.app";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

function reply(body: Record<string, unknown>, status: number, cors: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  const cors = buildCorsHeaders(origin);

  if (origin && !isAllowedOrigin(origin)) return reply({ ok: false, error: "Origin not allowed." }, 403, cors);
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ ok: false, error: "Method not allowed." }, 405, cors);

  const url = (Deno.env.get("SUPABASE_URL") ?? "").replace(/\/+$/, "");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const apikey = req.headers.get("apikey")?.trim() ?? "";
  if (!url || !serviceKey) return reply({ ok: false, error: "Account deletion is not set up yet." }, 500, cors);
  if (!apikey) return reply({ ok: false, error: "Missing API key." }, 401, cors);

  const auth = req.headers.get("authorization") ?? "";
  const token = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  if (!token) return reply({ ok: false, error: "Please sign in again." }, 401, cors);

  // 1. Who is asking? Only the signed-in user can delete their own account.
  const who = await fetch(`${url}/auth/v1/user`, {
    headers: { apikey, Authorization: `Bearer ${token}` },
  });
  if (!who.ok) return reply({ ok: false, error: "Please sign in again." }, 401, cors);
  const user = (await who.json().catch(() => ({}))) as { id?: unknown };
  const userId = typeof user.id === "string" && UUID_RE.test(user.id) ? user.id : "";
  if (!userId) return reply({ ok: false, error: "Please sign in again." }, 401, cors);

  const admin = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` };

  // 2. Saved progress, learner profiles and settings.
  const rows = await fetch(`${url}/rest/v1/user_accounts?user_id=eq.${userId}`, {
    method: "DELETE",
    headers: { ...admin, Prefer: "return=minimal" },
  });
  if (!rows.ok) {
    console.error("delete user_accounts failed", rows.status, await rows.text().catch(() => ""));
    return reply({ ok: false, error: "Could not delete your saved progress. Try again." }, 502, cors);
  }

  // 3. The sign-in itself (email, Google link, sessions).
  const del = await fetch(`${url}/auth/v1/admin/users/${userId}`, { method: "DELETE", headers: admin });
  if (!del.ok && del.status !== 404) {
    console.error("delete auth user failed", del.status, await del.text().catch(() => ""));
    return reply({ ok: false, error: "Could not delete your account. Try again." }, 502, cors);
  }

  return reply({ ok: true }, 200, cors);
});
