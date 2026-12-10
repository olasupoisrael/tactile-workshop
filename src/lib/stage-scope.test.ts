import { describe, expect, it } from "vitest";
import { ownStage, scopeFor, STAGE_EXAMS } from "./stage-scope";

const learner = (classBand: "p1_3" | "p4_6" | "jss" | "sss", exactLevel?: "p5" | "jss3" | "ss2", schoolPicked = true) => ({
  classBand,
  exactLevel,
  schoolPicked,
});

describe("stage scope", () => {
  it("gives a learner their own stage only", () => {
    const s = scopeFor(ownStage("learner", learner("sss", "ss2")), "learner", false);
    expect(s.levels).toEqual(["ss1", "ss2", "ss3"]);
    expect(s.bands).toEqual(["sss"]);
    expect(s.exams).toEqual(["waec", "neco", "jamb"]);
    expect(s.canShowAll).toBe(false);
    // A learner can't switch to all classes.
    expect(scopeFor("sss", "learner", true).stage).toBe("sss");
  });

  it("puts JSS 3 with BECE only, and Primary with Common Entrance", () => {
    expect(scopeFor(ownStage("learner", learner("jss", "jss3")), "learner", false).exams).toEqual(["bece"]);
    const p = scopeFor(ownStage("learner", learner("p4_6", "p5")), "learner", false);
    expect(p.levels).toEqual(["p1", "p2", "p3", "p4", "p5", "p6"]);
    expect(p.exams).toEqual(STAGE_EXAMS.primary);
  });

  it("shows everything to teachers and to learners with no class yet", () => {
    expect(scopeFor(ownStage("teacher", learner("sss", "ss2")), "teacher", false).stage).toBeNull();
    const fresh = scopeFor(ownStage("learner", learner("p4_6", undefined, false)), "learner", false);
    expect(fresh.stage).toBeNull();
    expect(fresh.levels).toHaveLength(12);
    expect(fresh.exams).toBeNull();
  });

  it("lets a parent switch from the child's stage to all classes", () => {
    const own = ownStage("parent", learner("jss", "jss3"));
    expect(scopeFor(own, "parent", false).stage).toBe("jss");
    const all = scopeFor(own, "parent", true);
    expect(all.stage).toBeNull();
    expect(all.own).toBe("jss");
    expect(all.canShowAll).toBe(true);
  });
});
