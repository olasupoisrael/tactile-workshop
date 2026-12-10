// src/lib/phase1-and-3.test.ts
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DEFAULT_PUPIL } from "@/components/avatar/people";
import { FeedbackSheet } from "@/components/session/FeedbackSheet";
import { WORLD_META_MAP } from "@/lib/curriculum";
import {
  EMPTY_DAILY_STATE,
  buildDailyShareText,
  generateDailyChallenge,
  getDailyEditionNumber,
  getWatDateKey,
  recordDailyCompletion,
} from "@/lib/daily-challenge";
import { formatSpeechText, shouldAutoReadProblem } from "@/lib/speech-prefs";
import {
  describeManipulativeForPrint,
  generateWorksheetItems,
} from "@/lib/worksheet-generator";

describe("Phase 3: P1-3 Auto-Read, Nigerian Math Speech & Step-by-Step Coach", () => {
  it("formats currency, fractions, powers, and inequalities for natural Nigerian speech", () => {
    expect(formatSpeechText("₦500 − 1/2 = 3/4 + 2^2")).toBe(
      "500 Naira minus one half = three quarters + 2 squared",
    );
    expect(formatSpeechText("x ≥ 5 and y ≠ 0")).toBe(
      "x greater than or equal to 5 and y not equal to 0",
    );
  });

  it("auto-reads P1-3 by default when audio is enabled, and honors explicit On/Off overrides", () => {
    expect(shouldAutoReadProblem("auto", true, "p1_3")).toBe(true);
    expect(shouldAutoReadProblem("auto", true, "sss")).toBe(false);
    expect(shouldAutoReadProblem("auto", false, "p1_3")).toBe(false);
    expect(shouldAutoReadProblem("on", true, "sss")).toBe(true);
    expect(shouldAutoReadProblem("off", true, "p1_3")).toBe(false);
  });

  it("renders Coach Tip on missed-once diagnosis and interactive step-by-step controls for multi-step working", () => {
    const missedHtml = renderToStaticMarkup(
      createElement(FeedbackSheet, {
        open: true,
        status: "missed-once",
        feedbackKey: "coach-1",
        hostId: WORLD_META_MAP["market"].hostId,
        hostName: "Mama Ngozi",
        pupilPerson: DEFAULT_PUPIL,
        uiLang: "en",
        contentLang: "en",
        seed: 1,
        comboStreak: 0,
        displayAnswer: "₦350",
        workingSteps: ["Start with ₦500", "Subtract ₦150", "Change is ₦350"],
        diagnosis: {
          label: "Short by Naira notes",
          explanation: "Your tray holds ₦250. You still need ₦100 more.",
          tip: "Start with the biggest Naira notes first.",
        },
        showWorking: false,
        isLastStep: false,
        still: true,
        onToggleWorking: () => {},
        onShowWorking: () => {},
        onTryAgain: () => {},
        onContinue: () => {},
      }),
    );
    expect(missedHtml).toContain('data-testid="feedback-diagnosis-tip"');
    expect(missedHtml).toContain("Coach Tip:");

    const workingHtml = renderToStaticMarkup(
      createElement(FeedbackSheet, {
        open: true,
        status: "showing-working",
        feedbackKey: "coach-2",
        hostId: WORLD_META_MAP["football"].hostId,
        hostName: "Coach Musa",
        pupilPerson: DEFAULT_PUPIL,
        uiLang: "en",
        contentLang: "en",
        seed: 2,
        comboStreak: 0,
        displayAnswer: "6",
        workingSteps: ["2x + 3 = 15", "2x = 12", "x = 6"],
        showWorking: true,
        isLastStep: false,
        still: true,
        onToggleWorking: () => {},
        onShowWorking: () => {},
        onTryAgain: () => {},
        onContinue: () => {},
      }),
    );
    expect(workingHtml).toContain('data-testid="coach-next-step-btn"');
    expect(workingHtml).toContain('data-testid="coach-show-all-btn"');
    expect(workingHtml).toContain("1/3");
  });
});

describe("Phase 1: Daily Sabi Challenge & Printable Worksheet Studio", () => {
  it("generates 3 deterministic distinct-world questions per WAT date and builds clean share text", () => {
    const dateKey = getWatDateKey(new Date("2026-11-20T01:30:00Z"));
    expect(dateKey).toBe("2026-11-20");
    expect(getDailyEditionNumber(dateKey)).toBeGreaterThan(300);

    const a = generateDailyChallenge(dateKey, "primary", "ng");
    const b = generateDailyChallenge(dateKey, "primary", "ng");
    expect(a).toHaveLength(3);
    expect(new Set(a.map((q) => q.worldId)).size).toBe(3);
    expect(a.map((q) => q.problem.prompt.en)).toEqual(b.map((q) => q.problem.prompt.en));

    const updated = recordDailyCompletion(EMPTY_DAILY_STATE, {
      dateKey,
      track: "primary",
      results: [true, true, false],
      score: 2,
      total: 3,
      worlds: a.map((q) => q.worldId),
      completedAtIso: "2026-11-20T02:00:00.000Z",
    });
    expect(updated.lastCompletedDate).toBe(dateKey);

    const share = buildDailyShareText({
      record: updated.completedByKey[`${dateKey}:primary`]!,
      streakDays: 1,
      pupilName: "Tunde",
    });
    expect(share).toContain("Score: 2/3");
    expect(share).toContain("[✓] [✓] [×]");
    expect(share).toContain("/daily");

    const secCore = generateDailyChallenge(dateKey, "secondary", "ng", "core");
    expect(secCore).toHaveLength(3);
    expect(secCore.every((q) => q.problem.track !== "further")).toBe(true);

    const secFurther = generateDailyChallenge(dateKey, "secondary", "ng", "further");
    expect(secFurther).toHaveLength(3);
    expect(secFurther.every((q) => q.problem.track === "further")).toBe(true);

    const secState = recordDailyCompletion(EMPTY_DAILY_STATE, {
      dateKey,
      track: "secondary",
      secondaryFocus: "core",
      results: [true, true, true],
      score: 3,
      total: 3,
      worlds: secCore.map((q) => q.worldId),
      completedAtIso: "2026-11-20T03:00:00.000Z",
    });
    const secShare = buildDailyShareText({
      record: secState.completedByKey[`${dateKey}:secondary:core`]!,
      streakDays: 4,
      pupilName: "Kemi",
    });
    expect(secShare).toContain("SSS 1–3 · Core Maths");
    expect(secShare).toContain("Streak: 4d");
  });

  it("generates deterministic printable worksheets for mixed revision and SSS Further Maths", () => {
    const mixed = generateWorksheetItems({
      worldChoice: "mixed",
      band: "p4_6",
      secondaryFocus: "all",
      count: 10,
      seed: 2026,
      schoolName: "Unity Primary",
      worksheetTitle: "Mid-Term Revision",
    });
    expect(mixed).toHaveLength(10);
    expect(new Set(mixed.map((m) => m.worldId)).size).toBeGreaterThanOrEqual(5);

    const further = generateWorksheetItems({
      worldChoice: "football",
      band: "sss",
      secondaryFocus: "further",
      count: 5,
      seed: 4421,
      schoolName: "King's College",
      worksheetTitle: "Further Maths Quiz",
    });
    expect(further).toHaveLength(5);
    for (const item of further) {
      expect(item.problem.displayAnswer.length).toBeGreaterThan(0);
      expect(typeof describeManipulativeForPrint(item.problem)).not.toBe("undefined");
    }
  });
});
