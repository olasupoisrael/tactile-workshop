import { describe, expect, it } from "vitest";
import manifest from "./manifest";

describe("web app manifest", () => {
  it("uses the short app name as the installed label", () => {
    const m = manifest();
    expect(m.name).toBe("SabiMaths");
    expect(m.short_name).toBe("SabiMaths");
  });
});
