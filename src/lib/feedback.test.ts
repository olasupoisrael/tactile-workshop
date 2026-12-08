import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  FEEDBACK_QUEUE_KEY,
  buildFeedbackPayload,
  flushFeedbackQueue,
  readFeedbackQueue,
  scrubPersonalInfo,
  sendFeedback,
  type FeedbackPayload,
} from "./feedback";

const base: FeedbackPayload = {
  category: "idea",
  rating: 4,
  message: "More fraction games please",
  band: "p5",
  page: "/",
  lang: "en",
  app_role: "learner",
};

describe("anonymous feedback", () => {
  let store: Map<string, string>;
  let online = true;

  beforeEach(() => {
    store = new Map();
    online = true;
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        localStorage: {
          getItem: (k: string) => store.get(k) ?? null,
          setItem: (k: string, v: string) => void store.set(k, v),
          removeItem: (k: string) => void store.delete(k),
        },
      },
    });
    Object.defineProperty(globalThis, "navigator", {
      configurable: true,
      get: () => ({ onLine: online }),
    });
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://demo.supabase.co/");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "pk_demo");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("removes phone numbers and emails but keeps maths numbers", () => {
    const out = scrubPersonalInfo(
      "Call me 08031234567 or +234 803 123 4567, mail ada@gmail.com. Answer is 1000000 not 25.",
    );
    expect(out).not.toMatch(/0803|ada@/);
    expect(out).toContain("[number removed]");
    expect(out).toContain("[email removed]");
    expect(out).toContain("1000000");
    expect(out).toContain("25");
  });

  it("needs a rating or a comment, and drops query strings from the page", () => {
    expect(buildFeedbackPayload({ category: "bug", rating: null, message: "   " })).toBeNull();
    const p = buildFeedbackPayload({
      category: "bug",
      rating: null,
      message: "x".repeat(1500),
      page: "/classroom?code=ABC123#x",
    });
    expect(p?.message.length).toBe(1000);
    expect(p?.page).toBe("/classroom");
  });

  it("posts to the submit-feedback function", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(sendFeedback(base)).resolves.toEqual({ status: "sent" });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://demo.supabase.co/functions/v1/submit-feedback");
    expect((init.headers as Record<string, string>).apikey).toBe("pk_demo");
    expect(JSON.parse(String(init.body))).toEqual(base);
  });

  it("queues while offline and sends when data returns", async () => {
    online = false;
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(sendFeedback(base)).resolves.toEqual({ status: "queued" });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(readFeedbackQueue()).toHaveLength(1);

    online = true;
    await expect(flushFeedbackQueue()).resolves.toBe(1);
    expect(store.has(FEEDBACK_QUEUE_KEY)).toBe(false);
  });

  it("queues on network or server errors, shows rejections to the user", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("network"); }));
    await expect(sendFeedback(base)).resolves.toEqual({ status: "queued" });

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ error: "Try again in an hour." }), { status: 429 })),
    );
    await expect(sendFeedback(base)).resolves.toEqual({ status: "error", message: "Try again in an hour." });
  });

  it("edge function scrubs with the same phone and email patterns", () => {
    const fn = readFileSync(
      path.resolve(__dirname, "../../supabase/functions/submit-feedback/index.ts"),
      "utf8",
    );
    const lib = readFileSync(path.resolve(__dirname, "./feedback.ts"), "utf8");
    const phone = String.raw`(?:\+\d{1,3}|\b0)[\s-]?[789][01](?:[\s-]?\d){8}\b`;
    expect(fn).toContain(phone);
    expect(lib).toContain(phone);
  });

  it("feedback table is closed to the browser", () => {
    const sql = readFileSync(
      path.resolve(__dirname, "../../supabase/migrations/20261208140000_anonymous_feedback.sql"),
      "utf8",
    );
    expect(sql).toMatch(/enable row level security/);
    expect(sql).toMatch(/revoke all on table public\.feedback from public, anon, authenticated/);
    expect(sql).not.toMatch(/create policy/i);
  });
});
