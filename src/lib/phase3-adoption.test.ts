// src/lib/phase3-adoption.test.ts
// Unit tests for Phase 3 adoption systems:
// multi-profile family device store, regional curriculum packs,
// adaptive placement diagnostic, and deterministic WhatsApp homework drills.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { generateVariantForProblem } from "@/lib/curriculum";
import {
  buildHomeworkQuery,
  buildHomeworkReceipt,
  generateHomeworkQuestions,
  parseHomeworkQuery,
  type HomeworkConfig,
} from "@/lib/homework-drill";
import {
  computePlacementRecommendation,
  generateDiagnosticQuestion,
  stepDiagnosticBand,
  type DiagnosticRecord,
} from "@/lib/placement-diagnostic";
import {
  MAX_PROFILES,
  createLearnerProfile,
  deleteLearnerProfile,
  loadProfilesStore,
  switchLearnerProfile,
} from "@/lib/profiles-storage";
import { clearProgress, loadProgress, recordAttemptOutcome } from "@/lib/progress-storage";
import { clearPupilDraft, loadPupilDraft } from "@/lib/pupil-storage";
import {
  REGION_PACKS,
  adaptProblemToRegion,
  parseRegionPackId,
} from "@/lib/region-packs";

describe("Phase 3: Multi-profile shared-phone storage", () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, val: string) => {
          store.set(key, val);
        },
        removeItem: (key: string) => {
          store.delete(key);
        },
      },
      dispatchEvent: vi.fn(),
    });
    clearProgress();
    clearPupilDraft();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("isolates sibling progress and avatars when switching profiles and enforces MAX_PROFILES", () => {
    recordAttemptOutcome({
      worldId: "market",
      band: "p4_6",
      topicId: "mk-profit-pct",
      solvedFirstTry: true,
      solvedEventually: true,
      date: "2026-11-19",
    });

    const initial = loadProfilesStore();
    expect(initial.profiles).toHaveLength(1);
    expect(initial.profiles[0]!.progress.totalSolved).toBe(1);

    // Add sibling in SSS
    const afterAdd = createLearnerProfile({
      nickname: "Amaka",
      classBand: "sss",
      gender: "girl",
      skin: 4,
    });
    expect(afterAdd.profiles).toHaveLength(2);
    expect(loadPupilDraft().nickname).toBe("Amaka");
    expect(loadProgress().classBand).toBe("sss");
    expect(loadProgress().totalSolved).toBe(0);

    // Switch back to Profile 1 -> restores first sibling's progress cleanly
    switchLearnerProfile(initial.profiles[0]!.id);
    expect(loadProgress().totalSolved).toBe(1);

    // Enforce MAX_PROFILES cap (6)
    for (let i = 0; i < 10; i++) {
      createLearnerProfile({ nickname: `Kid ${i}`, classBand: "jss" });
    }
    expect(loadProfilesStore().profiles.length).toBe(MAX_PROFILES);

    // Deleting a profile leaves at least 1
    const activeId = loadProfilesStore().activeProfileId;
    const afterDelete = deleteLearnerProfile(activeId);
    expect(afterDelete.profiles.length).toBe(MAX_PROFILES - 1);
  });
});

describe("Phase 3: Regional curriculum pack adapter", () => {
  it("adapts Naira, Nigerian corridors, and NERDC/WAEC tags cleanly for Ghana, Kenya, and Global", () => {
    expect(parseRegionPackId("gh")).toBe("gh");
    expect(parseRegionPackId("unknown")).toBe("ng");

    const ngProblem = generateVariantForProblem("motor-park", "p1_3", "mp-fare-tray", 101);
    expect(adaptProblemToRegion(ngProblem, "ng")).toBe(ngProblem);

    const ghProblem = adaptProblemToRegion(ngProblem, "gh");
    expect(ghProblem.prompt.en).toContain(REGION_PACKS.gh.currencySymbol);
    expect(ghProblem.prompt.en).not.toContain("₦");
    expect(ghProblem.nerdcTag).toContain("NaCCA");

    const keProblem = adaptProblemToRegion(ngProblem, "ke");
    expect(keProblem.prompt.en).toContain("KSh");
    expect(keProblem.nerdcTag).toContain("CBC");

    const globalProblem = adaptProblemToRegion(ngProblem, "global");
    expect(globalProblem.prompt.en).toContain("$");
    expect(globalProblem.nerdcTag).toContain("Global Core");
  });
});

describe("Phase 3: Adaptive placement diagnostic & deterministic WhatsApp homework drills", () => {
  it("steps bands up/down adaptively and recommends accurate placement", () => {
    expect(stepDiagnosticBand("p4_6", true)).toBe("jss");
    expect(stepDiagnosticBand("p4_6", false)).toBe("p1_3");
    expect(stepDiagnosticBand("sss", true)).toBe("sss");
    expect(stepDiagnosticBand("p1_3", false)).toBe("p1_3");

    const records: DiagnosticRecord[] = [];
    const band = "p4_6" as const;
    for (let i = 0; i < 6; i++) {
      const p = generateDiagnosticQuestion(i, band, 5000);
      records.push({
        problem: p,
        band,
        worldId: p.worldId as DiagnosticRecord["worldId"],
        correct: i < 5,
      });
    }
    const rec = computePlacementRecommendation(records);
    expect(rec.correctCount).toBe(5);
    expect(rec.accuracyPct).toBe(83);
    expect(rec.recommendedBand).toBe("p4_6");
    expect(rec.missedTopics).toHaveLength(1);
  });

  it("round-trips homework query links deterministically and creates verified SM-HW receipts", () => {
    const cfg: HomeworkConfig = {
      worldId: "football",
      band: "sss",
      topicId: "fb-quad-root",
      count: 10,
      seed: 4821,
      timerMinutes: 15,
      title: "SS2A Quadratics Drill",
      secondaryFocus: "core",
    };

    const query = buildHomeworkQuery(cfg);
    const parsed = parseHomeworkQuery(`?${query}`);
    expect(parsed).toEqual(cfg);

    // Deterministic across two students' devices
    const setA = generateHomeworkQuestions(cfg, "ng");
    const setB = generateHomeworkQuestions(cfg, "ng");
    expect(setA).toHaveLength(10);
    expect(setA.map((q) => q.prompt.en)).toEqual(setB.map((q) => q.prompt.en));

    const receipt = buildHomeworkReceipt({
      cfg,
      pupilName: "Chinedu",
      correctCount: 9,
      totalCount: 10,
      timeUsedSeconds: 412,
      missedTopicLabels: ["Quadratic roots"],
    });
    expect(receipt.receiptCode).toMatch(/^SM-HW-[A-F0-9]{6}$/);
    expect(receipt.shareText).toContain("Chinedu");
    expect(receipt.shareText).toContain("9/10 (90%)");
    expect(receipt.shareText).toContain(receipt.receiptCode);
  });
});
