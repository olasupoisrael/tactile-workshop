// src/lib/one-streak-and-resume.test.ts
// One streak for the whole app, Home's Continue going back to the last
// chapter, and the Daily Challenge giving each school stage its own set.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_PROGRESS_STATE,
  clearProgress,
  getLiveStreakDays,
  loadProgress,
  masteryKey,
  recordAttemptOutcome,
  sanitizeProgressState,
  type ProgressState,
} from "./progress-storage";
import { mergeProgressStates } from "./supabase-auth";
import { getResumeTarget } from "./home-resume";
import { resolveTopicLink } from "./class-practice/resolve-topic";
import {
  dailyTrackForBand,
  generateDailyChallenge,
  getDailyBandForTrack,
  parseDailyStorage,
} from "./daily-challenge";

function stubStorage() {
  const store = new Map<string, string>();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
      removeItem: (key: string) => void store.delete(key),
    },
    dispatchEvent: vi.fn(),
  });
}

describe("one live streak", () => {
  const base = { ...DEFAULT_PROGRESS_STATE, streakDays: 6, lastActiveDate: "2026-12-08", streakFreezes: 0 };

  it("counts while the learner was active today or yesterday", () => {
    expect(getLiveStreakDays(base, "2026-12-08")).toBe(6);
    expect(getLiveStreakDays(base, "2026-12-09")).toBe(6);
  });

  it("is 0 after a missed day with no freeze, instead of showing the old number", () => {
    expect(getLiveStreakDays(base, "2026-12-10")).toBe(0);
  });

  it("stays while banked freezes cover the missed days", () => {
    expect(getLiveStreakDays({ ...base, streakFreezes: 1 }, "2026-12-10")).toBe(6);
    expect(getLiveStreakDays({ ...base, streakFreezes: 1 }, "2026-12-11")).toBe(0);
    expect(getLiveStreakDays({ ...base, streakFreezes: 2 }, "2026-12-11")).toBe(6);
  });

  it("is 0 for a learner who never practised", () => {
    expect(getLiveStreakDays(DEFAULT_PROGRESS_STATE, "2026-12-10")).toBe(0);
  });

  it("the Daily Challenge no longer keeps a streak of its own", () => {
    const parsed = parseDailyStorage(JSON.stringify({ streakDays: 9, lastCompletedDate: "2026-12-09", completedByKey: {} }));
    expect(parsed).toEqual({ lastCompletedDate: "2026-12-09", completedByKey: {} });
  });
});

