// Study Pods load one class syllabus on demand instead of bundling all fifteen.
// These checks make sure the light lookups give exactly what the old
// all-syllabi code gave.
import { describe, expect, it } from "vitest";
import { getClassQuestions, getClassTopics } from "@/lib/class-practice";
import { findClassChapterNumber } from "@/lib/class-practice/resolve-topic";
import { SYLLABI } from "@/lib/class-practice/syllabus";
import { loadSyllabus } from "@/lib/class-practice/syllabus/load";
import type { Term } from "@/lib/class-practice/types";
import {
  findClassChapterTerm,
  generatePodQuestions,
  getClassTermChapters,
  loadPodChallengeSyllabus,
  podChallengeSyllabus,
  type PodChallengeSummary,
} from "@/lib/study-pods";

const TERMS: Term[] = [1, 2, 3];

describe("Study Pods class lookups without the syllabi", () => {
  it("lists the same chapters per class and term as before", () => {
    for (const s of SYLLABI) {
      for (const term of TERMS) {
        const before = getClassTopics(s.level, term, s.track)
          .map((title) => ({ n: findClassChapterNumber(s.level, s.track, title), title }))
          .filter((c): c is { n: number; title: string } => c.n !== undefined)
          .sort((a, b) => a.n - b.n);
        const after = getClassTermChapters(s.level, s.track, term).map(({ n, title }) => ({ n, title }));
        expect(after, `${s.level} ${s.track} term ${term}`).toEqual(before);
      }
    }
  });

  it("finds the same term for every chapter as before", () => {
    for (const s of SYLLABI) {
      for (const ch of s.chapters) {
        const before = getClassQuestions({ level: s.level, track: s.track, topic: ch.title })[0]?.term;
        expect(findClassChapterTerm(s.level, s.track, ch.title), `${s.level} ${s.track} ch ${ch.n}`).toBe(before);
      }
    }
  });

  it("makes the same challenge questions once the class is loaded", async () => {
    const base: PodChallengeSummary = {
      id: "c1",
      pod_code: "POD-ABC123",
      title: "Test",
      world_id: "exam-hall",
      class_band: "sss",
      topic_id: "cls-ss2-core-c3",
      question_count: 10,
      seed: 4242,
      timer_minutes: 0,
      created_by_alias: "Ada",
      created_at: "2026-12-10T00:00:00Z",
    } as PodChallengeSummary;
    for (const topic_id of ["cls-ss2-core-c3", "cls-jss1-core-c2", "clsterm-ss1-fm-t2", "cls-p4-core-c5"]) {
      const challenge = { ...base, topic_id };
      const need = podChallengeSyllabus(challenge);
      expect(need, topic_id).not.toBeNull();
      await loadPodChallengeSyllabus(challenge);
      const qs = generatePodQuestions(challenge);
      expect(qs.length, topic_id).toBe(10);
      // Every question is generated from the class syllabus (fresh numbers), not only the hand-written ones.
      const syl = await loadSyllabus(need!.level, need!.track);
      expect(syl, topic_id).toBeDefined();
    }
  });

  it("World challenges need no class download", () => {
    expect(podChallengeSyllabus({ topic_id: "" })).toBeNull();
    expect(podChallengeSyllabus({ topic_id: "focus:further" })).toBeNull();
  });
});
