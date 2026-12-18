// supabase/functions/send-reminders/index.ts
// Sends the one daily practice reminder (Parent Hub → Practice reminder).
// pg_cron calls this every 15 minutes (see
// migrations/20261218091000_practice_reminders.sql). It asks the database who
// is due (picked time reached, 5 AM–9 PM their time, not sent today, app not
// opened today), sends each a web push, and forgets phones that have turned
// notifications off.
//
// Secrets: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY (from `npx web-push
// generate-vapid-keys`), VAPID_SUBJECT (mailto:…), CRON_SECRET (any long
// random text; the cron job sends it). SUPABASE_URL and
// SUPABASE_SERVICE_ROLE_KEY are provided by Supabase.
// Deploy with verify_jwt = false: the cron secret is checked here instead.

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import webpush from "npm:web-push@3.6.7";

type Due = { endpoint: string; p256dh: string; auth_key: string; local_day: string };

// Short, kind, no guilt and no streak pressure.
const MESSAGES = [
  { title: "Ready for a quick round?", body: "10 questions picked for you. About 5 minutes." },
  { title: "Maths time!", body: "Your next Swipe Maths round is ready." },
  { title: "A few questions today?", body: "Little and often is how maths sticks." },
];

function env(name: string): string {
  const v = Deno.env.get(name);
  if (!v) throw new Error(`Missing secret ${name}`);
  return v;
}

function sameSecret(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function rpc<T>(name: string, body: unknown): Promise<T> {
  const key = env("SUPABASE_SERVICE_ROLE_KEY");
  const res = await fetch(`${env("SUPABASE_URL")}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: key, Authorization: `Bearer ${key}` },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${name} failed: HTTP ${res.status} ${await res.text()}`);
  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  if (!sameSecret(req.headers.get("x-cron-secret") ?? "", env("CRON_SECRET"))) {
    return new Response("Forbidden", { status: 403 });
  }

  webpush.setVapidDetails(env("VAPID_SUBJECT"), env("VAPID_PUBLIC_KEY"), env("VAPID_PRIVATE_KEY"));

  const due = await rpc<Due[]>("due_practice_reminders", {});
  const sent: string[] = [];
  const gone: string[] = [];
  let failed = 0;

  await Promise.all(
    due.map(async (row, i) => {
      const msg = MESSAGES[(new Date(row.local_day).getUTCDate() + i) % MESSAGES.length];
      try {
        const d = webpush.generateRequestDetails(
          { endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth_key } },
          JSON.stringify({ ...msg, url: "/swipe", tag: "practice-reminder" }),
          { TTL: 2 * 60 * 60, urgency: "normal" },
        );
        const res = await fetch(d.endpoint, {
          method: d.method,
          headers: d.headers as Record<string, string>,
          body: d.body,
        });
        if (res.status === 404 || res.status === 410) gone.push(row.endpoint);
        else if (res.ok) sent.push(row.endpoint);
        else failed++;
      } catch {
        failed++;
      }
    }),
  );

  if (sent.length || gone.length) {
    await rpc("mark_practice_reminders_sent", { p_sent: sent, p_gone: gone });
  }
  return Response.json({ due: due.length, sent: sent.length, removed: gone.length, failed });
});
