// src/lib/swipe-feed.test.ts
// Swipe Maths: the question mix (chapter, reviews, bonus), easing off after
// misses, stretching after a run, combos, and the healthy rest notes.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { DEFAULT_PROGRESS_STATE, type ProgressState, type TopicMastery } from "./progress-storage";
import {
  BASE_SCHEDULE,
  ROUND_SIZE,
  chapterForSlot,
  comboCheer,
  nextSlotKind,
  planFeed,
  shortWhy,
  shouldShowTrick,
  termForDate,
} from "./swipe-feed";
import { breakAfterMinutes, isQuietHour, parsePlayLimit, restNote } from "./rest-time";
import { classQuestionsFrom } from "./class-practice/query";
import { SS2_SYLLABUS } from "./class-practice/syllabus/ss2";
import { SYLLABUS_CHAPTER_INDEX } from "./class-practice/chapter-index";

function entry(topicId: string, pct: number, nextReviewDate: string, attempts = 3): TopicMastery {
  return {
    topicId,
    worldId: "solar-lab",
    band: "sss",
    attempts,
    firstTryWins: 1,
    mastered: pct >= 75,
    masteryPct: pct,
    lastPracticedDate: "2026-12-01",
    box: 2,
    nextReviewDate,
  };
}

const ss2 = (over: Partial<ProgressState> = {}): ProgressState => ({
  ...DEFAULT_PROGRESS_STATE,
  classBand: "sss",
  exactLevel: "ss2",
  schoolPicked: true,
  ...over,
});

const TODAY = "2026-12-18";
const DEC = new Date("2026-12-18T10:00:00");

describe("planFeed", () => {
  it("starts a new learner on the first chapter of this term", () => {
    const plan = planFeed({ progress: ss2(), level: "ss2", track: "core", today: TODAY, now: DEC })!;
    expect(plan.current.n).toBe(1);
    expect(plan.reviews).toEqual([]);
    expect(plan.stretch?.n).toBe(2);
    expect(plan.easier).toBeNull();
  });

  it("follows the last chapter practised, and moves on once it is mastered", () => {
    const at = (pct: number) =>
      ss2({
        lastTopic: { topicId: "cls-ss2-core-c4", worldId: "solar-lab", band: "sss", at: "2026-12-17T10:00:00Z" },
        topicMastery: { "sss:cls-ss2-core-c4": entry("cls-ss2-core-c4", pct, "2026-12-30") },
      });
    expect(planFeed({ progress: at(40), level: "ss2", track: "core", today: TODAY, now: DEC })!.current.n).toBe(4);
    expect(planFeed({ progress: at(90), level: "ss2", track: "core", today: TODAY, now: DEC })!.current.n).toBe(5);
  });

  it("puts due chapters first in the reviews, most overdue first", () => {
    const progress = ss2({
      lastTopic: { topicId: "cls-ss2-core-c6", worldId: "solar-lab", band: "sss", at: "2026-12-17T10:00:00Z" },
      topicMastery: {
        "sss:cls-ss2-core-c2": entry("cls-ss2-core-c2", 80, "2026-12-15"),
        "sss:cls-ss2-core-c3": entry("cls-ss2-core-c3", 80, "2026-12-10"),
        "sss:cls-ss2-core-c4": entry("cls-ss2-core-c4", 30, "2027-01-10"),
        "sss:cls-ss2-core-c6": entry("cls-ss2-core-c6", 20, "2026-12-18"),
      },
    });
    const plan = planFeed({ progress, level: "ss2", track: "core", today: TODAY, now: DEC })!;
    expect(plan.current.n).toBe(6);
    // c3 and c2 are due; c4 is not due but is weak and was tried, so it fills in.
    expect(plan.reviews.map((c) => c.n)).toEqual([3, 2, 4]);
    expect(plan.easier?.n).toBe(5);
  });

  it("uses the Nigerian school terms", () => {
    expect(termForDate(new Date("2026-10-01"))).toBe(1);
    expect(termForDate(new Date("2027-02-01"))).toBe(2);
    expect(termForDate(new Date("2027-06-01"))).toBe(3);
  });
});

describe("nextSlotKind", () => {
  const full = { reviews: [{ n: 1, title: "a" }], stretch: { n: 3, title: "c" }, easier: { n: 1, title: "a" } };

  it("follows the schedule: 6 chapter, 3 review, 1 bonus in a round of 10", () => {
    expect(BASE_SCHEDULE).toHaveLength(ROUND_SIZE);
    const kinds = BASE_SCHEDULE.map((_, i) => nextSlotKind({ position: i, history: [true, false], stretchUsed: false, plan: full }));
    expect(kinds.filter((k) => k === "chapter")).toHaveLength(6);
    expect(kinds.filter((k) => k === "review")).toHaveLength(3);
    expect(kinds.filter((k) => k === "stretch")).toHaveLength(1);
  });

  it("eases off after two misses in a row", () => {
    expect(nextSlotKind({ position: 1, history: [false, false], stretchUsed: false, plan: full })).toBe("easier");
    expect(nextSlotKind({ position: 7, history: [true, false, false], stretchUsed: false, plan: full })).toBe("easier");
  });

  it("brings the bonus question early after three right in a row, but only once", () => {
    expect(nextSlotKind({ position: 3, history: [true, true, true], stretchUsed: false, plan: full })).toBe("stretch");
    expect(nextSlotKind({ position: 3, history: [true, true, true], stretchUsed: true, plan: full })).toBe("chapter");
    expect(nextSlotKind({ position: 7, history: [true, true, true], stretchUsed: true, plan: full })).toBe("chapter");
  });

  it("falls back to the chapter when there is nothing to review, stretch to or ease into", () => {
    const empty = { reviews: [], stretch: null, easier: null };
    for (let i = 0; i < ROUND_SIZE; i++) {
      expect(nextSlotKind({ position: i, history: [false, false], stretchUsed: false, plan: empty })).toBe("chapter");
    }
  });

  it("takes turns through the review chapters", () => {
    const plan = {
      level: "ss2" as const,
      track: "core" as const,
      current: { n: 5, title: "e" },
      reviews: [
        { n: 1, title: "a" },
        { n: 2, title: "b" },
      ],
      stretch: null,
      easier: null,
    };
    expect(chapterForSlot(plan, "review", 0).n).toBe(1);
    expect(chapterForSlot(plan, "review", 1).n).toBe(2);
    expect(chapterForSlot(plan, "review", 2).n).toBe(1);
    expect(chapterForSlot(plan, "chapter", 0).n).toBe(5);
  });
});

