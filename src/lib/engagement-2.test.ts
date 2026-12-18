// src/lib/engagement-2.test.ts
// Challenge a friend links, the weekly streak for Primary 1–3, and a class
// league that shows the top 5 plus your own place (never who is last).
import { describe, expect, it } from "vitest";
import { challengeResult, decodeChallenge, encodeChallenge, pickChallengeItems } from "./swipe-feed";
import {
  DEFAULT_PROGRESS_STATE,
  addActiveDay,
  getStreakDisplay,
  getWeekStreak,
  sanitizeActiveDays,
  sanitizeProgressState,
  weekStartOf,
} from "./progress-storage";
import { mergeProgressStates } from "./supabase-auth";
import { leagueRowsToShow } from "./league-rows";
import { classQuestionsFrom } from "./class-practice/query";
import { SS2_SYLLABUS } from "./class-practice/syllabus/ss2";

describe("challenge a friend", () => {
  it("round-trips a challenge and rebuilds the very same questions", () => {
    const pool = classQuestionsFrom(SS2_SYLLABUS, { level: "ss2", track: "core", seed: 4321 });
    const items = pool.slice(0, 5).map((q) => ({ seed: 4321, id: q.id }));
    const code = encodeChallenge({ level: "ss2", track: "core", score: 3, items });
    const back = decodeChallenge(code)!;
    expect(back).toEqual({ level: "ss2", track: "core", score: 3, items });
    const again = classQuestionsFrom(SS2_SYLLABUS, { level: "ss2", track: "core", seed: 4321 });
    for (const it of back.items) {
      const a = pool.find((q) => q.id === it.id)!;
      const b = again.find((q) => q.id === it.id)!;
      expect(b.prompt).toBe(a.prompt);
      expect(b.options).toEqual(a.options);
    }
  });

  it("keeps Further Maths and rejects broken or odd links", () => {
    expect(decodeChallenge(encodeChallenge({ level: "ss1", track: "further", score: 0, items: [{ seed: 1, id: "a-1" }] }))?.track).toBe("further");
    for (const bad of [null, "", "zz.core.1.1~a", "ss2.core.9.1~a", "ss2.core.1.x~a", "ss2.core.1.1~A B", "ss2.core.1"]) {
      expect(decodeChallenge(bad)).toBeNull();
    }
  });

  it("sends the first 5 questions and compares fairly", () => {
    expect(pickChallengeItems([1, 2, 3, 4, 5, 6, 7])).toEqual([1, 2, 3, 4, 5]);
    expect(pickChallengeItems([1, 2])).toEqual([1, 2]);
    expect(challengeResult(4, 3)).toBe("win");
    expect(challengeResult(3, 3)).toBe("draw");
    expect(challengeResult(2, 3)).toBe("lose");
  });
});

describe("weekly streak for Primary 1–3", () => {
  // 2026-12-14 is a Monday.
  it("finds the Monday of the week", () => {
    expect(weekStartOf("2026-12-14")).toBe("2026-12-14");
    expect(weekStartOf("2026-12-20")).toBe("2026-12-14");
    expect(weekStartOf("2026-12-21")).toBe("2026-12-21");
  });

  it("counts weeks with 3 practice days, and never loses this week early", () => {
    const days = ["2026-12-01", "2026-12-03", "2026-12-05", "2026-12-08", "2026-12-09", "2026-12-12", "2026-12-15"];
    const s = getWeekStreak({ activeDays: days, lastActiveDate: "2026-12-15" }, "2026-12-16");
    expect(s.daysThisWeek).toBe(1);
    expect(s.weeks).toBe(2);
    const done = getWeekStreak({ activeDays: [...days, "2026-12-16", "2026-12-17"], lastActiveDate: "2026-12-17" }, "2026-12-17");
    expect(done.weeks).toBe(3);
  });

  it("missing a day doesn't break it, a whole thin week does", () => {
    const thin = getWeekStreak({ activeDays: ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-09"], lastActiveDate: "2026-12-09" }, "2026-12-16");
    expect(thin.weeks).toBe(0);
  });

  it("shows weeks to Primary 1–3 and days to everyone else", () => {
    const base = { ...DEFAULT_PROGRESS_STATE, activeDays: ["2026-12-08", "2026-12-09", "2026-12-10"], lastActiveDate: "2026-12-10", streakDays: 3 };
    expect(getStreakDisplay({ ...base, classBand: "p1_3" }, "2026-12-15").label).toBe("1-week streak");
    expect(getStreakDisplay({ ...base, classBand: "jss" }, "2026-12-11").kind).toBe("day");
  });

  it("stores practice days safely and merges them across phones", () => {
    expect(sanitizeActiveDays(["2026-12-02", "bad", 5, "2026-12-01", "2026-12-02"])).toEqual(["2026-12-01", "2026-12-02"]);
    expect(addActiveDay(Array.from({ length: 80 }, (_, i) => `2026-0${1 + Math.floor(i / 28)}-${String((i % 28) + 1).padStart(2, "0")}`), "2026-12-18")).toHaveLength(70);
    const a = sanitizeProgressState({ ...DEFAULT_PROGRESS_STATE, activeDays: ["2026-12-01"] });
    const b = sanitizeProgressState({ ...DEFAULT_PROGRESS_STATE, activeDays: ["2026-12-02"] });
    expect(mergeProgressStates(a, b).activeDays).toEqual(["2026-12-01", "2026-12-02"]);
  });
});

describe("class league", () => {
  const rows = Array.from({ length: 12 }, (_, i) => ({ alias: `P${i + 1}`, points: 100 - i, drills: 1 }));
  it("shows the top 5 only, never the bottom", () => {
    const shown = leagueRowsToShow(rows);
    expect(shown.map((r) => r.rank)).toEqual([1, 2, 3, 4, 5]);
  });
  it("adds your own place when you're further down", () => {
    const shown = leagueRowsToShow(rows, "P9");
    expect(shown).toHaveLength(6);
    expect(shown[5]).toMatchObject({ rank: 9, gap: true });
    expect(leagueRowsToShow(rows, "P2")).toHaveLength(5);
  });
});
