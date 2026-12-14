import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { answersAgree, chaptersForClass, normaliseAnswer } from "./snap-solve";

describe("snap and solve: answers agree", () => {
  it("matches the same answer written in different ways", () => {
    expect(answersAgree("x = 5", "5")).toBe(true);
    expect(answersAgree("$\\frac{3}{4}$", "0.75")).toBe(true);
    expect(answersAgree("₦12,500", "12500 naira")).toBe(true);
    expect(answersAgree("60^\\circ", "60°")).toBe(true);
    expect(answersAgree("2 or 3", "3, 2")).toBe(true);
    expect(answersAgree("(C) 24", "(c)24")).toBe(true);
    expect(answersAgree("2.449", "2.45")).toBe(true);
  });

  it("flags answers that differ", () => {
    expect(answersAgree("5", "6")).toBe(false);
    expect(answersAgree("(B) 24", "(C) 24")).toBe(false);
    expect(answersAgree("", "")).toBe(false);
    expect(answersAgree("2.4", "2.5")).toBe(false);
  });

  it("keeps the server copy of the checker the same as this one", () => {
    const server = readFileSync(join(process.cwd(), "supabase/functions/snap-solve/index.ts"), "utf8");
    const client = readFileSync(join(process.cwd(), "src/lib/snap-solve.ts"), "utf8");
    const body = (src: string, name: string) => {
      const start = src.indexOf(`function ${name}(`);
      const end = src.indexOf("\n}\n", start);
      return src.slice(start, end);
    };
    for (const fn of ["normaliseAnswer", "numericValue", "answersAgree"]) {
      expect(body(server, fn).length).toBeGreaterThan(50);
      expect(body(server, fn)).toBe(body(client, fn));
    }
    expect(normaliseAnswer("Ans: x = 7.")).toBe("7");
  });
});

describe("snap and solve: chapter lists", () => {
  it("lists Core then Further Maths chapters for SSS", () => {
    const ss2 = chaptersForClass("ss2");
    expect(ss2[0]!.track).toBe("core");
    expect(ss2.some((c) => c.track === "further")).toBe(true);
    expect(ss2.every((c) => c.topicId.startsWith("cls-ss2-"))).toBe(true);
    expect(ss2.length).toBeLessThanOrEqual(80);
  });
  it("lists only Core chapters below SSS", () => {
    const jss1 = chaptersForClass("jss1");
    expect(jss1.length).toBeGreaterThan(5);
    expect(jss1.every((c) => c.track === "core")).toBe(true);
  });
});

describe("snap and solve: read-aloud text", () => {
  it("reads LaTeX as words, never 'dollar' or backslashes", async () => {
    const { latexToSpeech } = await import("./snap-solve");
    const { formatSpeechText } = await import("./speech-prefs");
    const say = (s: string) => formatSpeechText(latexToSpeech(s));
    const a = say("(a) $(x - 2)(x + 1) = 0 \\implies x = 2$ or $-1$");
    expect(a).not.toMatch(/[$\\{}]|dollar|implies/);
    expect(a).toContain("x minus 2");
    expect(a).toContain("equals");
    expect(say("$x = \\frac{1}{3}$")).toContain("1 over 3");
    expect(say("$3x^2 - 5x - 2 = 0$")).toContain("3 x squared minus 5 x minus 2 equals 0");
    expect(say("$\\sqrt{12} = 2\\sqrt{3}$")).toContain("square root of 12");
    expect(say("$45^\\circ$")).toContain("45 degrees");
  });
});
