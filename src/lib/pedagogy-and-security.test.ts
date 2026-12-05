// src/lib/pedagogy-and-security.test.ts
// Covers Phase 1 security hardening & bug fixes + Phase 2 pedagogy engines:
// spaced repetition, misconception diagnosis, concept primers, focused topic drills,
// integrity-checked SABI2 backups, and Exam CBT grading.

import { describe, expect, it } from "vitest";
import { getExamGrade } from "@/components/session/ExamCbtRunner";
import {
  CURRICULUM_WORLDS,
  generateVariantForProblem,
  generateWorldSession,
  getBandTopicCount,
} from "@/lib/curriculum";
import { getConceptPrimer } from "@/lib/curriculum/concept-primers";
import { diagnoseMisconception } from "@/lib/curriculum/misconceptions";
import {
  BACKUP_CODE_V2_PREFIX,
  MAX_BACKUP_BYTES,
  buildBackupCode,
  buildProgressSummary,
  buildShareText,
  extractBackupCode,
  parseBackupCode,
} from "@/lib/progress-share";
import {
  CLASS_BANDS,
  DEFAULT_PROGRESS_STATE,
  addIsoDays,
  getDueReviewTopics,
  getEffectiveMasteryPct,
  getExamReadiness,
  getWorldMasteryPct,
  isTopicReviewDue,
  masteryKey,
  sanitizeProgressState,
  type TopicMastery,
} from "@/lib/progress-storage";
import { DEFAULT_PUPIL_DRAFT } from "@/lib/pupil-storage";
import { sha256SyncHex } from "@/lib/sha256";

