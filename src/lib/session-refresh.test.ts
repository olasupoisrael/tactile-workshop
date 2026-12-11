// Installed app kept signing itself out: several parts of the app refreshed the
// sign-in at once with the same one-use refresh token, the losers failed and
// that failure wiped the session (src/lib/supabase-auth.ts).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AUTH_SESSION_STORAGE_KEY, cleanEmail, getFreshAccessToken, readAuthSession } from "@/lib/supabase-auth";

const URL_BASE = "https://example.supabase.co";

function setPhoneStorage(store: Map<string, string>) {
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => void store.set(k, v),
        removeItem: (k: string) => void store.delete(k),
      },
      dispatchEvent: () => true,
      addEventListener: () => {},
      removeEventListener: () => {},
    },
  });
}

function expiredPhone() {
  const store = new Map<string, string>();
  store.set(
    AUTH_SESSION_STORAGE_KEY,
    JSON.stringify({ userId: "u1", email: "kid@example.com", accessToken: "old", refreshToken: "r1", expiresAt: 1 }),
  );
  setPhoneStorage(store);
  return store;
}

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

describe("sign-in refresh", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = URL_BASE;
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  });

  it("many callers at once share one refresh, so the one-use token is never sent twice", async () => {
    expiredPhone();
    const used = new Set<string>();
    const fetchFn = vi.fn(async (_input: string, init?: RequestInit) => {
      const { refresh_token } = JSON.parse(String(init?.body)) as { refresh_token: string };
      await new Promise((r) => setTimeout(r, 20));
      if (used.has(refresh_token)) return json(400, { error_code: "refresh_token_already_used" });
      used.add(refresh_token);
      return json(200, {
        access_token: "new",
        refresh_token: "r2",
        expires_in: 3600,
        user: { id: "u1", email: "kid@example.com" },
      });
    });
    vi.stubGlobal("fetch", fetchFn);

    const tokens = await Promise.all([getFreshAccessToken(), getFreshAccessToken(), getFreshAccessToken()]);
    expect(tokens).toEqual(["new", "new", "new"]);
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(readAuthSession()?.refreshToken).toBe("r2");
  });

  it("a busy or rate-limited server does not sign the phone out", async () => {
    expiredPhone();
    vi.stubGlobal("fetch", vi.fn(async () => json(503, { message: "busy" })));
    expect(await getFreshAccessToken()).toBeNull();
    expect(readAuthSession()?.refreshToken).toBe("r1");
    vi.stubGlobal("fetch", vi.fn(async () => json(429, { error_code: "over_request_rate_limit" })));
    expect(await getFreshAccessToken()).toBeNull();
    expect(readAuthSession()?.refreshToken).toBe("r1");
  });

  it("a token the server has really revoked still signs out", async () => {
    expiredPhone();
    vi.stubGlobal("fetch", vi.fn(async () => json(400, { error_code: "refresh_token_not_found" })));
    expect(await getFreshAccessToken()).toBeNull();
    expect(readAuthSession()).toBeNull();
  });

  it("autofilled emails lose stray spaces and invisible characters", () => {
    expect(cleanEmail(" Israel@Example.com ")).toBe("israel@example.com");
    expect(cleanEmail("kid@example.com​")).toBe("kid@example.com");
  });
});
