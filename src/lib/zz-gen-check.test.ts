import { it } from "vitest";
import { generateSyllabus, SYLLABI } from "@/lib/class-practice/syllabus";
it("prints", () => {
  const ch = Number(process.env.CH ?? 0);
  for (const seed of [1, 2]) for (const q of generateSyllabus(SYLLABI[0], seed, 2)) {
    if (ch && !q.id.includes(`-c${ch}-`)) continue;
    console.log(`\n[${q.section}] ${q.prompt}\n  A: ${q.options.join(" | ")}\n  - ${q.steps.join("\n  - ")}${q.tip ? "\n  TIP " + q.tip : ""}`);
  }
});