describe("Phase 1 security & correctness hardening", () => {
  it("computes standard NIST RFC-6234 SHA-256 digests synchronously", () => {
    expect(sha256SyncHex("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });

  it("blocks prototype pollution keys, unsafe IDs, and excessive entries in progress sanitization", () => {
    const oversizedMastery: Record<string, unknown> = {
      __proto__: { topicId: "hack", worldId: "market", band: "sss", attempts: 9, masteryPct: 100 },
      constructor: { topicId: "hack2", worldId: "market", band: "sss", attempts: 9, masteryPct: 100 },
      "bad key with spaces": {
        topicId: "bad id",
        worldId: "market",
        band: "sss",
        attempts: 1,
        masteryPct: 50,
      },
    };
    for (let i = 0; i < 250; i++) {
      oversizedMastery[`sss:topic-${i}`] = {
        topicId: `topic-${i}`,
        worldId: "workshop",
        band: "sss",
        attempts: 2,
        firstTryWins: 2,
        mastered: true,
        masteryPct: 80,
        lastPracticedDate: "2026-11-18",
      };
    }

    const clean = sanitizeProgressState({
      streakDays: 999_999,
      totalSolved: 99_999_999,
      topicMastery: oversizedMastery,
      unlockedStamps: ["stamp:market:sss", "<script>alert(1)</script>"],
    });

    expect(clean.streakDays).toBeLessThanOrEqual(36_500);
    expect(clean.totalSolved).toBeLessThanOrEqual(1_000_000);
    expect(Object.keys(clean.topicMastery).length).toBeLessThanOrEqual(200);
    expect(Object.prototype.hasOwnProperty.call(clean.topicMastery, "constructor")).toBe(false);
    expect(clean.unlockedStamps).toEqual(["stamp:market:sss"]);
  });

  it("produces integrity-checked SABI2 backup codes and rejects tampered or oversized payloads", () => {
    const sampleProgress = sanitizeProgressState({
      ...DEFAULT_PROGRESS_STATE,
      classBand: "sss",
      totalSolved: 42,
      streakDays: 5,
      topicMastery: {
        [masteryKey("sss", "ws-circle-thm")]: {
          topicId: "ws-circle-thm",
          worldId: "workshop",
          band: "sss",
          attempts: 3,
          firstTryWins: 3,
          mastered: true,
          masteryPct: 100,
          lastPracticedDate: "2026-11-18",
          box: 3,
          nextReviewDate: "2026-11-25",
        },
      },
    });

    const code = buildBackupCode(sampleProgress, { ...DEFAULT_PUPIL_DRAFT, nickname: "Zainab" });
    expect(code.startsWith(BACKUP_CODE_V2_PREFIX)).toBe(true);
    expect(extractBackupCode(`Wrapped backup:\n${code}\nEnd`)).toBe(code);

    const parsed = parseBackupCode(code);
    expect(parsed).not.toBeNull();
    expect(parsed?.progress.totalSolved).toBe(42);
    expect(parsed?.pupil.nickname).toBe("Zainab");

    // Flip 1 character in payload -> checksum must reject!
    const tampered = `${code.slice(0, 10)}${code[10] === "A" ? "B" : "A"}${code.slice(11)}`;
    expect(parseBackupCode(tampered)).toBeNull();

    // Oversized input (> 64KB) -> rejected cleanly
    const huge = `SABI2.${"A".repeat(MAX_BACKUP_BYTES + 10)}.00000000`;
    expect(parseBackupCode(huge)).toBeNull();
  });

  it("computes real band-wide readiness for Exam Hall instead of stuck 0%", () => {
    const progress = sanitizeProgressState({
      ...DEFAULT_PROGRESS_STATE,
      classBand: "jss",
      topicMastery: {
        [masteryKey("jss", "ws-pythagoras")]: {
          topicId: "ws-pythagoras",
          worldId: "workshop",
          band: "jss",
          attempts: 2,
          firstTryWins: 2,
          mastered: true,
          masteryPct: 80,
          lastPracticedDate: "2026-11-18",
        },
        [masteryKey("jss", "fb-simultaneous")]: {
          topicId: "fb-simultaneous",
          worldId: "football",
          band: "jss",
          attempts: 2,
          firstTryWins: 1,
          mastered: false,
          masteryPct: 60,
          lastPracticedDate: "2026-11-18",
        },
      },
    });

    expect(getWorldMasteryPct(progress, "exam-hall", "jss", ["eh-review"])).toBe(70);
    const summary = buildProgressSummary(progress, "Tunde", "jss");
    expect(summary.verificationTag).toMatch(/^SM-[A-F0-9]{6}$/);
    expect(buildShareText(summary)).toContain(summary.verificationTag);
  });
});

describe("Phase 2 pedagogy: spaced repetition, misconceptions, concept primers & CBT", () => {
  it("applies Leitner spaced-repetition intervals, forgetting decay, and exam readiness grading", () => {
    expect(addIsoDays("2026-11-18", 7)).toBe("2026-11-25");

    const entry: TopicMastery = {
      topicId: "fb-quad-root",
      worldId: "football",
      band: "sss",
      attempts: 3,
      firstTryWins: 3,
      mastered: true,
      masteryPct: 100,
      lastPracticedDate: "2026-11-01",
      box: 2,
      nextReviewDate: "2026-11-04",
    };

    // Fresh before due date
    expect(getEffectiveMasteryPct(entry, "2026-11-03")).toBe(100);
    expect(isTopicReviewDue(entry, "2026-11-03")).toBe(false);

    // Overdue after due date -> decays cleanly while flooring at 35%
    expect(isTopicReviewDue(entry, "2026-11-18")).toBe(true);
    const decayed = getEffectiveMasteryPct(entry, "2026-11-18");
    expect(decayed).toBeLessThan(100);
    expect(decayed).toBeGreaterThanOrEqual(35);

    const progress = sanitizeProgressState({
      ...DEFAULT_PROGRESS_STATE,
      classBand: "sss",
      topicMastery: { [masteryKey("sss", "fb-quad-root")]: entry },
    });
    expect(getDueReviewTopics(progress, "sss", "2026-11-18")).toHaveLength(1);

    const readiness = getExamReadiness(
      progress,
      "sss",
      getBandTopicCount("sss", "all"),
      "2026-11-03",
    );
    expect(readiness.practicedCount).toBe(1);
    expect(readiness.masteredCount).toBe(1);
    expect(readiness.readinessPct).toBeGreaterThan(0);
  });

  it("diagnoses exact student misconceptions (half-perimeter, sign-flip, naira-short, binary bit)", () => {
    const perimProblem = generateVariantForProblem("workshop", "p1_3", "ws-perim-box", 101);
    const expectedPerim = Number(
      perimProblem.interaction.kind === "keypad" ? perimProblem.interaction.answer : 0,
    );
    expect(diagnoseMisconception(perimProblem, String(expectedPerim / 2)).code).toBe(
      "half-perimeter",
    );

    const fareProblem = generateVariantForProblem("motor-park", "p1_3", "mp-fare-tray", 101);
    if (fareProblem.interaction.kind === "naira-tray") {
      expect(
        diagnoseMisconception(fareProblem, fareProblem.interaction.targetNaira - 50).code,
      ).toBe("naira-short");
      expect(
        diagnoseMisconception(fareProblem, fareProblem.interaction.targetNaira + 100).code,
      ).toBe("naira-over");
    }

    const binProblem = generateVariantForProblem("solar-lab", "jss", "sl-binary-switch", 101);
    if (binProblem.interaction.kind === "binary-switches") {
      const target = binProblem.interaction.targetDecimal;
      const offByFour = target >= 4 ? target - 4 : target + 4;
      expect(diagnoseMisconception(binProblem, offByFour).code).toBe("binary-single-bit");
    }

    const negProblem = generateVariantForProblem("motor-park", "sss", "mp-vector-dot", 205);
    if (negProblem.interaction.kind === "keypad") {
      const ans = Number(negProblem.interaction.answer);
      if (Number.isFinite(ans) && ans !== 0) {
        expect(diagnoseMisconception(negProblem, String(-ans)).code).toBe("sign-flip");
      }
    }
  });

  it("provides a complete Concept Primer for every world topic and generates focused 5-question topic drills", () => {
    for (const world of CURRICULUM_WORLDS) {
      if (world.id === "exam-hall") continue;
      for (const band of CLASS_BANDS) {
        for (const topic of world.bandTopics[band]) {
          const sample = generateVariantForProblem(world.id, band, topic.id, 77);
          const primer = getConceptPrimer(sample);
          expect(primer.title.en.length).toBeGreaterThan(2);
          expect(primer.bigIdea.en.length).toBeGreaterThan(10);
          expect(primer.formulaLatex.length).toBeGreaterThan(3);
          expect(primer.workedExample.steps.length).toBeGreaterThan(0);
        }
      }
    }

    const drill = generateWorldSession("workshop", "jss", {
      topicId: "ws-pythagoras",
      count: 5,
      seed: 42,
    });
    expect(drill).toHaveLength(5);
    expect(drill.every((p) => p.topicId === "ws-pythagoras")).toBe(true);
  });

  it("grades WAEC/BECE CBT papers with A1–F9 and Primary CBT papers cleanly", () => {
    expect(getExamGrade(82, "sss").code).toBe("A1");
    expect(getExamGrade(71, "sss").code).toBe("B2");
    expect(getExamGrade(52, "jss").code).toBe("C6");
    expect(getExamGrade(30, "sss").code).toBe("F9");
    expect(getExamGrade(85, "p4_6").code).toBe("DISTINCTION");
    expect(getExamGrade(55, "p1_3").code).toBe("PASS");
  });
});
