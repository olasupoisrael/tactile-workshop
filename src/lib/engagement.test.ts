// src/lib/engagement.test.ts
// Learner-picked daily goal, milestone badges that stay earned, and chapter
// mastery counts used by the chapter map and the parent weekly update.
import { describe, expect, it } from "vitest";
import {
  DEFAULT_PROGRESS_STATE,
  computeStreakWithFreezes,
  getChapterMasteryCount,
  getDailyGoal,
  getMilestones,
  newMilestones,
  sanitizeProgressState,
  type ProgressState,
  type TopicMastery,
} from "./progress-storage";
import { mergeProgressStates } from "./supabase-auth";
import { buildParentWeeklyText, buildProgressSummary } from "./progress-share";

function chapter(id: string, pct: number, mastered = false): TopicMastery {
  return {
    topicId: id,
    worldId: "solar-lab",
    band: "sss",
    attempts: 4,
    firstTryWins: mastered ? 2 : 0,
    mastered,
    masteryPct: pct,
    lastPracticedDate: "2026-12-09",
  };
}

const learner = (over: Partial<ProgressState> = {}): ProgressState => ({
  ...DEFAULT_PROGRESS_STATE,
  classBand: "sss",
  exactLevel: "ss1",
  schoolPicked: true,
  ...over,
});

describe("daily goal", () => {
  it("defaults to 5 and only accepts 5, 10 or 20", () => {
    expect(getDailyGoal(learner())).toBe(5);
    expect(getDailyGoal(sanitizeProgressState({ ...learner(), dailyGoal: 10 }))).toBe(10);
    expect(sanitizeProgressState({ ...learner(), dailyGoal: 999 }).dailyGoal).toBeUndefined();
  });

  it("survives a merge between devices", () => {
    expect(mergeProgressStates(learner({ dailyGoal: 20 }), learner()).dailyGoal).toBe(20);
  });
});

describe("milestones", () => {
  it("are earned from questions solved, chapters mastered and days in a row", () => {
    const p = learner({
      totalSolved: 120,
      streakDays: 2,
      bestStreak: 8,
      topicMastery: {
        "sss:cls-ss1-core-c1": chapter("cls-ss1-core-c1", 95, true),
        "sss:cls-ss1-core-c2": chapter("cls-ss1-core-c2", 40),
      },
    });
    const earned = getMilestones(p).filter((m) => m.earned).map((m) => m.id);
    expect(earned).toEqual(expect.arrayContaining(["solved-10", "solved-50", "solved-100", "chapters-1", "streak-3", "streak-7"]));
    expect(earned).not.toContain("solved-250");
    expect(earned).not.toContain("streak-30");
  });

  it("reports only the badges that are new since the set began", () => {
    const before = learner({ totalSolved: 48 });
    const after = learner({ totalSolved: 51 });
    expect(newMilestones(before, after).map((m) => m.id)).toEqual(["solved-50"]);
  });

  it("the best streak is kept when a streak ends, so streak badges stay earned", () => {
    expect(computeStreakWithFreezes(9, "2026-12-01", "2026-12-10", 0).streakDays).toBe(1);
    const p = sanitizeProgressState({ ...learner({ streakDays: 1, bestStreak: 9 }) });
    expect(getMilestones(p).find((m) => m.id === "streak-7")?.earned).toBe(true);
  });
});

describe("chapter mastery counts", () => {
  const p = learner({
    totalSolved: 30,
    topicMastery: {
      "sss:cls-ss1-core-c1": chapter("cls-ss1-core-c1", 95, true),
      "sss:cls-ss1-core-c2": chapter("cls-ss1-core-c2", 40),
      "sss:exam-waec-core": { ...chapter("exam-waec-core", 60), topicId: "exam-waec-core" },
    },
  });

  it("count class chapters only", () => {
    expect(getChapterMasteryCount(p, "sss")).toEqual({ practised: 2, mastered: 1 });
  });

  it("appear in the parent weekly update", () => {
    const text = buildParentWeeklyText(buildProgressSummary(p, "Tobi", "sss", "2026-12-10"));
    expect(text).toContain("Class chapters: 1 mastered, 2 practised.");
  });
});
