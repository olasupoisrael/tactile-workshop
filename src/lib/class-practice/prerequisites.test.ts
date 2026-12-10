import { describe, expect, it } from "vitest";
import { SYLLABUS_CHAPTER_INDEX } from "./chapter-index";
import { CHAPTER_PREREQUISITES, chapterRef, prerequisitesOf } from "./prerequisites";
import { CLASS_LEVELS, type ClassLevel } from "./types";

const rank = (l: ClassLevel) => CLASS_LEVELS.indexOf(l);
const stage = (l: string) => (l.startsWith("jss") ? 1 : l.startsWith("ss") ? 2 : 0);

describe("Revise the basics map", () => {
  const entries = Object.entries(CHAPTER_PREREQUISITES);

  it("only names chapters that exist", () => {
    for (const [k, list] of entries) {
      expect(chapterRef(k), k).toBeDefined();
      for (const p of list) expect(chapterRef(p), `${k} → ${p}`).toBeDefined();
    }
  });

  it("points to the same or an earlier class, at most one stage down, never to itself", () => {
    for (const [k, list] of entries) {
      const [level, track, n] = k.split(":");
      for (const p of list) {
        expect(p, k).not.toBe(k);
        const [pl, pt, pn] = p.split(":");
        expect(rank(pl as ClassLevel), `${k} → ${p}`).toBeLessThanOrEqual(rank(level as ClassLevel));
        expect(stage(level) - stage(pl), `${k} → ${p}`).toBeLessThanOrEqual(1);
        if (pl === level && pt === track) expect(Number(pn), `${k} → ${p}`).toBeLessThan(Number(n));
        if (track === "core") expect(pt, `${k} → ${p}`).toBe("core");
      }
    }
  });

  it("covers most JSS and SSS chapters", () => {
    for (const key of Object.keys(SYLLABUS_CHAPTER_INDEX).filter((k) => !k.startsWith("p"))) {
      const total = Object.keys(SYLLABUS_CHAPTER_INDEX[key]).length;
      const mapped = entries.filter(([k]) => k.startsWith(`${key}:`)).length;
      expect(mapped / total, key).toBeGreaterThanOrEqual(0.75);
    }
  });

  it("builds links into the Question Bank", () => {
    const [first] = prerequisitesOf("ss2", "core", 4);
    expect(first.label).toBe("JSS 3 · Factorisation of quadratic expressions");
    expect(first.href).toContain("level=jss3");
    expect(first.href).toContain("topic=Factorisation");
  });
});