describe("rewards", () => {
  it("cheers at 3, 5 and 10 in a row only", () => {
    expect(comboCheer(2)).toBeNull();
    expect(comboCheer(3)).toMatch(/3 in a row/);
    expect(comboCheer(5)).toMatch(/5 in a row/);
    expect(comboCheer(10)).toMatch(/10 in a row/);
  });

  it("shows one Quick trick a round, after a right answer from question 3", () => {
    expect(shouldShowTrick({ position: 1, correct: true, hasTip: true, shownThisRound: false })).toBe(false);
    expect(shouldShowTrick({ position: 2, correct: true, hasTip: true, shownThisRound: false })).toBe(true);
    expect(shouldShowTrick({ position: 4, correct: false, hasTip: true, shownThisRound: false })).toBe(false);
    expect(shouldShowTrick({ position: 4, correct: true, hasTip: true, shownThisRound: true })).toBe(false);
  });

  it("keeps the short why to the rule used plus the last two steps", () => {
    expect(shortWhy(["a"])).toEqual(["a"]);
    expect(shortWhy(["a", "b", "c", "d"])).toEqual(["c", "d"]);
    expect(shortWhy(["Largest angle first.", "Cosine rule for an angle: cos C = (a² + b² − c²) ÷ 2ab.", "cos C = −0.74.", "C ≈ 138°."])).toEqual([
      "Cosine rule for an angle: cos C = (a² + b² − c²) ÷ 2ab.",
      "cos C = −0.74.",
      "C ≈ 138°.",
    ]);
  });
});

describe("every chapter can feed a round", () => {
  it("SS2 has questions for each chapter title the feed can pick", () => {
    const titles = Object.values(SYLLABUS_CHAPTER_INDEX["ss2:core"] ?? {});
    expect(titles.length).toBeGreaterThan(5);
    for (const title of titles) {
      expect(classQuestionsFrom(SS2_SYLLABUS, { level: "ss2", track: "core", topic: title }).length, title).toBeGreaterThan(0);
    }
  });
});

describe("rest notes", () => {
  it("sizes the break to the child's age", () => {
    expect(breakAfterMinutes("p1_3")).toBe(15);
    expect(breakAfterMinutes("p4_6")).toBe(20);
    expect(breakAfterMinutes("jss")).toBe(20);
    expect(breakAfterMinutes("sss")).toBe(25);
  });

  it("is quiet from 9 PM to 5 AM, so early-morning study is fine", () => {
    expect(isQuietHour(20)).toBe(false);
    expect(isQuietHour(21)).toBe(true);
    expect(isQuietHour(2)).toBe(true);
    expect(isQuietHour(4)).toBe(true);
    expect(isQuietHour(5)).toBe(false);
    expect(isQuietHour(6)).toBe(false);
  });

  it("puts the parent's limit first, then bedtime, then the day's finish line, then a break", () => {
    const base = { sessionMinutes: 5, todayMinutes: 10, band: "jss" as const, hour: 16, limit: 0 };
    expect(restNote(base)).toBeNull();
    expect(restNote({ ...base, sessionMinutes: 20 })?.kind).toBe("break");
    expect(restNote({ ...base, sessionMinutes: 20, todayMinutes: 65 })?.kind).toBe("day-done");
    expect(restNote({ ...base, sessionMinutes: 20, todayMinutes: 65, hour: 22 })?.kind).toBe("bedtime");
    const limit = restNote({ ...base, todayMinutes: 45, hour: 22, limit: 45 });
    expect(limit?.kind).toBe("limit");
    expect(limit?.canContinue).toBe(false);
  });

  it("only accepts the offered limits", () => {
    expect(parsePlayLimit("45")).toBe(45);
    expect(parsePlayLimit("1000")).toBe(0);
    expect(parsePlayLimit(null)).toBe(0);
  });

  it("never pushes with fear or after the round ends", () => {
    const src = readFileSync(new URL("./rest-time.ts", import.meta.url), "utf8") + readFileSync(new URL("./swipe-feed.ts", import.meta.url), "utf8");
    expect(src).not.toMatch(/lose your streak|you'll lose|don't stop/i);
  });
});
