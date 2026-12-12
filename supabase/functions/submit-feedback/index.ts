// supabase/functions/submit-feedback/index.ts
// Anonymous feedback used by sendFeedback() in src/lib/feedback.ts.
// Validates the message, strips phone numbers / emails, rate-limits per IP via
// public.check_rate_limit(), stores the row in public.feedback with the service
// role, then emails the owner through Resend when RESEND_API_KEY and
// FEEDBACK_NOTIFY_EMAIL are set. A failed email never loses the feedback.
//
// Secrets (Supabase Dashboard -> Edge Functions -> Secrets):
//   RESEND_API_KEY         optional, from resend.com (free plan is enough)
//   FEEDBACK_NOTIFY_EMAIL  optional, where alerts go (must be your Resend login
//                          email unless you verify a domain in Resend)
//   FEEDBACK_FROM_EMAIL    optional, defaults to "SabiMaths <onboarding@resend.dev>"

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

const CATEGORIES = new Set(["bug", "wrong_answer", "idea", "other"]);
const ROLES = new Set(["learner", "parent", "teacher"]);
const CATEGORY_LABELS: Record<string, string> = {
  bug: "Something is not working",
  wrong_answer: "A question or answer looks wrong",
  idea: "Idea",
  other: "Other",
};
const RATING_LABELS = ["", "😞 Not good", "😐 Okay", "🙂 Good", "😍 Love it"];
const MAX_MESSAGE = 1000;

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

function reply(body: Record<string, unknown>, status: number, cors: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

// The first X-Forwarded-For entry is whatever the caller typed, so it can't be
// trusted for rate limits. Use the address the edge saw: cf-connecting-ip, else
// the LAST X-Forwarded-For entry (added by our own proxy), else x-real-ip.
// Keep in step with public.request_client_ip() in the classroom migration.
function extractClientIp(req: Request): string {
  const cf = req.headers.get("cf-connecting-ip")?.trim();
  if (cf) return cf.slice(0, 80);
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const parts = xff.split(",").map((p) => p.trim()).filter(Boolean);
    const last = parts[parts.length - 1];
    if (last) return last.slice(0, 80);
  }
  return (req.headers.get("x-real-ip")?.trim() || "unknown").slice(0, 80);
}

// Keep in step with scrubPersonalInfo() in src/lib/feedback.ts.
function scrubPersonalInfo(text: string): string {
  return text
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, "[email removed]")
    .replace(/(?:\+\d{1,3}|\b0)[\s-]?[789][01](?:[\s-]?\d){8}\b/g, "[number removed]");
}

function shortText(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const t = value.trim().slice(0, max);
  return t || null;
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

async function emailOwner(row: Record<string, unknown>): Promise<void> {
  const apiKey = (Deno.env.get("RESEND_API_KEY") ?? "").trim();
  const to = (Deno.env.get("FEEDBACK_NOTIFY_EMAIL") ?? "").trim();
  if (!apiKey || !to) return;
  const from = (Deno.env.get("FEEDBACK_FROM_EMAIL") ?? "").trim() || "SabiMaths <onboarding@resend.dev>";

  const category = CATEGORY_LABELS[String(row.category)] ?? String(row.category);
  const rating = typeof row.rating === "number" ? RATING_LABELS[row.rating] : "No rating";
  const message = String(row.message ?? "") || "(no comment)";
  const lines: Array<[string, string]> = [
    ["Type", category],
    ["Rating", rating],
    ["Class", String(row.band ?? "-")],
    ["Page", String(row.page ?? "-")],
    ["Mode", String(row.app_role ?? "-")],
    ["Language", String(row.lang ?? "-")],
  ];
  const text = `${message}\n\n${lines.map(([k, v]) => `${k}: ${v}`).join("\n")}`;
  const html =
    `<p style="font-size:16px;white-space:pre-wrap">${escapeHtml(message)}</p>` +
    `<table style="font-size:14px;color:#444">${lines
      .map(([k, v]) => `<tr><td style="padding-right:12px"><b>${k}</b></td><td>${escapeHtml(v)}</td></tr>`)
      .join("")}</table>` +
    `<p style="font-size:12px;color:#888">All feedback is in Supabase: Table Editor → feedback.</p>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      subject: `SabiMaths feedback: ${category}${typeof row.rating === "number" ? ` (${rating})` : ""}`,
      text,
      html,
    }),
  });
  if (!res.ok) {
    console.error("feedback email failed", res.status, await res.text().catch(() => ""));
  }
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  const cors = buildCorsHeaders(origin);

  if (origin && !isAllowedOrigin(origin)) return reply({ ok: false, error: "Origin not allowed." }, 403, cors);
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ ok: false, error: "Method not allowed." }, 405, cors);

  const url = (Deno.env.get("SUPABASE_URL") ?? "").replace(/\/+$/, "");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  if (!url || !serviceKey) return reply({ ok: false, error: "Feedback is not configured." }, 500, cors);
  if (!req.headers.get("apikey")?.trim()) return reply({ ok: false, error: "Missing API key." }, 401, cors);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return reply({ ok: false, error: "Invalid request." }, 400, cors);
  }

  // Honeypot: real users never fill the hidden "website" field. Pretend success.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return reply({ ok: true }, 200, cors);
  }

  // Topic is optional in the form; anything missing or unknown is stored as "other".
  const category = typeof body.category === "string" && CATEGORIES.has(body.category) ? body.category : "other";
  const rating =
    typeof body.rating === "number" && Number.isInteger(body.rating) && body.rating >= 1 && body.rating <= 4
      ? body.rating
      : null;
  const rawMessage = typeof body.message === "string" ? body.message : "";
  const message = scrubPersonalInfo(rawMessage.trim()).slice(0, MAX_MESSAGE);
  if (!rating && !message) return reply({ ok: false, error: "Add a rating or a comment." }, 400, cors);
  const appRole = typeof body.app_role === "string" && ROLES.has(body.app_role) ? body.app_role : null;

  // 12 messages per IP per hour. Schools share one IP, so keep it generous.
  try {
    const rl = await fetch(`${url}/rest/v1/rpc/check_rate_limit`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
      body: JSON.stringify({ p_action: "submit_feedback", p_max_hits: 12, p_window_seconds: 3600, p_client_key: extractClientIp(req) }),
    });
    if (rl.ok && (await rl.json()) === false) {
      return reply({ ok: false, error: "Thanks! You've sent a lot of feedback. Try again in an hour." }, 429, cors);
    }
  } catch {
    // Do not block feedback on rate-limiter hiccups.
  }

  const row = {
    rating,
    category,
    message,
    band: shortText(body.band, 20),
    page: shortText(body.page, 120),
    lang: shortText(body.lang, 8),
    app_role: appRole,
  };
  const insert = await fetch(`${url}/rest/v1/feedback`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      Prefer: "return=minimal",
    },
    body: JSON.stringify(row),
  });
  if (!insert.ok) {
    console.error("feedback insert failed", insert.status, await insert.text().catch(() => ""));
    return reply({ ok: false, error: "Could not save feedback." }, 500, cors);
  }

  try {
    await emailOwner(row);
  } catch (err) {
    console.error("feedback email error", err);
  }
  return reply({ ok: true }, 200, cors);
});
