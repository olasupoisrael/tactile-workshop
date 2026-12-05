// src/lib/progress-storage.test.ts
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_PROGRESS_STATE,
  PROGRESS_STORAGE_KEY,
  clearProgress,
  completeSession,
  computeNextStreak,
  formatSecondaryFocusLabel,
  getRecommendedNextWorld,
  getSchoolPortalForBand,
  getWorldMasteryPct,
  loadProgress,
  masteryKey,
  parseProgressJson,
  recordAttemptOutcome,
  sanitizeProgressState,
  setClassBand,
  setSecondaryFocus,
  switchSchoolPortal,
} from "./progress-storage";

describe("progress-storage sanitization & streak logic", () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => {
          store.set(key, value);
        },
        removeItem: (key: string) => {
          store.delete(key);
        },
      },
      dispatchEvent: vi.fn(),
    });
    clearProgress();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("handles invalid JSON and unknown values safely", () => {
    expect(DEFAULT_PROGRESS_STATE.secondaryFocus).toBe("core");
    expect(formatSecondaryFocusLabel("core")).toBe("Core Maths");
    expect(formatSecondaryFocusLabel("further")).toBe("Further Maths");
    expect(formatSecondaryFocusLabel("all")).toBe("Core + Further");
    expect(parseProgressJson(null)).toEqual(DEFAULT_PROGRESS_STATE);
    expect(parseProgressJson("{bad json")).toEqual(DEFAULT_PROGRESS_STATE);
    expect(
      sanitizeProgressState({
        classBand: "university",
        streakDays: -4,
        lastActiveDate: "not-a-date",
        lastWorld: "mars",
        unlockedStamps: ["ok-stamp", 99],
      }),
    ).toEqual({
      ...DEFAULT_PROGRESS_STATE,
      unlockedStamps: ["ok-stamp"],
    });
  });

  it("increments streak on consecutive day, preserves on same day, resets after gap", () => {
    expect(computeNextStreak(0, null, "2026-11-14")).toBe(1);
    expect(computeNextStreak(3, "2026-11-14", "2026-11-14")).toBe(3);
    expect(computeNextStreak(3, "2026-11-14", "2026-11-15")).toBe(4);
    expect(computeNextStreak(5, "2026-11-10", "2026-11-14")).toBe(1);
  });

  it("tracks class band changes, topic mastery, weak-topic queue, and gear stamps", () => {
    setClassBand("sss");
    expect(loadProgress().classBand).toBe("sss");

    recordAttemptOutcome({
      worldId: "workshop",
      band: "sss",
      topicId: "workshop-circle",
      solvedFirstTry: false,
      solvedEventually: true,
      date: "2026-11-14",
    });

    let prog = loadProgress();
    expect(prog.streakDays).toBe(1);
    expect(prog.weakTopics).toHaveLength(1);
    expect(prog.weakTopics[0].topicId).toBe("workshop-circle");

    recordAttemptOutcome({
      worldId: "workshop",
      band: "sss",
      topicId: "workshop-circle",
      solvedFirstTry: true,
      solvedEventually: true,
      date: "2026-11-14",
    });

    prog = loadProgress();
    expect(prog.weakTopics).toHaveLength(0);
    expect(prog.topicMastery[masteryKey("sss", "workshop-circle")].masteryPct).toBe(52);
    expect(
      getWorldMasteryPct(prog, "workshop", "sss", ["workshop-circle", "workshop-trig"]),
    ).toBe(26);

    completeSession({
      worldId: "workshop",
      band: "sss",
      firstTryCount: 4,
      totalQuestions: 5,
      date: "2026-11-14",
    });

    prog = loadProgress();
    expect(prog.unlockedStamps).toContain("stamp:workshop:sss");
    expect(prog.unlockedStamps).toContain("gear:hard-hat");
    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBeTruthy();

    // Next recommended world moves away from already-stamped workshop when motor-park is open.
    expect(getRecommendedNextWorld(prog).worldId).toBe("motor-park");
  });

  it("switches cleanly between primary and secondary portals and secondary track focus", () => {
    switchSchoolPortal("secondary", "sss");
    let prog = loadProgress();
    expect(prog.classBand).toBe("sss");
    expect(prog.schoolPicked).toBe(true);
    expect(getSchoolPortalForBand(prog.classBand)).toBe("secondary");

    setSecondaryFocus("further");
    expect(loadProgress().secondaryFocus).toBe("further");

    switchSchoolPortal("primary", "p1_3");
    prog = loadProgress();
    expect(prog.classBand).toBe("p1_3");
    expect(getSchoolPortalForBand(prog.classBand)).toBe("primary");
    expect(prog.secondaryFocus).toBe("further");
  });
});
