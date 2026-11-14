import { describe, expect, it } from "vitest";
import { parseMotionPreference } from "./motion-prefs";

describe("cast.motion.v0 preference parsing", () => {
  it("defaults to on when unset or unknown so spring animations run visibly", () => {
    expect(parseMotionPreference(null)).toBe("on");
    expect(parseMotionPreference("invalid")).toBe("on");
    expect(parseMotionPreference("on")).toBe("on");
  });

  it("respects explicit reduced preference", () => {
    expect(parseMotionPreference("reduced")).toBe("reduced");
  });
});
