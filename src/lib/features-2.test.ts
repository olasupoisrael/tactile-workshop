import { describe, expect, it } from "vitest";
import {
  SCALE_PUZZLES,
  applyMove,
  getAvailableMoves,
  isSolved,
  starsFor,
  type ScaleEquation,
} from "./algebra-scale";
import { findHomeworkMatches } from "./homework-helper";
import { resolveTopicLink } from "./class-practice/resolve-topic";
import { buildParentWeeklyText, buildProgressSummary } from "./progress-share";
import {
  DEFAULT_PROGRESS_STATE,
  clearProgress,
  computeStreakWithFreezes,
  getMasteryBadge,
  getSolvedTodayCount,
  recordAttemptOutcome,
  setExactClassLevel,
} from "./progress-storage";
import { getSchemeTerm, getSchemeWeek } from "./scheme-of-work";

describe("balance to algebra", () => {
  it("every puzzle is solvable in exactly par helpful moves to the right answer", () => {
    for (const p of SCALE_PUZZLES) {
      let eq: ScaleEquation = p.start;
      let moves = 0;
      while (!isSolved(eq) && moves < 10) {
        const helpful = getAvailableMoves(eq).find((m) => m.kind !== "add-weights");
        expect(helpful, p.id).toBeTruthy();
        const next = applyMove(eq, helpful!);
        expect(next, p.id).not.toBeNull();
        eq = next!;
        moves++;
      }
      expect(eq.d, p.id).toBe(p.answer);
      expect(moves, p.id).toBe(p.par);
      expect(starsFor(moves, p.par)).toBe(3);
    }
  });
});

describe("streak freezes", () => {
  it("covers missed days with banked freezes", () => {
    expect(computeStreakWithFreezes(10, "2026-12-01", "2026-12-03", 1)).toEqual({
      streakDays: 11,
      streakFreezes: 0,
      usedFreezes: 1,
    });
  });
  it("resets when the gap is longer than the bank", () => {
    expect(computeStreakWithFreezes(10, "2026-12-01", "2026-12-05", 1).streakDays).toBe(1);
  });
  it("earns a freeze at each 7-day milestone, up to 2", () => {
    expect(computeStreakWithFreezes(6, "2026-12-01", "2026-12-02", 0).streakFreezes).toBe(1);
    expect(computeStreakWithFreezes(13, "2026-12-01", "2026-12-02", 2).streakFreezes).toBe(2);
  });
});

describe("mastery badges", () => {
  it("maps mastery to Started, Sabi and Master", () => {
    const base = { topicId: "t", worldId: "market" as const, band: "jss" as const, attempts: 3, firstTryWins: 1, mastered: false, lastPracticedDate: "2026-12-01" };
    expect(getMasteryBadge(undefined)).toBe("new");
    expect(getMasteryBadge({ ...base, masteryPct: 30 })).toBe("started");
    expect(getMasteryBadge({ ...base, masteryPct: 70 })).toBe("sabi");
    expect(getMasteryBadge({ ...base, masteryPct: 95 })).toBe("master");
  });
});

describe("scheme of work", () => {
  it("fills 10 teaching weeks and 2 revision weeks per term", () => {
    const term = getSchemeTerm("jss", 2);
    expect(term).toHaveLength(12);
    expect(term.filter((w) => w.revision)).toHaveLength(2);
    expect(term.slice(0, 10).every((w) => w.topicId)).toBe(true);
  });
  it("does not repeat a topic within a term", () => {
    const ids = getSchemeTerm("sss", 1).filter((w) => !w.revision).map((w) => w.topicId);
    expect(new Set(ids).size).toBe(ids.length);
    expect(getSchemeWeek("p4_6", 1, 11).worldId).toBe("exam-hall");
  });
});

describe("homework helper", () => {
  it("matches common question types and gives a worked example", () => {
    const quad = findHomeworkMatches("Solve x^2 - 5x + 6 = 0", "sss");
    expect(quad[0]?.topicLabel).toMatch(/quadratic/i);
    const speed = findHomeworkMatches("A bus travels 120 km in 2 hours. Find its speed", "p4_6");
    expect(speed[0]?.topicLabel).toMatch(/speed/i);
    for (const m of [...quad, ...speed]) expect(m.example?.steps.length).toBeGreaterThan(0);
  });
  it("returns nothing for empty input", () => {
    expect(findHomeworkMatches("   ", "jss")).toEqual([]);
  });
});

describe("parent weekly update", () => {
  it("includes a practice link for the weakest topic", () => {
    const progress = {
      ...DEFAULT_PROGRESS_STATE,
      classBand: "p4_6" as const,
      weakTopics: [{ topicId: "fb-mean-goals", worldId: "football" as const, band: "p4_6" as const, missedCount: 3, lastMissedAt: "2026-12-04" }],
    };
    const text = buildParentWeeklyText(buildProgressSummary(progress, "Kemi"), "https://sabimaths.vercel.app");
    expect(text).toContain("Kemi");
    expect(text).toContain("https://sabimaths.vercel.app/football?topic=fb-mean-goals");
  });

  it("resolves class chapter and exam bank topic ids to human labels and routes", () => {
    const fm = resolveTopicLink("cls-ss3-fm-c1", "solar-lab", "sss", "en");
    expect(fm.label).toContain("Inequalities in one and two variables");
    expect(fm.label).toContain("SS3 FM");
    expect(fm.href).toContain("/past-questions?mode=class&level=ss3&track=further");

    const exam = resolveTopicLink("exam-waec-further", "exam-hall", "sss", "en");
    expect(exam.label).toBe("WAEC WASSCE Further Maths");
    expect(exam.href).toBe("/past-questions?mode=exam&exam=waec&track=further");

    const world = resolveTopicLink("fb-mean-goals", "football", "p4_6", "en");
    expect(world.href).toBe("/football?topic=fb-mean-goals");

    const summary = buildProgressSummary(
      {
        ...DEFAULT_PROGRESS_STATE,
        classBand: "sss",
        weakTopics: [{ topicId: "cls-ss3-fm-c1", worldId: "solar-lab", band: "sss", missedCount: 2, lastMissedAt: "2026-12-05" }],
      },
      "Tunde",
      "sss",
    );
    expect(summary.weakTopics[0]?.topicLabel).toContain("Inequalities in one and two variables");
    expect(summary.weakTopics[0]?.href).toContain("/past-questions?mode=class&level=ss3&track=further");
    const weekly = buildParentWeeklyText(summary, "https://sabimaths.vercel.app");
    expect(weekly).not.toContain("cls-ss3-fm-c1");
    expect(weekly).toContain("/past-questions?mode=class&level=ss3&track=further");
  });

  it("tracks exact class level and solvedToday counts per ISO day", () => {
    const store = new Map<string, string>();
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        localStorage: {
          getItem: (k: string) => store.get(k) ?? null,
          setItem: (k: string, v: string) => store.set(k, v),
          removeItem: (k: string) => store.delete(k),
        },
        dispatchEvent: () => true,
      },
    });
    clearProgress();
    const s1 = setExactClassLevel("ss3");
    expect(s1.exactLevel).toBe("ss3");
    expect(s1.classBand).toBe("sss");

    const s2 = recordAttemptOutcome({
      worldId: "solar-lab",
      band: "sss",
      topicId: "cls-ss3-fm-c1",
      solvedFirstTry: true,
      solvedEventually: true,
      date: "2026-12-05",
    });
    expect(getSolvedTodayCount(s2, "2026-12-05")).toBe(1);
    expect(getSolvedTodayCount(s2, "2026-12-06")).toBe(0);
  });
});
