// A user deleted in Supabase Authentication kept using the app until the
// sign-in expired (up to an hour). checkAccountStillExists() asks Supabase on
// app load and signs the phone out only when Supabase clearly says the account
// or sign-in is gone; anything unclear leaves the phone signed in.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AUTH_SESSION_STORAGE_KEY, checkAccountStillExists, readAuthSession } from "@/lib/supabase-auth";

const URL_BASE = "https://example.supabase.co";

function signedInPhone(expiresAt = Math.floor(Date.now() / 1000) + 3000) {
  const store = new Map<string, string>();
  store.set(
    AUTH_SESSION_STORAGE_KEY,
    JSON.stringify({ userId: "u1", email: "kid@example.com", accessToken: "a1", refreshToken: "r1", expiresAt }),
  );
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
  return store;
}

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

describe("deleted account sign-out on load", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = URL_BASE;
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  });

  it("keeps a live account signed in, with one small request", async () => {
    signedInPhone();
    const fetchFn = vi.fn<(input: string) => Promise<Response>>(async () => json(200, { id: "u1", email: "kid@example.com" }));
    vi.stubGlobal("fetch", fetchFn);
    expect(await checkAccountStillExists()).toBe("ok");
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(String(fetchFn.mock.calls[0][0])).toBe(`${URL_BASE}/auth/v1/user`);
    expect(readAuthSession()?.userId).toBe("u1");
  });

  it.each(["user_not_found", "session_not_found", "user_banned"])("signs out when Supabase says %s", async (code) => {
    const store = signedInPhone();
    store.set("cast.profiles.v1", "kept");
    vi.stubGlobal("fetch", vi.fn(async () => json(403, { code: 403, error_code: code, msg: "gone" })));
    expect(await checkAccountStillExists()).toBe("signed-out");
    expect(readAuthSession()).toBeNull();
    // Only the sign-in goes; progress stays on the phone for the next sign-in.
    expect(store.get("cast.profiles.v1")).toBe("kept");
  });

  it("stays signed in on network errors, busy servers and unclear answers", async () => {
    signedInPhone();
    for (const answer of [
      () => Promise.reject(new TypeError("Failed to fetch")),
      async () => json(500, { msg: "oops" }),
      async () => json(503, { msg: "busy" }),
      async () => json(429, { error_code: "over_request_rate_limit" }),
      async () => json(403, { msg: "no code" }),
      async () => json(401, { error_code: "bad_jwt" }),
      async () => new Response("<html>captive portal</html>", { status: 403 }),
    ]) {
      vi.stubGlobal("fetch", vi.fn(answer));
      expect(await checkAccountStillExists()).toBe("unknown");
      expect(readAuthSession()?.userId).toBe("u1");
    }
  });

  it("does nothing while the phone is offline", async () => {
    signedInPhone();
    vi.stubGlobal("navigator", { onLine: false });
    const fetchFn = vi.fn(async () => json(403, { error_code: "user_not_found" }));
    vi.stubGlobal("fetch", fetchFn);
    expect(await checkAccountStillExists()).toBe("unknown");
    expect(fetchFn).not.toHaveBeenCalled();
    expect(readAuthSession()?.userId).toBe("u1");
  });

  it("an expired sign-in of a deleted user is signed out by the refresh", async () => {
    signedInPhone(1);
    vi.stubGlobal("fetch", vi.fn(async () => json(400, { error_code: "user_not_found" })));
    expect(await checkAccountStillExists()).toBe("signed-out");
    expect(readAuthSession()).toBeNull();
  });

  it("does not sign out a newer sign-in made while the check was running", async () => {
    const store = signedInPhone();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        store.set(
          AUTH_SESSION_STORAGE_KEY,
          JSON.stringify({ userId: "u2", email: "b@example.com", accessToken: "a2", refreshToken: "r2", expiresAt: 9e9 }),
        );
        return json(403, { error_code: "user_not_found" });
      }),
    );
    expect(await checkAccountStillExists()).toBe("unknown");
    expect(readAuthSession()?.userId).toBe("u2");
  });
});
