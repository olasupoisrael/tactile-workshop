// src/lib/account-deletion.test.ts
// Delete account: email code first, deletion waits 30 days, sign-in can keep it.
import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  AUTH_SESSION_STORAGE_KEY,
  formatDeletionDate,
  readAuthSession,
  requestAccountDeletion,
  sendAccountDeletionCode,
} from "./supabase-auth";

function memoryWindow() {
  const data = new Map<string, string>();
  return {
    localStorage: {
      getItem: (k: string) => (data.has(k) ? data.get(k)! : null),
      setItem: (k: string, v: string) => void data.set(k, String(v)),
      removeItem: (k: string) => void data.delete(k),
      clear: () => data.clear(),
    },
    dispatchEvent: () => true,
    addEventListener: () => {},
    removeEventListener: () => {},
  };
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

describe("delete account with a 30-day grace period", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://demo.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "pk_demo");
    vi.stubGlobal("window", memoryWindow());
    window.localStorage.setItem(
      AUTH_SESSION_STORAGE_KEY,
      JSON.stringify({
        userId: "u1",
        email: "Parent@Example.com",
        accessToken: "old",
        refreshToken: "r",
        expiresAt: Math.floor(Date.now() / 1000) + 3600,
      }),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("emails a code to the account's own address without creating users", async () => {
    const fetchMock = vi.fn(async () => json({}));
    vi.stubGlobal("fetch", fetchMock);
    await expect(sendAccountDeletionCode()).resolves.toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://demo.supabase.co/auth/v1/otp");
    expect(JSON.parse(String(init.body))).toEqual({ email: "parent@example.com", create_user: false });
  });

  it("checks the code, then asks the function with the fresh session", async () => {
    const calls: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init: RequestInit) => {
        calls.push(url);
        if (url.endsWith("/auth/v1/verify")) {
          expect(JSON.parse(String(init.body))).toEqual({ type: "email", email: "parent@example.com", token: "123456" });
          return json({ access_token: "fresh", refresh_token: "r2", expires_in: 3600, user: { id: "u1", email: "parent@example.com" } });
        }
        expect((init.headers as Record<string, string>).Authorization).toBe("Bearer fresh");
        return json({ ok: true, deleteAfter: "2027-01-08T03:00:00.000Z" });
      }),
    );
    const res = await requestAccountDeletion("123 456");
    expect(res).toEqual({ ok: true, deleteAfter: "2027-01-08T03:00:00.000Z" });
    expect(calls).toEqual(["https://demo.supabase.co/auth/v1/verify", "https://demo.supabase.co/functions/v1/delete-account"]);
  });

  it("keeps the phone signed in when the code is wrong", async () => {
    const fetchMock = vi.fn(async () => json({ error: "otp_expired" }, 403));
    vi.stubGlobal("fetch", fetchMock);
    const res = await requestAccountDeletion("000000");
    expect(res.ok).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(readAuthSession()?.accessToken).toBe("old");
  });

  it("shows the date in plain words", () => {
    expect(formatDeletionDate("2027-01-08T03:00:00.000Z")).toBe("8 January 2027");
  });

  it("the function only schedules (never deletes at once) and needs a fresh email code", () => {
    const src = readFileSync(path.resolve(__dirname, "../../supabase/functions/delete-account/index.ts"), "utf8");
    expect(src).toContain("usedFreshEmailCode");
    expect(src).toContain("account_deletions");
    expect(src).not.toMatch(/admin\/users\/\$\{userId\}`, \{ method: "DELETE"/);
    const sql = readFileSync(
      path.resolve(__dirname, "../../supabase/migrations/20261209030000_account_deletions.sql"),
      "utf8",
    );
    expect(sql).toContain("cron.schedule");
    expect(sql).toMatch(/delete_after <= now\(\)/);
  });
});