describe("Home Continue", () => {
  beforeEach(() => {
    stubStorage();
    clearProgress();
  });
  afterEach(() => vi.unstubAllGlobals());

  const ss1 = (): ProgressState => ({ ...DEFAULT_PROGRESS_STATE, classBand: "sss", exactLevel: "ss1", schoolPicked: true });

  function practise(topicId: string, opts: { resume?: boolean; ok?: boolean; worldId?: "solar-lab" | "market" } = {}) {
    recordAttemptOutcome({
      worldId: opts.worldId ?? "solar-lab",
      band: "sss",
      topicId,
      solvedFirstTry: opts.ok ?? true,
      solvedEventually: opts.ok ?? true,
      resume: opts.resume ?? true,
      date: "2026-12-10",
    });
  }

  it("goes back to the class chapter practised last, with its term in the link", () => {
    window.localStorage.setItem("cast.progress.v1", JSON.stringify(ss1()));
    practise("cls-ss1-core-c3", { ok: false });
    const target = getResumeTarget(loadProgress());
    expect(target?.kind).toBe("chapter");
    expect(target?.kicker).toBe("SS1 · Chapter 3");
    expect(target?.href).toMatch(/^\/past-questions\?mode=class&level=ss1&track=core&term=\d&topic=/);
    expect(decodeURIComponent((target?.href ?? "").replace(/\+/g, " "))).toContain(`topic=${target?.title}`);
  });

  it("moves on to the next chapter once the last one is mastered", () => {
    window.localStorage.setItem("cast.progress.v1", JSON.stringify(ss1()));
    practise("cls-ss1-core-c3");
    practise("cls-ss1-core-c3");
    practise("cls-ss1-core-c3");
    const target = getResumeTarget(loadProgress());
    expect(target?.kind).toBe("next-chapter");
    expect(target?.kicker).toBe("SS1 · Next: chapter 4");
  });

  it("is not moved by the Daily Challenge, homework, Pods or mock exams", () => {
    window.localStorage.setItem("cast.progress.v1", JSON.stringify(ss1()));
    practise("cls-ss1-core-c2", { ok: false });
    practise("sl-data-suff", { resume: false });
    expect(loadProgress().lastTopic?.topicId).toBe("cls-ss1-core-c2");
  });

  it("leaves world practice and an old class to the stepping-stone path", () => {
    window.localStorage.setItem("cast.progress.v1", JSON.stringify(ss1()));
    practise("sl-data-suff", { resume: true });
    expect(getResumeTarget(loadProgress())).toBeNull();

    practise("cls-ss1-core-c2", { ok: false });
    const movedToJss = { ...loadProgress(), classBand: "jss" as const, exactLevel: "jss3" as const };
    expect(getResumeTarget(movedToJss)).toBeNull();
  });

  it("resumes an exam-style paper", () => {
    window.localStorage.setItem("cast.progress.v1", JSON.stringify(ss1()));
    practise("exam-waec-core", { ok: false });
    const target = getResumeTarget(loadProgress());
    expect(target?.kind).toBe("exam");
    expect(target?.href).toBe("/past-questions?mode=exam&exam=waec&track=core");
  });

  it("keeps the last topic through sanitising and follows the later device on merge", () => {
    const a: ProgressState = {
      ...ss1(),
      lastTopic: { topicId: "cls-ss1-core-c2", worldId: "market", band: "sss", at: "2026-12-09T10:00:00.000Z" },
    };
    const b: ProgressState = {
      ...ss1(),
      lastTopic: { topicId: "cls-ss1-core-c5", worldId: "market", band: "sss", at: "2026-12-10T08:00:00.000Z" },
    };
    expect(sanitizeProgressState(JSON.parse(JSON.stringify(a))).lastTopic).toEqual(a.lastTopic);
    expect(sanitizeProgressState({ ...a, lastTopic: { ...a.lastTopic, topicId: "javascript:alert(1)" } }).lastTopic).toBeUndefined();
    expect(sanitizeProgressState({ ...a, lastTopic: { ...a.lastTopic, at: "yesterday" } }).lastTopic).toBeUndefined();
    expect(mergeProgressStates(a, b).lastTopic?.topicId).toBe("cls-ss1-core-c5");
    expect(mergeProgressStates(b, a).lastTopic?.topicId).toBe("cls-ss1-core-c5");
  });

  it("review links for a chapter open that chapter's term", () => {
    const link = resolveTopicLink("cls-ss1-core-c3", "solar-lab", "sss");
    expect(link.href).toMatch(/&term=[123]&topic=/);
    expect(masteryKey("sss", "cls-ss1-core-c3")).toBe("sss:cls-ss1-core-c3");
  });
});

describe("Daily Challenge per school stage", () => {
  it("gives P1–3, P4–6, JSS and SSS their own band", () => {
    expect(getDailyBandForTrack(dailyTrackForBand("p1_3"))).toBe("p1_3");
    expect(getDailyBandForTrack(dailyTrackForBand("p4_6"))).toBe("p4_6");
    expect(getDailyBandForTrack(dailyTrackForBand("jss"))).toBe("jss");
    expect(getDailyBandForTrack(dailyTrackForBand("sss"))).toBe("sss");
  });

  it("a JSS learner's questions are JSS questions, the same for everyone that day", () => {
    const a = generateDailyChallenge("2026-12-10", dailyTrackForBand("jss"), "ng");
    const b = generateDailyChallenge("2026-12-10", dailyTrackForBand("jss"), "ng");
    expect(a).toHaveLength(3);
    expect(a.every((q) => q.band === "jss")).toBe(true);
    expect(a.map((q) => q.problem.prompt.en)).toEqual(b.map((q) => q.problem.prompt.en));
  });

  it("keeps the P4–6 and SSS sets learners already had (same seeds)", () => {
    const p46 = generateDailyChallenge("2026-12-10", "primary", "ng");
    expect(p46.every((q) => q.band === "p4_6")).toBe(true);
    const sss = generateDailyChallenge("2026-12-10", "secondary", "ng", "core");
    expect(sss.every((q) => q.band === "sss")).toBe(true);
  });

  it("never shows GMAT to learners", () => {
    for (let d = 1; d <= 28; d++) {
      const key = `2026-11-${String(d).padStart(2, "0")}`;
      for (const q of generateDailyChallenge(key, "secondary", "ng", "all")) {
        expect(JSON.stringify(q.problem)).not.toContain("GMAT");
      }
    }
  });
});
