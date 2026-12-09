// src/lib/auth-return.test.ts
import { afterEach, describe, expect, it, vi } from "vitest";
import { AUTH_RETURN_KEY, safeReturnPath, takeReturnPath } from "./supabase-auth";

function fakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
    data,
  };
}

describe("coming back to the same page after Google sign-in", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("accepts only paths on this site", () => {
    expect(safeReturnPath("/learn/ss1-solids")).toBe("/learn/ss1-solids");
    expect(safeReturnPath("/past-questions?mode=class&level=ss1")).toBe("/past-questions?mode=class&level=ss1");
    expect(safeReturnPath("//evil.example/x")).toBeNull();
    expect(safeReturnPath("https://evil.example/")).toBeNull();
    expect(safeReturnPath("/\\evil.example")).toBeNull();
    expect(safeReturnPath(42)).toBeNull();
  });

  it("returns the saved page once, only if recent and different from where we landed", () => {
    const now = 1_000_000;
    const store = fakeStorage({ [AUTH_RETURN_KEY]: JSON.stringify({ path: "/learn/ss1-solids", at: now - 60_000 }) });
    vi.stubGlobal("window", { localStorage: store });
    expect(takeReturnPath("/", now)).toBe("/learn/ss1-solids");
    expect(store.data.has(AUTH_RETURN_KEY)).toBe(false);
    expect(takeReturnPath("/", now)).toBeNull();
  });

  it("ignores an old or same-page entry", () => {
    const now = 5_000_000;
    vi.stubGlobal("window", { localStorage: fakeStorage({ [AUTH_RETURN_KEY]: JSON.stringify({ path: "/learn/ss1-solids", at: now - 3_600_000 }) }) });
    expect(takeReturnPath("/", now)).toBeNull();
    vi.stubGlobal("window", { localStorage: fakeStorage({ [AUTH_RETURN_KEY]: JSON.stringify({ path: "/learn/ss1-solids", at: now }) }) });
    expect(takeReturnPath("/learn/ss1-solids", now)).toBeNull();
  });
});
