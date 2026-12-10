import { describe, expect, it } from "vitest";
import { generateSyllabus, SYLLABI } from "./class-practice/syllabus";
import { ANGLE_135_STAGES } from "./geometry/construction-figures";

// 135° = 90° + 45° must be taught and practised wherever angles are constructed.
describe("135° construction", () => {
  const where = [
    { level: "jss2", topic: "Geometrical constructions" },
    { level: "jss3", topic: "Geometrical constructions" },
    { level: "ss1", topic: "Basic geometrical constructions" },
    { level: "ss3", topic: "Constructions and geometric theorems" },
  ];

  it.each(where)("$level chapter sets ask how to construct 135° and find ∠AOZ", ({ level, topic }) => {
    const syl = SYLLABI.find((s) => s.level === level && s.track === "core")!;
    const prompts = new Set<string>();
    for (let seed = 1; seed <= 40; seed++) {
      for (const q of generateSyllabus(syl, seed)) if (q.topic.startsWith(topic)) prompts.add(q.prompt);
    }
    const all = [...prompts];
    expect(all.some((p) => /135° is being constructed/.test(p) || /angle AOZ of 135°/.test(p)), level).toBe(true);
    expect(all.some((p) => /OZ bisects ∠YOB\. Find ∠AOZ/.test(p)), level).toBe(true);
  });

  it("builds 135° as a perpendicular, then the bisector of the far right angle", () => {
    expect(ANGLE_135_STAGES).toHaveLength(7);
    const last = ANGLE_135_STAGES[6];
    expect(last.say).toContain("90° + 45° = 135°");
    expect(last.angles?.map((a) => a.label)).toEqual(["45°", "135°"]);
    // Z lies on the 135° line from O.
    const z = ANGLE_135_STAGES[5].pts!.Z;
    expect((Math.atan2(z[1], z[0]) * 180) / Math.PI).toBeCloseTo(135, 6);
  });
});
