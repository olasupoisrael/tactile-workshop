import { describe, expect, it } from "vitest";
import { getClassQuestions, getClassTopics, SYLLABI } from "./class-practice";
import { SYLLABUS_CHAPTER_INDEX, SYLLABUS_CHAPTER_TERMS } from "./class-practice/chapter-index";
import { classQuestionsFrom, classTopicsFrom } from "./class-practice/query";
import { SYLLABUS_KEYS, loadSyllabus } from "./class-practice/syllabus/load";
import { generateSyllabus } from "./class-practice/syllabus";
import { CURRICULUM_OUTLINES } from "./class-practice/syllabus/outlines";
import { checkProblemAnswer } from "./curriculum/types";
import { classQuestionToProblem } from "./past-questions";

describe("section-by-section syllabi", () => {
  it("gives every chapter and every section its own question makers and generated questions", () => {
    for (const s of SYLLABI) {
      expect(s.chapters.length, s.level).toBeGreaterThan(0);
      const generated = generateSyllabus(s, 1);
      for (const ch of s.chapters) {
        expect(ch.sections.length, `${s.level} ch ${ch.n}`).toBeGreaterThan(0);
        for (const sec of ch.sections) {
          expect(sec.makers.length, `${s.level} ch ${ch.n}: ${sec.title}`).toBeGreaterThan(0);
          const count = generated.filter((q) => q.topic === ch.title && q.section === sec.title).length;
          expect(count, `${s.level} (${s.track}) ch ${ch.n}: ${sec.title} produced 0 questions`).toBeGreaterThan(0);
        }
      }
    }
  });

  // Classes topped up so every section has at least three kinds of question.
  // Add a class here once its sections are all at three or more.
  const DEEPENED = ["ss1:core", "p6:core", "ss3:further", "ss2:further", "ss1:further", "jss3:core", "jss2:core", "jss1:core", "ss3:core", "ss2:core", "p5:core", "p4:core", "p3:core", "p2:core", "p1:core"];
  it("gives every section of a topped-up class at least three kinds of question", () => {
    for (const s of SYLLABI.filter((x) => DEEPENED.includes(`${x.level}:${x.track}`))) {
      for (const ch of s.chapters) {
        for (const sec of ch.sections) {
          expect(sec.makers.length, `${s.level} ch ${ch.n}: ${sec.title}`).toBeGreaterThanOrEqual(3);
        }
      }
    }
  });

  it("keeps chapters in book order with a three-term split", () => {
    for (const s of SYLLABI) {
      const ns = s.chapters.map((c) => c.n);
      expect(ns).toEqual([...ns].sort((a, b) => a - b));
      const terms = s.chapters.map((c) => c.term);
      expect(terms).toEqual([...terms].sort());
      expect(new Set(terms).size).toBe(3);
    }
  });

  for (const s of SYLLABI) {
    it(`makes sound questions across many seeds (${s.level} ${s.track})`, () => {
      for (let seed = 1; seed <= 40; seed++) {
        for (const q of generateSyllabus(s, seed)) {
          const text = [q.prompt, ...q.options, ...q.steps, q.tip ?? ""]
            .join(" ")
            .replace(/\) undefined\?|(is|are) undefined|undefined when/g, "");
          expect(text, `${q.id}: ${text}`).not.toMatch(/NaN|undefined|Infinity|\[object/);
          expect(text, `${q.id}: ${text}`).not.toMatch(/(^|[\s(=:])-\d/);
          expect(new Set(q.options).size, `${q.id}: ${q.options.join(" | ")}`).toBe(4);
          expect(q.steps.length).toBeGreaterThan(0);
        }
      }
    }, 30_000);
  }

  it("gives fresh numbers for a new seed and markable answers", () => {
    const a = getClassQuestions({ level: "ss2", term: 1, seed: 1 }).filter((q) => q.section);
    const b = getClassQuestions({ level: "ss2", term: 1, seed: 2 }).filter((q) => q.section);
    expect(a.length).toBeGreaterThan(50);
    expect(a.map((q) => q.prompt)).not.toEqual(b.map((q) => q.prompt));
    for (const q of a) {
      const p = classQuestionToProblem(q);
      if (p.interaction.kind !== "choice") throw new Error("expected choice");
      expect(checkProblemAnswer(p, p.interaction.correctId)).toBe(true);
    }
  });

  it("lists SSS 2 topics in the guide's chapter order", () => {
    const ss2 = SYLLABI.find((s) => s.level === "ss2")!;
    const all = [1, 2, 3].flatMap((t) => getClassTopics("ss2", t as 1 | 2 | 3));
    const chapterTitles = ss2.chapters.map((c) => c.title);
    expect(all.filter((t) => chapterTitles.includes(t))).toEqual(chapterTitles);
    expect(
      getClassQuestions({ level: "ss2", term: 1, topic: "Logarithms of numbers less than one" }).length,
    ).toBeGreaterThanOrEqual(20);
  });

  it("lists SSS 1 topics in the guide's chapter order", () => {
    const ss1 = SYLLABI.find((s) => s.level === "ss1")!;
    expect(ss1.chapters).toHaveLength(20);
    const all = [1, 2, 3].flatMap((t) => getClassTopics("ss1", t as 1 | 2 | 3));
    const chapterTitles = ss1.chapters.map((c) => c.title);
    expect(all.filter((t) => chapterTitles.includes(t))).toEqual(chapterTitles);
    expect(getClassQuestions({ level: "ss1", term: 1, topic: "Logarithms" }).length).toBeGreaterThanOrEqual(20);
  });

  it("lists SSS 3 topics in the guide's chapter order", () => {
    const ss3 = SYLLABI.find((s) => s.level === "ss3")!;
    expect(ss3.chapters).toHaveLength(22); // 21 guide chapters + WAEC vectors and transformations
    const all = [1, 2, 3].flatMap((t) => getClassTopics("ss3", t as 1 | 2 | 3));
    const chapterTitles = ss3.chapters.map((c) => c.title);
    expect(all.filter((t) => chapterTitles.includes(t))).toEqual(chapterTitles);
  });
  it("lists JSS 1 topics in the guide's chapter order", () => {
    const jss1 = SYLLABI.find((s) => s.level === "jss1")!;
    expect(jss1.chapters).toHaveLength(23);
    const all = [1, 2, 3].flatMap((t) => getClassTopics("jss1", t as 1 | 2 | 3));
    const chapterTitles = jss1.chapters.map((c) => c.title);
    expect(all.filter((t) => chapterTitles.includes(t))).toEqual(chapterTitles);
  });
  it("lists JSS 2 topics in the guide's chapter order", () => {
    const jss2 = SYLLABI.find((s) => s.level === "jss2")!;
    expect(jss2.chapters).toHaveLength(22);
    const all = [1, 2, 3].flatMap((t) => getClassTopics("jss2", t as 1 | 2 | 3));
    const chapterTitles = jss2.chapters.map((c) => c.title);
    expect(all.filter((t) => chapterTitles.includes(t))).toEqual(chapterTitles);
  });
  it("lists JSS 3 topics in the guide's chapter order", () => {
    const jss3 = SYLLABI.find((s) => s.level === "jss3")!;
    expect(jss3.chapters).toHaveLength(19);
    const all = [1, 2, 3].flatMap((t) => getClassTopics("jss3", t as 1 | 2 | 3));
    const chapterTitles = jss3.chapters.map((c) => c.title);
    expect(all.filter((t) => chapterTitles.includes(t))).toEqual(chapterTitles);
  });
  it("lists Primary 1 topics in the guide's chapter order", () => {
    const p1 = SYLLABI.find((s) => s.level === "p1")!;
    expect(p1.chapters).toHaveLength(16);
    const all = [1, 2, 3].flatMap((t) => getClassTopics("p1", t as 1 | 2 | 3));
    const chapterTitles = p1.chapters.map((c) => c.title);
    expect(all.filter((t) => chapterTitles.includes(t))).toEqual(chapterTitles);
  });
  it("lists Primary 2 topics in the NERDC scheme order, with no stray topics", () => {
    const p2 = SYLLABI.find((s) => s.level === "p2")!;
    expect(p2.chapters).toHaveLength(21);
    const all = [1, 2, 3].flatMap((t) => getClassTopics("p2", t as 1 | 2 | 3));
    expect(all).toEqual(p2.chapters.map((c) => c.title));
  });
  it("lists Primary 3 topics in the NERDC scheme order, with no stray topics", () => {
    const p3 = SYLLABI.find((s) => s.level === "p3")!;
    expect(p3.chapters).toHaveLength(19);
    const all = [1, 2, 3].flatMap((t) => getClassTopics("p3", t as 1 | 2 | 3));
    expect(all).toEqual(p3.chapters.map((c) => c.title));
  });
  it("lists Primary 4 topics in the NERDC scheme order, with no stray topics", () => {
    const p4 = SYLLABI.find((s) => s.level === "p4")!;
    expect(p4.chapters).toHaveLength(23);
    const all = [1, 2, 3].flatMap((t) => getClassTopics("p4", t as 1 | 2 | 3));
    expect(all).toEqual(p4.chapters.map((c) => c.title));
  });
  it("lists Primary 5 topics in the NERDC scheme order, with no stray topics", () => {
    const p5 = SYLLABI.find((s) => s.level === "p5")!;
    expect(p5.chapters).toHaveLength(28);
    const all = [1, 2, 3].flatMap((t) => getClassTopics("p5", t as 1 | 2 | 3));
    expect(all).toEqual(p5.chapters.map((c) => c.title));
  });
  it("lists Primary 6 topics in the NERDC scheme order, with no stray topics", () => {
    const p6 = SYLLABI.find((s) => s.level === "p6")!;
    expect(p6.chapters).toHaveLength(23);
    const all = [1, 2, 3].flatMap((t) => getClassTopics("p6", t as 1 | 2 | 3));
    expect(all).toEqual(p6.chapters.map((c) => c.title));
  });
  it("lists SSS 1 Further Maths topics in New Further Mathematics Project 1 order", () => {
    const fm1 = SYLLABI.find((s) => s.level === "ss1" && s.track === "further")!;
    expect(fm1.chapters).toHaveLength(20);
    const all = [1, 2, 3].flatMap((t) => getClassTopics("ss1", t as 1 | 2 | 3, "further"));
    expect(all).toEqual(fm1.chapters.map((c) => c.title));
    for (const t of [1, 2, 3] as const) {
      const fromTerm = getClassTopics("ss1", t, "further");
      expect(fromTerm).toEqual(fm1.chapters.filter((c) => c.term === t).map((c) => c.title));
    }
  });
  it("lists SSS 2 Further Maths topics in New Further Mathematics Project 2 order", () => {
    const fm2 = SYLLABI.find((s) => s.level === "ss2" && s.track === "further")!;
    expect(fm2.chapters).toHaveLength(17);
    for (const t of [1, 2, 3] as const) {
      expect(getClassTopics("ss2", t, "further")).toEqual(fm2.chapters.filter((c) => c.term === t).map((c) => c.title));
    }
  });
  it("lists SSS 3 Further Maths topics in New Further Mathematics Project 3 order", () => {
    const fm3 = SYLLABI.find((s) => s.level === "ss3" && s.track === "further")!;
    expect(fm3.chapters).toHaveLength(16);
    expect([1, 2, 3].map((t) => fm3.chapters.filter((c) => c.term === t).length)).toEqual([6, 5, 5]);
    for (const t of [1, 2, 3] as const) {
      expect(getClassTopics("ss3", t, "further")).toEqual(fm3.chapters.filter((c) => c.term === t).map((c) => c.title));
    }
    const seed1 = getClassQuestions({ level: "ss3", track: "further", seed: 1 }).filter((q) => q.section);
    const seed2 = getClassQuestions({ level: "ss3", track: "further", seed: 2 }).filter((q) => q.section);
    expect(seed1.length).toBeGreaterThan(200);
    expect(seed1.map((q) => q.prompt)).not.toEqual(seed2.map((q) => q.prompt));
  });

  it("keeps SYLLABUS_CHAPTER_INDEX in 1-to-1 sync with SYLLABI", () => {
    const keys = SYLLABI.map((s) => `${s.level}:${s.track}`).sort();
    expect(Object.keys(SYLLABUS_CHAPTER_INDEX).sort()).toEqual(keys);
    for (const s of SYLLABI) {
      const entry = SYLLABUS_CHAPTER_INDEX[`${s.level}:${s.track}`];
      const expected: Record<number, string> = {};
      for (const ch of s.chapters) {
        expected[ch.n] = ch.title;
      }
      expect(entry).toEqual(expected);
    }
  });

  it("keeps SYLLABUS_CHAPTER_TERMS in 1-to-1 sync with SYLLABI", () => {
    expect(Object.keys(SYLLABUS_CHAPTER_TERMS).sort()).toEqual(Object.keys(SYLLABUS_CHAPTER_INDEX).sort());
    for (const s of SYLLABI) {
      const expected: Record<number, number> = {};
      for (const ch of s.chapters) expected[ch.n] = ch.term;
      expect(SYLLABUS_CHAPTER_TERMS[`${s.level}:${s.track}`]).toEqual(expected);
    }
  });

  it("loads each class syllabus on its own, the same as SYLLABI", async () => {
    expect([...SYLLABUS_KEYS].sort()).toEqual(SYLLABI.map((s) => `${s.level}:${s.track}`).sort());
    for (const s of SYLLABI) {
      expect(await loadSyllabus(s.level, s.track)).toBe(s);
    }
    expect(await loadSyllabus("p1", "further")).toBeUndefined();
  });

  it("gives the same class questions from one loaded syllabus as getClassQuestions", () => {
    for (const s of SYLLABI) {
      for (const seed of [1, 3]) {
        const fromOne = classQuestionsFrom(s, { level: s.level, track: s.track, term: 2, seed });
        const fromAll = getClassQuestions({ level: s.level, track: s.track, term: 2, seed });
        expect(fromOne.map((q) => q.id)).toEqual(fromAll.map((q) => q.id));
        expect(fromOne.map((q) => q.options)).toEqual(fromAll.map((q) => q.options));
      }
      expect(classTopicsFrom(s, s.level, undefined, s.track)).toEqual(getClassTopics(s.level, undefined, s.track));
    }
  });
});

describe("curriculum outline coverage", () => {
  it("has an outline for every class syllabus and a syllabus for every outline", () => {
    const key = (x: { level: string; track: string }) => `${x.level}:${x.track}`;
    expect(CURRICULUM_OUTLINES.map(key).sort()).toEqual(SYLLABI.map(key).sort());
  });

  for (const o of CURRICULUM_OUTLINES) {
    it(`covers every outline chapter and section in code (${o.level} ${o.track})`, () => {
      const s = SYLLABI.find((x) => x.level === o.level && x.track === o.track)!;
      expect(s.chapters.map((c) => c.n), `${o.level} ${o.track}: chapters in code vs outline`).toEqual(
        o.chapters.map((c) => c.n),
      );
      const generated = [1, 2].flatMap((seed) => generateSyllabus(s, seed));
      const missing: string[] = [];
      for (const oc of o.chapters) {
        const ch = s.chapters.find((c) => c.n === oc.n)!;
        expect(oc.items.length, `${o.level} ch ${oc.n} outline has no items`).toBeGreaterThan(0);
        for (const [item, sections] of oc.items) {
          const where = `${o.level} (${o.track}) ch ${oc.n} ${oc.title}: "${item}"`;
          if (sections.length === 0) missing.push(`${where} is not covered by any section`);
          for (const title of sections) {
            if (!ch.sections.some((sec) => sec.title === title)) {
              missing.push(`${where} names section "${title}", which is not in the code`);
              continue;
            }
            const made = generated.filter((q) => q.topic === ch.title && q.section === title).length;
            if (made === 0) missing.push(`${where}: section "${title}" makes no questions`);
          }
        }
      }
      expect(missing, missing.join("\n")).toEqual([]);
    });
  }
});
