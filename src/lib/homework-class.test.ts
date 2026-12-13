// Homework set from a class chapter or a whole term (class, term, topic).
import { describe, expect, it } from "vitest";
import { getClassTermChapters } from "@/lib/class-practice/class-round";
import { buildClassTermTopicId, parseClassTopicId } from "@/lib/class-practice/resolve-topic";
import { CLASS_LEVELS, type ClassLevel, type ClassTrack } from "@/lib/class-practice/types";
import {
  buildHomeworkQuery,
  currentSchoolTerm,
  generateHomeworkQuestions,
  guessLevelFromClassName,
  homeworkSyllabus,
  isClassHomework,
  loadHomeworkSyllabus,
  parseHomeworkQuery,
  type HomeworkConfig,
} from "./homework-drill";

const ss2Term1 = getClassTermChapters("ss2", "core", 1);
const chapter = ss2Term1[0]!;

function classCfg(topicId: string, count: HomeworkConfig["count"] = 10, seed = 4821): HomeworkConfig {
  return {
    worldId: "exam-hall",
    band: "sss",
    topicId,
    count,
    seed,
    timerMinutes: 15,
    title: "",
    secondaryFocus: "all",
    classCode: "CLS-ABC234",
  };
}

describe("class homework links", () => {
  it("round-trips a chapter through the link and names it by default", () => {
    const cfg = classCfg(chapter.topicId);
    const parsed = parseHomeworkQuery(buildHomeworkQuery(cfg))!;
    expect(parsed.topicId).toBe(chapter.topicId);
    expect(parsed.classCode).toBe("CLS-ABC234");
    expect(isClassHomework(parsed)).toBe(true);
    expect(parsed.title).toContain("SS2 Maths");
    expect(parsed.title.length).toBeLessThanOrEqual(48);
  });

  it("needs the class's own questions, and nothing for story worlds", () => {
    expect(homeworkSyllabus(classCfg(chapter.topicId))).toEqual({ level: "ss2", track: "core" });
    expect(homeworkSyllabus({ topicId: "fm-ratio" })).toBeNull();
  });

  it("gives every pupil the same questions, all from the chosen chapter", async () => {
    const cfg = classCfg(chapter.topicId);
    await loadHomeworkSyllabus(cfg);
    const a = generateHomeworkQuestions(cfg);
    const b = generateHomeworkQuestions(parseHomeworkQuery(buildHomeworkQuery(cfg))!);
    expect(a).toHaveLength(10);
    expect(a.map((q) => q.prompt)).toEqual(b.map((q) => q.prompt));
    expect(new Set(a.map((q) => q.topicId))).toEqual(new Set([chapter.topicId]));
  });

  it("a whole-term homework mixes that term's chapters only", async () => {
    const cfg = classCfg(buildClassTermTopicId("ss2", "core", 1), 15);
    await loadHomeworkSyllabus(cfg);
    const qs = generateHomeworkQuestions(cfg);
    expect(qs).toHaveLength(15);
    const termIds = new Set(ss2Term1.map((c) => c.topicId));
    for (const q of qs) expect(termIds.has(q.topicId)).toBe(true);
    expect(new Set(qs.map((q) => q.topicId)).size).toBeGreaterThan(1);
  });

  it("every class, subject and term has questions for a 15-question homework", async () => {
    const empty: string[] = [];
    for (const level of CLASS_LEVELS as readonly ClassLevel[]) {
      const tracks: ClassTrack[] = level.startsWith("ss") ? ["core", "further"] : ["core"];
      for (const track of tracks) {
        for (const term of [1, 2, 3] as const) {
          const chapters = getClassTermChapters(level, track, term);
          if (chapters.length === 0) continue;
          const cfg = classCfg(buildClassTermTopicId(level, track, term), 15);
          await loadHomeworkSyllabus(cfg);
          if (generateHomeworkQuestions(cfg).length < 15) empty.push(`${level}:${track}:t${term}`);
          for (const c of chapters) {
            const one = classCfg(c.topicId, 5);
            if (generateHomeworkQuestions(one).length < 5) empty.push(c.topicId);
            expect(parseClassTopicId(c.topicId)).not.toBeNull();
          }
        }
      }
    }
    expect(empty).toEqual([]);
  }, 60_000);
});

describe("builder defaults", () => {
  it("picks the school term from the month", () => {
    expect(currentSchoolTerm(new Date(2026, 11, 13))).toBe(1);
    expect(currentSchoolTerm(new Date(2027, 0, 10))).toBe(2);
    expect(currentSchoolTerm(new Date(2027, 4, 2))).toBe(3);
    expect(currentSchoolTerm(new Date(2027, 8, 15))).toBe(1);
  });

  it("guesses the class from a classroom name", () => {
    expect(guessLevelFromClassName("SS2 Gold")).toBe("ss2");
    expect(guessLevelFromClassName("S.S.S 3 Science")).toBe("ss3");
    expect(guessLevelFromClassName("JSS 1 Blue")).toBe("jss1");
    expect(guessLevelFromClassName("Basic 8 A")).toBe("jss2");
    expect(guessLevelFromClassName("Primary 5 Rose")).toBe("p5");
    expect(guessLevelFromClassName("Maths Club")).toBeNull();
  });
});
