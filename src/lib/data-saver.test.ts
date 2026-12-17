import { describe, expect, it } from "vitest";
import { isDataSaverActive, isSlowConnectionType } from "./data-saver";

describe("light downloads on slow networks", () => {
  it("treats 2G and 3G as slow", () => {
    expect(isSlowConnectionType("slow-2g")).toBe(true);
    expect(isSlowConnectionType("2g")).toBe(true);
    expect(isSlowConnectionType("3g")).toBe(true);
  });

  it("keeps normal behaviour on 4G or when the browser does not say", () => {
    expect(isSlowConnectionType("4g")).toBe(false);
    expect(isSlowConnectionType(undefined)).toBe(false);
  });

  it("still follows the learner's Data Saver choice", () => {
    expect(isDataSaverActive("on", false)).toBe(true);
    expect(isDataSaverActive("off", true)).toBe(false);
    expect(isDataSaverActive("auto", true)).toBe(true);
  });
});
