// Two phones on one account: a phone that was offline must never wipe out
// progress another phone saved in the meantime (src/lib/supabase-auth.ts).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_PROGRESS_STATE, PROGRESS_STORAGE_KEY, type ProgressState, type TopicMastery } from "@/lib/progress-storage";
import { DEFAULT_PUPIL_DRAFT, PUPIL_STORAGE_KEY } from "@/lib/pupil-storage";
import {
  AUTH_SESSION_STORAGE_KEY,
  SYNC_VERSION_STORAGE_KEY,
  pullAndMergeCloudAccount,
  pushCloudAccountNow,
} from "@/lib/supabase-auth";

const URL_BASE = "https://example.supabase.co";
const USER_ID = "11111111-2222-3333-4444-555555555555";

type Row = { profiles_json: unknown; updated_at: string } & Record<string, unknown>;

/** A tiny stand-in for the user_accounts table behind PostgREST. */
function fakeCloud() {
  const state: { row: Row | null; writes: number; tick: number } = { row: null, writes: 0, tick: 0 };
  const fetchFn = vi.fn(async (input: string, init?: RequestInit) => {
    const url = new URL(input);
    const method = init?.method ?? "GET";
    const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
    if (!url.pathname.endsWith("/rest/v1/user_accounts")) return new Response("not found", { status: 404 });
    if (method === "GET") return json(state.row ? [state.row] : []);
    const body = JSON.parse(String(init?.body ?? "{}")) as Row;
    // The server keeps its own clock, like a trigger or default would.
    const stamp = `2026-12-10T10:00:${String(++state.tick).padStart(2, "0")}.000+00:00`;
    if (method === "POST") {
      state.row = { ...(state.row ?? {}), ...body, updated_at: stamp };
      state.writes += 1;
      return json([{ updated_at: stamp }]);
    }
    if (method === "PATCH") {
      const expected = url.searchParams.get("updated_at")?.replace(/^eq\./, "");
      if (!state.row || state.row.updated_at !== expected) return json([]);
      state.row = { ...state.row, ...body, updated_at: stamp };
      state.writes += 1;
      return json([{ updated_at: stamp }]);
    }
    return new Response("bad method", { status: 405 });
  });
  return { state, fetchFn };
}

/** One phone: its own localStorage, signed in to the shared account. */
function makePhone() {
  const store = new Map<string, string>();
  store.set(
    AUTH_SESSION_STORAGE_KEY,
    JSON.stringify({ userId: USER_ID, email: "kid@example.com", accessToken: "a", refreshToken: "r", expiresAt: 4_000_000_000 }),
  );
  store.set(PUPIL_STORAGE_KEY, JSON.stringify({ ...DEFAULT_PUPIL_DRAFT, nickname: "Kemi" }));
  return store;
}

function usePhone(store: Map<string, string>) {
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

function mastery(topicId: string, attempts: number): TopicMastery {
  return { topicId, worldId: "market", band: "sss", attempts, firstTryWins: attempts, mastered: false, masteryPct: 40, lastPracticedDate: "2026-12-10" };
}

function setProgress(store: Map<string, string>, patch: Partial<ProgressState>) {
  const current = store.has(PROGRESS_STORAGE_KEY)
    ? (JSON.parse(store.get(PROGRESS_STORAGE_KEY)!) as ProgressState)
    : { ...DEFAULT_PROGRESS_STATE, classBand: "sss" as const, schoolPicked: true };
  store.set(PROGRESS_STORAGE_KEY, JSON.stringify({ ...current, ...patch, topicMastery: { ...current.topicMastery, ...(patch.topicMastery ?? {}) } }));
}

function cloudTopics(row: Row | null): string[] {
  const profiles = (row?.profiles_json as { profiles: Array<{ progress: ProgressState }> }).profiles;
  return Object.values(profiles[0]!.progress.topicMastery).map((m) => m.topicId).sort();
}

describe("cloud sync between two phones", () => {
  let cloud: ReturnType<typeof fakeCloud>;

  beforeEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = URL_BASE;
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
    cloud = fakeCloud();
    vi.stubGlobal("fetch", cloud.fetchFn);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  });

  it("a phone that was offline merges in the other phone's progress instead of overwriting it", async () => {
    const phoneA = makePhone();
    const phoneB = makePhone();

    // Phone A practises and saves.
    usePhone(phoneA);
    setProgress(phoneA, { totalSolved: 10, topicMastery: { "sss:fractions": mastery("fractions", 10) } });
    expect((await pullAndMergeCloudAccount()).ok).toBe(true);

    // Phone B signs in, practises a different topic and saves.
    usePhone(phoneB);
    expect((await pullAndMergeCloudAccount()).ok).toBe(true);
    setProgress(phoneB, { totalSolved: 25, topicMastery: { "sss:logarithms": mastery("logarithms", 15) } });
    expect((await pushCloudAccountNow()).ok).toBe(true);
    expect(cloudTopics(cloud.state.row)).toEqual(["fractions", "logarithms"]);

    // Phone A was offline all along, practised more, then comes back online and saves.
    usePhone(phoneA);
    setProgress(phoneA, { totalSolved: 13, topicMastery: { "sss:surds": mastery("surds", 3) } });
    expect((await pushCloudAccountNow()).ok).toBe(true);

    // Nothing is lost: B's logarithms and A's surds are both in the cloud and on phone A.
    expect(cloudTopics(cloud.state.row)).toEqual(["fractions", "logarithms", "surds"]);
    const local = JSON.parse(phoneA.get(PROGRESS_STORAGE_KEY)!) as ProgressState;
    expect(Object.values(local.topicMastery).map((m) => m.topicId).sort()).toEqual(["fractions", "logarithms", "surds"]);
    expect(local.totalSolved).toBe(25);
  });

  it("saves with one request when no other phone has saved in between", async () => {
    const phone = makePhone();
    usePhone(phone);
    setProgress(phone, { totalSolved: 3, topicMastery: { "sss:sets": mastery("sets", 3) } });
    await pullAndMergeCloudAccount();
    expect(JSON.parse(phone.get(SYNC_VERSION_STORAGE_KEY)!).userId).toBe(USER_ID);

    cloud.fetchFn.mockClear();
    setProgress(phone, { totalSolved: 4 });
    expect((await pushCloudAccountNow()).ok).toBe(true);
    expect(cloud.fetchFn).toHaveBeenCalledTimes(1);
    expect(cloud.fetchFn.mock.calls[0]![1]?.method).toBe("PATCH");
  });

  it("a phone that never synced this account reads the cloud copy before its first save", async () => {
    const phoneA = makePhone();
    usePhone(phoneA);
    setProgress(phoneA, { totalSolved: 30, topicMastery: { "sss:matrices": mastery("matrices", 30) } });
    await pullAndMergeCloudAccount();

    // An older build on phone B kept no sync version: its first save must merge, not overwrite.
    const phoneB = makePhone();
    usePhone(phoneB);
    setProgress(phoneB, { totalSolved: 2, topicMastery: { "sss:indices": mastery("indices", 2) } });
    expect((await pushCloudAccountNow()).ok).toBe(true);
    expect(cloudTopics(cloud.state.row)).toEqual(["indices", "matrices"]);
  });
});
