import { beforeEach, describe, expect, it } from "vitest";
import { generateHomeworkQuestions } from "./homework-drill";
import { CLASS_BANDS, formatClassBandOption } from "./progress-storage";
import {
  buildPodChallengeWhatsAppText,
  buildPodInviteWhatsAppText,
  buildPodQuestionHelpWhatsAppText,
  buildPodScoreboardWhatsAppText,
  computePodWeakTopics,
  computeQuestionBreakdown,
  encodePodTopicAndFocus,
  generatePodCode,
  generatePodQuestions,
  generatePodUnlockToken,
  getPodSpecificTopicId,
  getSavedStudyPods,
  isValidPodCode,
  loadLocalPodAttempt,
  normalizePodCode,
  removeSavedStudyPod,
  resolvePodChallengeFocus,
  saveLocalPodAttempt,
  saveStudyPodLocally,
  type PodSubmission,
} from "./study-pods";

describe("study-pods helpers and breakdown logic", () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        localStorage: {
          getItem: (k: string) => store.get(k) ?? null,
          setItem: (k: string, v: string) => {
            store.set(k, v);
          },
          removeItem: (k: string) => {
            store.delete(k);
          },
        },
        dispatchEvent: () => true,
        addEventListener: () => {},
        removeEventListener: () => {},
      },
    });
  });

  it("generates and validates POD-XXXXXX codes", () => {
    const code = generatePodCode();
    expect(isValidPodCode(code)).toBe(true);
    expect(normalizePodCode("  pod-ab23cd ")).toBe("POD-AB23CD");
    expect(isValidPodCode("CLS-AB23CD")).toBe(false);
    expect(isValidPodCode("POD-123")).toBe(false);
  });

  it("persists saved pods and local locked attempts cleanly", () => {
    saveStudyPodLocally({
      podCode: "POD-SS3ABC",
      podName: "SS3A Squad",
      classBand: "sss",
    });
    expect(getSavedStudyPods()).toHaveLength(1);
    expect(getSavedStudyPods()[0]?.podName).toBe("SS3A Squad");

    const tok = generatePodUnlockToken();
    expect(tok).toHaveLength(32);

    saveLocalPodAttempt({
      challengeId: "chal-1",
      podCode: "POD-SS3ABC",
      memberAlias: "Tunde",
      unlockToken: tok,
      score: 4,
      total: 5,
      durationSec: 95,
      perQuestionResults: [true, true, false, true, true],
      weakTopics: ["quadratics"],
      receiptCode: "POD-REC-1",
      submittedAt: "2026-12-05T10:00:00.000Z",
      syncPending: false,
    });
    const loaded = loadLocalPodAttempt("chal-1", "tunde");
    expect(loaded?.score).toBe(4);
    expect(loaded?.unlockToken).toBe(tok);
    expect(loaded?.perQuestionResults).toEqual([true, true, false, true, true]);

    removeSavedStudyPod("POD-SS3ABC");
    expect(getSavedStudyPods()).toHaveLength(0);
  });

  it("computes 'Who Cracked What' breakdown, hardest question, and Pod weak topics", () => {
    const questions = generateHomeworkQuestions({
      worldId: "football",
      band: "sss",
      count: 5,
      seed: 4821,
      timerMinutes: 0,
      title: "Pod Set",
      secondaryFocus: "all",
    });

    const submissions: PodSubmission[] = [
      {
        id: "s1",
        member_alias: "Kemi",
        score: 4,
        total: 5,
        duration_sec: 120,
        per_question_results: [true, true, true, true, false],
        weak_topics: [],
        receipt_code: "R1",
        submitted_at: "2026-12-05T10:01:00Z",
      },
      {
        id: "s2",
        member_alias: "Tunde",
        score: 2,
        total: 5,
        duration_sec: 140,
        per_question_results: [true, false, false, true, false],
        weak_topics: [],
        receipt_code: "R2",
        submitted_at: "2026-12-05T10:02:00Z",
      },
      {
        id: "s3",
        member_alias: "Emeka",
        score: 2,
        total: 5,
        duration_sec: 160,
        per_question_results: [true, true, false, false, false],
        weak_topics: [],
        receipt_code: "R3",
        submitted_at: "2026-12-05T10:03:00Z",
      },
    ];

    const breakdown = computeQuestionBreakdown(questions, submissions, "Tunde");
    expect(breakdown).toHaveLength(5);
    expect(breakdown[2]?.solvedBy).toEqual(["Kemi"]);
    expect(breakdown[2]?.missedBy).toEqual(["Tunde", "Emeka"]);
    expect(breakdown[2]?.viewerCorrect).toBe(false);
    expect(breakdown[4]?.isHardest).toBe(true); // 0/3 solved = 0%

    const weak = computePodWeakTopics(questions, submissions);
    expect(weak.length).toBeGreaterThan(0);
    expect(weak[0]!.missCount).toBeGreaterThanOrEqual(2);
  });

  it("formats targeted WhatsApp invite, challenge, scoreboard, and peer-help messages", () => {
    const invite = buildPodInviteWhatsAppText({
      podName: "SS3A Squad",
      podCode: "POD-123ABC",
      classBand: "sss",
      shareUrl: "https://sabimaths.vercel.app/pods?code=POD-123ABC",
    });
    expect(invite).toContain("POD-123ABC");

    const challengeText = buildPodChallengeWhatsAppText({
      podName: "SS3A Squad",
      challenge: {
        id: "c1",
        pod_code: "POD-123ABC",
        title: "Surds & Matrices",
        world_id: "solar-lab",
        class_band: "sss",
        topic_id: "",
        question_count: 5,
        seed: 77,
        timer_minutes: 10,
        created_by_alias: "Tunde",
        created_at: "2026-12-05T10:00:00Z",
      },
      shareUrl: "https://sabimaths.vercel.app/pods?code=POD-123ABC&c=c1",
    });
    expect(challengeText).toContain("Surds & Matrices");
    expect(challengeText).toContain("10 min");

    const help = buildPodQuestionHelpWhatsAppText({
      podName: "SS3A Squad",
      challengeTitle: "Surds & Matrices",
      questionNumber: 3,
      promptText: "Solve x² − 5x + 6 = 0.",
      solvedBy: ["Kemi"],
      totalAttempts: 3,
      shareUrl: "https://sabimaths.vercel.app/pods?code=POD-123ABC&c=c1",
    });
    expect(help).toContain("Kemi cracked Q3 (1/3 solved)");
    expect(help).toContain("paper working");

    const board = buildPodScoreboardWhatsAppText({
      podName: "SS3A Squad",
      challengeTitle: "Surds & Matrices",
      submissions: [
        {
          id: "s1",
          member_alias: "Kemi",
          score: 5,
          total: 5,
          duration_sec: 90,
          per_question_results: [true, true, true, true, true],
          weak_topics: [],
          receipt_code: "R1",
          submitted_at: "2026-12-05T10:01:00Z",
        },
      ],
      shareUrl: "https://sabimaths.vercel.app/pods?code=POD-123ABC&c=c1",
    });
    expect(board).toContain("1. Kemi — 5/5");
  });

  it("formats band options cleanly without duplicating JSS/SSS labels and builds class-chapter pod rounds", () => {
    for (const band of CLASS_BANDS) {
      const label = formatClassBandOption(band);
      const parts = label.split(/\s+[—–-]\s+/);
      if (parts.length === 2) {
        expect(parts[0]).not.toBe(parts[1]);
      }
      expect(label).not.toMatch(/(JSS 1-3|SSS 1-3)\s+[—–-]\s+\1/);
    }
    expect(formatClassBandOption("jss")).toBe("JSS 1–3 (BECE)");
    expect(formatClassBandOption("sss")).toBe("SSS 1–3 (WAEC / JAMB)");

    const clsQuestions = generatePodQuestions({
      id: "c-fm",
      pod_code: "POD-123ABC",
      title: "SS3 FM Matrices",
      world_id: "solar-lab",
      class_band: "sss",
      topic_id: "cls-ss3-fm-c1",
      question_count: 5,
      seed: 42,
      timer_minutes: 0,
      created_by_alias: "Tunde",
      created_at: "2026-12-05T10:00:00Z",
    });
    expect(clsQuestions).toHaveLength(5);
    expect(clsQuestions.every((q) => q.topicId === "cls-ss3-fm-c1" && q.workingSteps.en.length > 0)).toBe(true);
  });

  it("encodes, resolves, filters, and shares SSS Core vs Further Maths pod challenges cleanly", () => {
    expect(encodePodTopicAndFocus("sss", "", "core")).toBe("focus:core");
    expect(encodePodTopicAndFocus("sss", "", "further")).toBe("focus:further");
    expect(encodePodTopicAndFocus("sss", "", "all")).toBe("");
    expect(encodePodTopicAndFocus("jss", "", "core")).toBe("");
    expect(getPodSpecificTopicId("focus:core")).toBeUndefined();
    expect(getPodSpecificTopicId("cls-ss3-fm-c1")).toBe("cls-ss3-fm-c1");

    const base = {
      id: "c-track",
      pod_code: "POD-123ABC",
      title: "SSS Track Test",
      world_id: "football" as const,
      class_band: "sss" as const,
      question_count: 5 as const,
      seed: 101,
      timer_minutes: 0 as const,
      created_by_alias: "Tunde",
      created_at: "2026-12-05T10:00:00Z",
    };

    const coreChallenge = { ...base, topic_id: "focus:core" };
    expect(resolvePodChallengeFocus(coreChallenge)).toBe("core");
    const coreQuestions = generatePodQuestions(coreChallenge);
    expect(coreQuestions).toHaveLength(5);
    expect(coreQuestions.every((q) => q.track !== "further")).toBe(true);
    expect(
      buildPodChallengeWhatsAppText({
        podName: "SS3 Core",
        challenge: coreChallenge,
        shareUrl: "https://sabimaths.vercel.app/pods?code=POD-123ABC&c=c-track",
      }),
    ).toContain("Core Maths");

    const furtherChallenge = { ...base, topic_id: "focus:further" };
    expect(resolvePodChallengeFocus(furtherChallenge)).toBe("further");
    const furtherQuestions = generatePodQuestions(furtherChallenge);
    expect(furtherQuestions).toHaveLength(5);
    expect(furtherQuestions.every((q) => q.track === "further")).toBe(true);
    expect(
      buildPodChallengeWhatsAppText({
        podName: "SS3 FM",
        challenge: furtherChallenge,
        shareUrl: "https://sabimaths.vercel.app/pods?code=POD-123ABC&c=c-track",
      }),
    ).toContain("Further Maths");
  });
});
