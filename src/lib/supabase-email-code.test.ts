// src/lib/supabase-email-code.test.ts
// Sign-up must prove the email: a 6-digit code typed into the app, or Google.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  consumeAuthRedirectHash,
  googleSignInUrl,
  normaliseEmailCode,
  requestPasswordReset,
  signInWithEmailPassword,
  signUpWithEmailCode,
  verifyEmailCode,
} from "@/lib/supabase-auth";

const URL_BASE = "https://example.supabase.co";

type Call = { url: string; body: Record<string, unknown> };

function mockFetch(responses: Array<{ status: number; json: unknown }>): Call[] {
  const calls: Call[] = [];
  let i = 0;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: { body?: string }) => {
      calls.push({ url, body: init?.body ? JSON.parse(init.body) : {} });
      const r = responses[Math.min(i++, responses.length - 1)]!;
      return new Response(JSON.stringify(r.json), { status: r.status });
    }),
  );
  return calls;
}

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", URL_BASE);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "pk_test");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("email code sign-up", () => {
  it("keeps only digits from a pasted code", () => {
    expect(normaliseEmailCode(" 123 456 ")).toBe("123456");
    expect(normaliseEmailCode("12-34-56-78")).toBe("12345678");
  });

  it("asks for the code after sign-up instead of signing in", async () => {
    const calls = mockFetch([
      { status: 200, json: { id: "u1", email: "ada@example.com", identities: [{ id: "i1" }] } },
    ]);
    const res = await signUpWithEmailCode(" Ada@Example.com ", "goodpass1");
    expect(res).toEqual({ ok: false, needsCode: true, error: "" });
    expect(calls[0]!.url).toBe(`${URL_BASE}/auth/v1/signup`);
    expect(calls[0]!.body).toEqual({ email: "ada@example.com", password: "goodpass1" });
  });

  it("says the account exists when Supabase hides an existing confirmed email", async () => {
    mockFetch([{ status: 200, json: { id: "u1", identities: [] } }]);
    const res = await signUpWithEmailCode("ada@example.com", "goodpass1");
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.needsCode).toBeUndefined();
      expect(res.error).toMatch(/already exists/);
    }
  });

  it("explains email rate limits in plain words", async () => {
    mockFetch([{ status: 429, json: { error_code: "over_email_send_rate_limit" } }]);
    const res = await signUpWithEmailCode("ada@example.com", "goodpass1");
    expect(!res.ok && res.error).toMatch(/wait a minute/);
  });

  it("rejects weak passwords before calling Supabase", async () => {
    const calls = mockFetch([{ status: 200, json: {} }]);
    const res = await signUpWithEmailCode("ada@example.com", "123456");
    expect(res.ok).toBe(false);
    expect(calls).toHaveLength(0);
  });

  it("verifies sign-up codes as type email and reset codes as type recovery", async () => {
    const calls = mockFetch([{ status: 400, json: { error_code: "otp_expired" } }]);
    const bad = await verifyEmailCode("ada@example.com", "123 456", "signup");
    expect(!bad.ok && bad.error).toMatch(/wrong or has expired/);
    expect(calls[0]!.url).toBe(`${URL_BASE}/auth/v1/verify`);
    expect(calls[0]!.body).toEqual({ type: "email", email: "ada@example.com", token: "123456" });

    await verifyEmailCode("ada@example.com", "654321", "recovery");
    expect(calls[1]!.body.type).toBe("recovery");
  });

  it("refuses a short code without calling Supabase", async () => {
    const calls = mockFetch([{ status: 200, json: {} }]);
    const res = await verifyEmailCode("ada@example.com", "12", "signup");
    expect(res.ok).toBe(false);
    expect(calls).toHaveLength(0);
  });

  it("sends a fresh code when an unconfirmed account tries to sign in", async () => {
    const calls = mockFetch([
      { status: 400, json: { error_code: "email_not_confirmed" } },
      { status: 200, json: {} },
    ]);
    const res = await signInWithEmailPassword("ada@example.com", "goodpass1");
    expect(res).toEqual({ ok: false, needsCode: true, error: "" });
    expect(calls[1]!.url).toBe(`${URL_BASE}/auth/v1/resend`);
    expect(calls[1]!.body).toEqual({ type: "signup", email: "ada@example.com" });
  });

  it("password reset asks for a code with no redirect link", async () => {
    const calls = mockFetch([{ status: 200, json: {} }]);
    const res = await requestPasswordReset("ada@example.com");
    expect(res.ok).toBe(true);
    expect(calls[0]!.url).toBe(`${URL_BASE}/auth/v1/recover`);
  });
});

describe("Continue with Google", () => {
  it("sends the user back to the page they were on", () => {
    const url = new URL(googleSignInUrl("https://sabimaths.vercel.app/practice?x=1")!);
    expect(url.origin + url.pathname).toBe(`${URL_BASE}/auth/v1/authorize`);
    expect(url.searchParams.get("provider")).toBe("google");
    expect(url.searchParams.get("redirect_to")).toBe("https://sabimaths.vercel.app/practice?x=1");
  });

  function stubWindow(hash: string) {
    const store = new Map<string, string>();
    const replaceState = vi.fn();
    vi.stubGlobal("window", {
      location: { hash, pathname: "/practice", search: "" },
      history: { replaceState },
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => void store.set(k, v),
        removeItem: (k: string) => void store.delete(k),
      },
      dispatchEvent: () => true,
    });
    return { store, replaceState };
  }

  it("turns a Google error redirect into a message and cleans the URL", () => {
    const { replaceState } = stubWindow(
      "#error=access_denied&error_code=access_denied&error_description=User+cancelled",
    );
    expect(consumeAuthRedirectHash()).toEqual({
      kind: "error",
      message: "Google sign-in was cancelled.",
    });
    expect(replaceState).toHaveBeenCalledWith(null, "", "/practice");
  });

  it("ignores ordinary page anchors", () => {
    stubWindow("#error");
    expect(consumeAuthRedirectHash()).toBeNull();
  });

  it("saves the session from a successful redirect", () => {
    mockFetch([{ status: 200, json: [] }]);
    const payload = Buffer.from(JSON.stringify({ sub: "user-9", email: "ada@gmail.com" }))
      .toString("base64url");
    const { store, replaceState } = stubWindow(
      `#access_token=h.${payload}.s&refresh_token=r1&expires_in=3600&token_type=bearer`,
    );
    expect(consumeAuthRedirectHash()).toEqual({ kind: "signed-in", email: "ada@gmail.com" });
    expect(JSON.parse(store.get("cast.auth.session.v1")!).userId).toBe("user-9");
    expect(replaceState).toHaveBeenCalled();
  });
});
