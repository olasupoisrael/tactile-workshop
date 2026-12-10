import { beforeEach, describe, expect, it } from "vitest";
import { CLASS_LEVELS, type Term } from "./class-practice";
import {
  buildClassTermTopicId,
  parseClassTermTopicId,
  parseClassTopicId,
  resolveTopicLink,
} from "./class-practice/resolve-topic";
import {
  describePodScope,
  findClassChapterTerm,
  forgetDeletedPod,
  generatePodQuestions,
  getClassTermChapters,
  loadPodChallengeSyllabus,
  getPodOwnerKey,
  getSavedStudyPods,
  resolvePodChallengeFocus,
  saveLocalPodAttempt,
  saveStudyPodLocally,
  type PodChallengeSummary,
} from "./study-pods";
import { rememberPodOwnerKey } from "./study-pods-storage";

function challenge(topicId: string, count: 5 | 10 = 10, seed = 4242): PodChallengeSummary {
  return {
    id: "c-term",
    pod_code: "POD-123ABC",
    title: "Term mix",
    world_id: "exam-hall",
    class_band: "sss",
    topic_id: topicId,
    question_count: count,
    seed,
    timer_minutes: 0,
    created_by_alias: "Tunde",
    created_at: "2026-12-09T10:00:00Z",
  };
}

describe("Study Pods by class and term", () => {
  it("round-trips whole-term topic ids", () => {
    const id = buildClassTermTopicId("ss2", "further", 3);
    expect(id).toBe("clsterm-ss2-fm-t3");
    expect(id.length).toBeLessThanOrEqual(60);
    expect(parseClassTermTopicId(id)).toMatchObject({ level: "ss2", track: "further", term: 3 });
    expect(parseClassTermTopicId("cls-ss2-fm-c1")).toBeNull();
    expect(resolveTopicLink(id, "exam-hall", "sss").href).toContain("term=3");
  });

  it("lists chapters for every class and term, and each chapter can make a round", () => {
    for (const level of CLASS_LEVELS) {
      const tracks = level.startsWith("ss") ? (["core", "further"] as const) : (["core"] as const);
      for (const track of tracks) {
        for (const term of [1, 2, 3] as Term[]) {
          const chapters = getClassTermChapters(level, track, term);
          expect(chapters.length, `${level} ${track} term ${term}`).toBeGreaterThan(0);
          for (const ch of chapters) {
            expect(parseClassTopicId(ch.topicId)?.chapterTitle).toBe(ch.title);
            expect(findClassChapterTerm(level, track, ch.title)).toBe(term);
          }
        }
      }
    }
  });

  it("builds a whole-term round that mixes chapters and tags each question with its chapter", async () => {
    // The runner downloads the class syllabus first; so does this test.
    await loadPodChallengeSyllabus(challenge("clsterm-ss1-core-t2"));
    const qs = generatePodQuestions(challenge("clsterm-ss1-core-t2"));
    expect(qs).toHaveLength(10);
    const chapters = new Set(qs.map((q) => q.topicId));
    expect(chapters.size).toBeGreaterThan(1);
    const termTitles = getClassTermChapters("ss1", "core", 2).map((c) => c.topicId);
    for (const q of qs) expect(termTitles).toContain(q.topicId);
    expect(new Set(qs.map((q) => q.prompt.en)).size).toBe(10);
    // Same seed, same round for everyone in the Pod.
    expect(generatePodQuestions(challenge("clsterm-ss1-core-t2")).map((q) => q.prompt.en)).toEqual(
      qs.map((q) => q.prompt.en),
    );
  });

  it("works for primary, JSS and Further Maths terms too", async () => {
    for (const id of ["clsterm-p1-core-t1", "clsterm-jss3-core-t3", "clsterm-ss3-fm-t1"]) {
      await loadPodChallengeSyllabus(challenge(id, 5));
      const qs = generatePodQuestions(challenge(id, 5));
      expect(qs).toHaveLength(5);
      // Class questions, tagged with their chapter, not the World fallback.
      for (const q of qs) expect(q.topicId).toMatch(/^cls-/);
    }
  });

  it("labels the scope and track for term rounds", () => {
    expect(describePodScope(challenge("clsterm-ss1-core-t2"))).toBe("SS1 Core Maths · Second Term · All topics");
    expect(describePodScope(challenge("clsterm-jss2-core-t1"))).toBe("JSS2 · First Term · All topics");
    expect(resolvePodChallengeFocus(challenge("clsterm-ss3-fm-t1"))).toBe("further");
  });
});

describe("deleting a Study Pod clears it from this phone", () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        localStorage: {
          getItem: (k: string) => store.get(k) ?? null,
          setItem: (k: string, v: string) => void store.set(k, v),
          removeItem: (k: string) => void store.delete(k),
          key: (i: number) => [...store.keys()][i] ?? null,
          get length() {
            return store.size;
          },
        },
        dispatchEvent: () => true,
        addEventListener: () => {},
        removeEventListener: () => {},
      },
    });
  });

  it("removes the saved pod, owner key and local attempts, and nothing else", () => {
    saveStudyPodLocally({ podCode: "POD-AAA111", podName: "Gone", classBand: "sss" });
    saveStudyPodLocally({ podCode: "POD-BBB222", podName: "Stays", classBand: "jss" });
    rememberPodOwnerKey("POD-AAA111", "k".repeat(32));
    const attempt = {
      memberAlias: "Tunde",
      score: 3,
      total: 5,
      durationSec: 60,
      perQuestionResults: [true, true, true, false, false],
      weakTopics: [],
      receiptCode: "R1",
      submittedAt: "2026-12-09T10:00:00Z",
      syncPending: false,
    };
    saveLocalPodAttempt({ ...attempt, challengeId: "c1", podCode: "POD-AAA111" });
    saveLocalPodAttempt({ ...attempt, challengeId: "c2", podCode: "POD-BBB222" });

    forgetDeletedPod("pod-aaa111");

    expect(getSavedStudyPods().map((p) => p.podCode)).toEqual(["POD-BBB222"]);
    expect(getPodOwnerKey("POD-AAA111")).toBe("");
    const keys = Array.from({ length: window.localStorage.length }, (_, i) => window.localStorage.key(i));
    expect(keys.some((k) => k?.includes(".c1."))).toBe(false);
    expect(keys.some((k) => k?.includes(".c2."))).toBe(true);
  });
});
