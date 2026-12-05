import { describe, expect, it } from "vitest";
import { buildExamPaper } from "@/components/session/ExamCbtRunner";
import { checkProblemAnswer } from "@/lib/curriculum/types";
import { getExamPaperFormats } from "./exam-formats";
import { CLASS_LEVELS, CLASS_QUESTIONS, FMP_SCHEME, describeFmpScope, getClassQuestions, getClassTopics } from "./class-practice";
import { PAST_QUESTION_BANK, bankQuestionToProblem, classQuestionToProblem, getBankProblemsForPaper } from "./past-questions";
import { ladderRows } from "./past-questions/types";
import { WAEC_EXAMINER_CORE } from "./past-questions/waec-examiner-core";
import { WAEC_EXAMINER_FURTHER } from "./past-questions/waec-examiner-further";

describe("exam question bank", () => {
  it("has unique ids, four distinct options and a valid answer", () => {
    const ids = new Set<string>();
    for (const q of PAST_QUESTION_BANK) {
      expect(ids.has(q.id)).toBe(false);
      ids.add(q.id);
      expect(new Set(q.options).size).toBe(4);
      expect(q.steps.length).toBeGreaterThan(0);
      if (q.source === "official") {
        expect(q.year, q.id).toBeTypeOf("number");
        expect(q.paper, q.id).toBeTruthy();
      }
    }
  });

  it("converts to a choice problem the CBT can mark", () => {
    for (const q of PAST_QUESTION_BANK) {
      const p = bankQuestionToProblem(q);
      if (p.interaction.kind !== "choice") throw new Error("expected choice");
      expect(checkProblemAnswer(p, p.interaction.correctId)).toBe(true);
    }
  });

  it("quick mocks draw class practice only when the band is known", () => {
    expect(getBankProblemsForPaper("quick", 1, 10)).toHaveLength(0);
    const p13 = getBankProblemsForPaper("quick", 1, 5, { band: "p1_3" });
    expect(p13).toHaveLength(5);
    expect(p13.every((p) => p.band === "p1_3")).toBe(true);
    expect(getBankProblemsForPaper("jamb", 1, 5)).toHaveLength(5);
  });

  it("keeps Core and Further Maths papers apart", () => {
    const further = getBankProblemsForPaper("waec-further", 3, 5000);
    expect(further.length).toBe(WAEC_EXAMINER_FURTHER.length + getClassQuestions({ track: "further" }).length);
    expect(further.every((p) => p.track === "further")).toBe(true);
    const core = getBankProblemsForPaper("waec", 3, 5000);
    expect(core.some((p) => p.track === "further")).toBe(false);
    expect(getBankProblemsForPaper("quick", 3, 5, { band: "sss", focus: "further" }).every((p) => p.track === "further")).toBe(true);
  });
});

describe("WAEC examiner-informed questions", () => {
  it("are original practice items and most carry an examiner note", () => {
    const all = [...WAEC_EXAMINER_CORE, ...WAEC_EXAMINER_FURTHER];
    expect(all.every((q) => q.source === "practice" && q.exam === "waec")).toBe(true);
    expect(all.filter((q) => q.examinerNote).length).toBeGreaterThan(all.length * 0.6);
  });

  it("do not always put the answer in the same place", () => {
    const inBank = PAST_QUESTION_BANK.filter((q) => q.id.startsWith("waec-x") || q.id.startsWith("waec-fm"));
    const positions = new Set(inBank.map((q) => q.answerIndex));
    expect(positions.size).toBe(4);
    // The authored answer (option 0) survives the shuffle.
    for (const q of inBank) {
      const authored = [...WAEC_EXAMINER_CORE, ...WAEC_EXAMINER_FURTHER].find((a) => a.id === q.id)!;
      expect(q.options[q.answerIndex]).toBe(authored.options[authored.answerIndex]);
    }
  });
});

