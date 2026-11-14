import { describe, expect, it } from "vitest";
import { parseLanguage } from "./language-prefs";

describe("cast.language.v0 preference parsing", () => {
  it("defaults to English when unset or unknown", () => {
    expect(parseLanguage(null)).toBe("en");
    expect(parseLanguage("unknown")).toBe("en");
    expect(parseLanguage("en")).toBe("en");
  });

  it("selects Nigerian Pidgin when stored as pcm", () => {
    expect(parseLanguage("pcm")).toBe("pcm");
  });
});
