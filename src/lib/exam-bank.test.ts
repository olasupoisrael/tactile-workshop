import { describe, expect, it } from "vitest";
import { buildExamPaper } from "@/components/session/ExamCbtRunner";
import { checkProblemAnswer } from "@/lib/curriculum/types";
import { getExamPaperFormats } from "./exam-formats";
import { PAST_QUESTION_BANK, bankQuestionToProblem, getBankProblemsForPaper } from "./past-questions";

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

  it("only full papers draw from the bank", () => {
    expect(getBankProblemsForPaper("quick", 1, 10)).toHaveLength(0);
    expect(getBankProblemsForPaper("jamb", 1, 5)).toHaveLength(5);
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

  it("matches the real WAEC Paper 1 and JAMB maths lengths", () => {
    const sss = getExamPaperFormats("sss");
    expect(sss.find((f) => f.id === "waec")).toMatchObject({ count: 50, durationSeconds: 90 * 60 });
    expect(sss.find((f) => f.id === "jamb")?.count).toBe(40);
  });
});