describe("class practice", () => {
  it("covers every class and every term", () => {
    for (const level of CLASS_LEVELS) {
      for (const term of [1, 2, 3] as const) {
        expect(getClassQuestions({ level, term }).length, `${level} term ${term}`).toBeGreaterThanOrEqual(5);
      }
    }
  });

  it("has Further Maths for every SSS class and term, kept apart from Core", () => {
    for (const level of ["ss1", "ss2", "ss3"] as const) {
      for (const term of [1, 2, 3] as const) {
        const fm = getClassQuestions({ level, term, track: "further" });
        expect(fm.length, `${level} FM term ${term}`).toBeGreaterThanOrEqual(5);
        expect(fm.every((q) => q.track === "further")).toBe(true);
      }
    }
    expect(getClassQuestions({ band: "sss" }).some((q) => q.track === "further")).toBe(false);
  });

  it("follows New Further Mathematics Project 1–3 chapter by chapter, in book order", () => {
    expect(FMP_SCHEME.map((b) => b.chapters.length)).toEqual([7, 7, 6, 6, 6, 5, 6, 5, 5]);
    for (const block of FMP_SCHEME) {
      const titles = block.chapters.map((c) => c.title);
      expect(getClassTopics(block.level, block.term, "further"), `${block.level} term ${block.term}`).toEqual(titles);
    }
    for (const book of [1, 2, 3]) {
      const nums = FMP_SCHEME.filter((b) => b.book === book).flatMap((b) => b.chapters.map((c) => c.n));
      expect(nums).toEqual(nums.map((_, i) => i + 1));
    }
    expect(describeFmpScope("ss2", 2)).toContain("Project 2, chapters 7–12");
    expect(describeFmpScope("jss1")).toBeUndefined();
  });

  it("has log-table practice with board working, including numbers less than one", () => {
    const less = getClassQuestions({ level: "ss2", term: 1, topic: "Logarithms of numbers less than one" });
    expect(less.length).toBeGreaterThanOrEqual(10);
    expect(less.filter((q) => q.board?.kind === "table").length).toBeGreaterThanOrEqual(4);
    expect(getClassQuestions({ level: "ss1", term: 1, topic: "Logarithms" }).filter((q) => q.board).length).toBeGreaterThanOrEqual(4);
    const ladder = CLASS_QUESTIONS.find((q) => q.board?.kind === "ladder");
    expect(ladder).toBeDefined();
  });

  it("builds division ladders that read up to the right digits", () => {
    const rows = ladderRows(45, 2);
    expect(rows.map((r) => r.value)).toEqual([45, 22, 11, 5, 2, 1, 0]);
    expect(rows.slice(1).map((r) => r.remainder).reverse().join("")).toBe("101101");
    expect(ladderRows(45, 8).slice(1).map((r) => r.remainder).reverse().join("")).toBe("55");
  });

  it("carries quick tricks through to the CBT worked steps", () => {
    const tipped = CLASS_QUESTIONS.filter((q) => q.tip);
    expect(tipped.length).toBeGreaterThanOrEqual(50);
    const p = classQuestionToProblem(tipped[0]);
    expect(p.workingSteps.en.at(-1)).toBe(`Quick trick: ${tipped[0].tip}`);
  });

  it("has unique ids, four distinct options and markable answers", () => {
    const ids = new Set<string>();
    for (const q of CLASS_QUESTIONS) {
      expect(ids.has(q.id), q.id).toBe(false);
      ids.add(q.id);
      expect(new Set(q.options).size, q.id).toBe(4);
      expect(q.steps.length).toBeGreaterThan(0);
      const p = classQuestionToProblem(q);
      if (p.interaction.kind !== "choice") throw new Error("expected choice");
      expect(checkProblemAnswer(p, p.interaction.correctId)).toBe(true);
    }
  });
});

describe("full-length papers", () => {
  it("builds exactly the stated number of questions", () => {
    for (const band of ["p4_6", "jss", "sss"] as const) {
      for (const f of getExamPaperFormats(band)) {
        const paper = buildExamPaper({
          band,
          paperId: f.id,
          count: f.count,
          seed: 42,
          weakTopics: [],
          secondaryFocus: f.focus ?? "all",
        });
        expect(paper, `${band} ${f.id}`).toHaveLength(f.count);
        expect(new Set(paper.map((p) => p.instanceId)).size).toBe(f.count);
      }
    }
  });

  it("matches the real WAEC Paper 1 and JAMB maths lengths and filters SSS formats by track", () => {
    const sss = getExamPaperFormats("sss");
    expect(sss.find((f) => f.id === "waec")).toMatchObject({ count: 50, durationSeconds: 90 * 60 });
    expect(sss.find((f) => f.id === "waec-further")).toMatchObject({ count: 40, durationSeconds: 90 * 60, focus: "further" });
    expect(sss.find((f) => f.id === "jamb")?.count).toBe(40);

    const coreOnly = getExamPaperFormats("sss", "core").map((f) => f.id);
    expect(coreOnly).toEqual(["quick", "waec", "jamb"]);

    const furtherOnly = getExamPaperFormats("sss", "further").map((f) => f.id);
    expect(furtherOnly).toEqual(["quick", "waec-further"]);
  });
});
