// Classroom calls carry the signed-in teacher's or learner's token, so the
// database can tie a class to its teacher and a league name to its learner.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const tokenMock = vi.fn<() => Promise<string | null>>();
vi.mock("@/lib/supabase-auth", () => ({ getFreshAccessToken: () => tokenMock() }));

import { callSupabaseRpc, fetchClassroomDashboard } from "@/lib/supabase-cloud";

const KEY = "publishable-key";

function okJson(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

describe("classroom RPCs send the user's token", () => {
  let fetchFn: ReturnType<typeof vi.fn>;
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", KEY);
    fetchFn = vi.fn(async () => okJson({ ok: false, code: "owned", error: "This class belongs to a teacher account. Sign in with that account to open it." }));
    vi.stubGlobal("fetch", fetchFn);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    tokenMock.mockReset();
  });

  const bearer = (call: number) => (fetchFn.mock.calls[call]![1] as RequestInit).headers as Record<string, string>;

  it("uses the account token when signed in", async () => {
    tokenMock.mockResolvedValue("user-jwt");
    const res = await fetchClassroomDashboard({ classCode: "CLS-ABC234", teacherPin: "1234" });
    expect(bearer(0).Authorization).toBe("Bearer user-jwt");
    expect(bearer(0).apikey).toBe(KEY);
    expect(res).toEqual({ ok: false, error: "This class belongs to a teacher account. Sign in with that account to open it." });
  });

  it("falls back to the public key for guests", async () => {
    tokenMock.mockResolvedValue(null);
    await fetchClassroomDashboard({ classCode: "CLS-ABC234", teacherPin: "1234" });
    expect(bearer(0).Authorization).toBe(`Bearer ${KEY}`);
  });

  it("retries once as a guest when the sign-in has gone stale", async () => {
    tokenMock.mockResolvedValue("old-jwt");
    fetchFn.mockResolvedValueOnce(new Response("expired", { status: 401 })).mockResolvedValueOnce(okJson({ ok: true }));
    const res = await callSupabaseRpc("get_class_league", {}, { asUser: true });
    expect(fetchFn).toHaveBeenCalledTimes(2);
    expect(bearer(1).Authorization).toBe(`Bearer ${KEY}`);
    expect(res.ok).toBe(true);
  });

  it("other calls never ask for the token", async () => {
    await callSupabaseRpc("get_class_league", {});
    expect(tokenMock).not.toHaveBeenCalled();
    expect(bearer(0).Authorization).toBe(`Bearer ${KEY}`);
  });
});
