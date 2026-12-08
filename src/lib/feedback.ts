// src/lib/feedback.ts
// Anonymous in-app feedback. Sends to the submit-feedback Supabase Edge Function
// (which stores it and emails the owner). Offline or failed sends wait in a
// small localStorage queue and go out on the next "online" event or app start.
// Never sends names, emails, phone numbers, PINs, or account ids.

export type FeedbackCategory = "bug" | "wrong_answer" | "idea" | "other";
export type FeedbackRating = 1 | 2 | 3 | 4;

export const FEEDBACK_CATEGORIES: ReadonlyArray<{ id: FeedbackCategory; label: string }> = [
  { id: "bug", label: "Something is not working" },
  { id: "wrong_answer", label: "A question or answer looks wrong" },
  { id: "idea", label: "I have an idea" },
  { id: "other", label: "Something else" },
];

export const FEEDBACK_RATINGS: ReadonlyArray<{ value: FeedbackRating; emoji: string; label: string }> = [
  { value: 1, emoji: "😞", label: "Not good" },
  { value: 2, emoji: "😐", label: "Okay" },
  { value: 3, emoji: "🙂", label: "Good" },
  { value: 4, emoji: "😍", label: "Love it" },
];

export const FEEDBACK_MAX_MESSAGE = 1000;
export const FEEDBACK_QUEUE_KEY = "cast.feedback.queue.v1";
const MAX_QUEUED = 10;

export type FeedbackPayload = {
  category: FeedbackCategory;
  rating: FeedbackRating | null;
  message: string;
  band: string | null;
  page: string | null;
  lang: string | null;
  app_role: "learner" | "parent" | "teacher" | null;
};

export type FeedbackSendResult =
  | { status: "sent" }
  | { status: "queued" }
  | { status: "error"; message: string };

const EMAIL_RE = /[^\s@]+@[^\s@]+\.[^\s@]+/g;
// Nigerian mobile numbers (080..., 070..., 090..., +234 80...) and other +country numbers.
const PHONE_RE = /(?:\+\d{1,3}|\b0)[\s-]?[789][01](?:[\s-]?\d){8}\b/g;

/** Removes emails and phone numbers a child might type by mistake. Keep in step with the Edge Function. */
export function scrubPersonalInfo(text: string): string {
  return text.replace(EMAIL_RE, "[email removed]").replace(PHONE_RE, "[number removed]");
}

export function buildFeedbackPayload(input: {
  category: FeedbackCategory;
  rating: FeedbackRating | null;
  message: string;
  band?: string | null;
  page?: string | null;
  lang?: string | null;
  appRole?: FeedbackPayload["app_role"];
}): FeedbackPayload | null {
  const message = scrubPersonalInfo(input.message.trim()).slice(0, FEEDBACK_MAX_MESSAGE);
  if (!input.rating && !message) return null;
  // Only the path, never query strings (they can carry classroom or pod codes).
  const page = input.page ? input.page.split(/[?#]/)[0].slice(0, 120) : null;
  return {
    category: input.category,
    rating: input.rating,
    message,
    band: input.band?.slice(0, 20) ?? null,
    page,
    lang: input.lang?.slice(0, 8) ?? null,
    app_role: input.appRole ?? null,
  };
}

function getEndpoint(): { url: string; key: string } | null {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
  const key = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "").trim();
  if (!url || !key) return null;
  return { url: `${url}/functions/v1/submit-feedback`, key };
}

export function readFeedbackQueue(): FeedbackPayload[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(FEEDBACK_QUEUE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as FeedbackPayload[]) : [];
  } catch {
    return [];
  }
}

function writeFeedbackQueue(queue: FeedbackPayload[]): void {
  if (typeof window === "undefined") return;
  try {
    if (queue.length === 0) window.localStorage.removeItem(FEEDBACK_QUEUE_KEY);
    else window.localStorage.setItem(FEEDBACK_QUEUE_KEY, JSON.stringify(queue.slice(-MAX_QUEUED)));
  } catch {
    // Storage full or blocked: drop silently rather than break the app.
  }
}

function enqueue(payload: FeedbackPayload): void {
  writeFeedbackQueue([...readFeedbackQueue(), payload]);
}

type PostOutcome = "ok" | "retry" | { error: string };

async function postFeedback(payload: FeedbackPayload): Promise<PostOutcome> {
  const endpoint = getEndpoint();
  if (!endpoint) return "retry";
  try {
    const res = await fetch(endpoint.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: endpoint.key,
        Authorization: `Bearer ${endpoint.key}`,
      },
      body: JSON.stringify(payload),
    });
    if (res.ok) return "ok";
    if (res.status >= 500) return "retry";
    const body = (await res.json().catch(() => ({}))) as { error?: unknown };
    return { error: typeof body.error === "string" ? body.error : "Could not send feedback." };
  } catch {
    return "retry";
  }
}

export async function sendFeedback(payload: FeedbackPayload): Promise<FeedbackSendResult> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    enqueue(payload);
    return { status: "queued" };
  }
  const outcome = await postFeedback(payload);
  if (outcome === "ok") return { status: "sent" };
  if (outcome === "retry") {
    enqueue(payload);
    return { status: "queued" };
  }
  return { status: "error", message: outcome.error };
}

let flushing = false;

/** Sends any feedback saved while offline. Safe to call often. */
export async function flushFeedbackQueue(): Promise<number> {
  if (flushing || !getEndpoint()) return 0;
  if (typeof navigator !== "undefined" && navigator.onLine === false) return 0;
  const queue = readFeedbackQueue();
  if (queue.length === 0) return 0;
  flushing = true;
  let sent = 0;
  const keep: FeedbackPayload[] = [];
  try {
    for (const item of queue) {
      const outcome = await postFeedback(item);
      if (outcome === "ok") sent += 1;
      else if (outcome === "retry") keep.push(item);
      // Rejected items (bad input / rate limit) are dropped so they don't loop forever.
    }
    // Merge with anything queued while we were sending.
    const added = readFeedbackQueue().slice(queue.length);
    writeFeedbackQueue([...keep, ...added]);
  } finally {
    flushing = false;
  }
  return sent;
}
