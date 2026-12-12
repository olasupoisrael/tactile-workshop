// supabase/functions/delete-account/index.ts
// Settings → Delete account (requestAccountDeletion() in src/lib/supabase-auth.ts).
// Nothing is deleted straight away. The function:
//   1. checks the caller's own sign-in token,
//   2. insists that token came from an email code typed in the last 15 minutes
//      (so only whoever reads that inbox, usually the parent, can ask),
//   3. schedules deletion in public.account_deletions for 30 days later,
//   4. signs the account out on every phone,
//   5. emails you an alert when RESEND_API_KEY and FEEDBACK_NOTIFY_EMAIL are set.
// Signing in again within 30 days lets the person keep the account. A daily
// pg_cron job (migrations/20261209030000_account_deletions.sql) does the delete.
//
// Deploy with verify_jwt = false (see config.toml): the function checks the
// token itself through /auth/v1/user, which works with both the legacy JWT
// secret and the newer signing keys.

import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const EXACT_ALLOWED_ORIGINS = new Set([
  "https://sabimaths.app",
  "https://www.sabimaths.app",
  // Old address, kept while it still hands visitors over to sabimaths.app.
  "https://sabimaths.vercel.app",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
]);
const VERCEL_PREVIEW_RE = /^https:\/\/(?:sabimaths|tactile-workshop)(?:-[a-z0-9-]+)?\.vercel\.app$/i;
const GRACE_DAYS = 30;
const CODE_FRESH_SECONDS = 15 * 60;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isAllowedOrigin(origin: string): boolean {
  if (EXACT_ALLOWED_ORIGINS.has(origin) || VERCEL_PREVIEW_RE.test(origin)) return true;
  const extra = (Deno.env.get("ALLOWED_ORIGIN") ?? "").trim();
  return Boolean(extra && origin === extra);
}

function buildCorsHeaders(origin: string | null): Record<string, string> {
  const allowOrigin = origin && isAllowedOrigin(origin) ? origin : "https://sabimaths.app";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

/** Reads the claims of a token that /auth/v1/user has already accepted. */
function readClaims(token: string): Record<string, unknown> {
  try {
    const part = token.split(".")[1] ?? "";
    const json = atob(part.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(part.length / 4) * 4, "="));
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return {};
  }
}

/** True when the session was started by typing an email code in the last 15 minutes. */
function usedFreshEmailCode(claims: Record<string, unknown>): boolean {
  const amr = Array.isArray(claims.amr) ? claims.amr : [];
  const now = Math.floor(Date.now() / 1000);
  return amr.some((entry) => {
    if (!entry || typeof entry !== "object") return false;
    const e = entry as { method?: unknown; timestamp?: unknown };
    return e.method === "otp" && typeof e.timestamp === "number" && now - e.timestamp <= CODE_FRESH_SECONDS;
  });
}

async function alertOwner(email: string, deleteAfter: string): Promise<void> {
  const apiKey = (Deno.env.get("RESEND_API_KEY") ?? "").trim();
  const to = (Deno.env.get("FEEDBACK_NOTIFY_EMAIL") ?? "").trim();
  if (!apiKey || !to) return;
  const from = (Deno.env.get("FEEDBACK_FROM_EMAIL") ?? "").trim() || "SabiMaths <onboarding@resend.dev>";
  const day = deleteAfter.slice(0, 10);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      subject: "SabiMaths: account deletion requested",
      text: `${email} asked to delete their account. It will be deleted automatically on ${day} unless they sign in again and keep it. Nothing for you to do.`,
    }),
  });
  if (!res.ok) console.error("deletion alert failed", res.status, await res.text().catch(() => ""));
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
  const user = (await who.json().catch(() => ({}))) as { id?: unknown; email?: unknown };
  const userId = typeof user.id === "string" && UUID_RE.test(user.id) ? user.id : "";
  if (!userId) return reply({ ok: false, error: "Please sign in again." }, 401, cors);

  const email = typeof user.email === "string" ? user.email : "";

  // 2. Only with a fresh email code, so a child with the phone can't do it alone.
  if (!usedFreshEmailCode(readClaims(token))) {
    return reply({ ok: false, needsCode: true, error: "Enter the code we emailed you first." }, 403, cors);
  }

  // 3. Schedule the deletion (asking again just keeps the first date).
  const admin = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` };
  const deleteAfter = new Date(Date.now() + GRACE_DAYS * 86400_000).toISOString();
  const existing = await fetch(
    `${url}/rest/v1/account_deletions?user_id=eq.${userId}&select=delete_after`,
    { headers: admin },
  );
  const rows = existing.ok ? ((await existing.json().catch(() => [])) as Array<{ delete_after?: string }>) : [];
  let scheduledFor = rows[0]?.delete_after ?? "";
  if (!scheduledFor) {
    const ins = await fetch(`${url}/rest/v1/account_deletions`, {
      method: "POST",
      headers: { ...admin, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ user_id: userId, delete_after: deleteAfter }),
    });
    if (!ins.ok) {
      console.error("schedule deletion failed", ins.status, await ins.text().catch(() => ""));
      return reply({ ok: false, error: "Could not schedule the deletion. Try again." }, 502, cors);
    }
    scheduledFor = deleteAfter;
    await alertOwner(email, scheduledFor).catch(() => {});
  }

  // 4. Sign out on every phone. Failure here doesn't undo the request.
  await fetch(`${url}/auth/v1/logout?scope=global`, {
    method: "POST",
    headers: { apikey, Authorization: `Bearer ${token}` },
  }).catch(() => {});

  return reply({ ok: true, deleteAfter: scheduledFor }, 200, cors);
});
