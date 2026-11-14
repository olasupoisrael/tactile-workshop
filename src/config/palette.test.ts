import { describe, expect, it } from "vitest";
import { PALETTE, browKey, lipKey, skinKey, SKINS, type PaletteKey } from "./palette";

// WCAG 2.x relative luminance and contrast ratio.
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: PaletteKey, b: PaletteKey): number {
  const [hi, lo] = [luminance(PALETTE[a]), luminance(PALETTE[b])].sort((x, y) => y - x);
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 10) / 10;
}

describe("palette matches CAST.md section 2", () => {
  it("has the exact hex values", () => {
    expect(PALETTE).toEqual({
      ink: "#1B1B1B",
      chalk: "#FFF6E0",
      danfo: "#F6B800",
      adire: "#26327A",
      ankara: "#E8590C",
      laterite: "#B5452A",
      leaf: "#007A45",
      hairRim: "#C4B49C",
      lipDark: "#8F2D2D",
      lipLight: "#E8A090",
      skin1: "#F1C27D",
      skin2: "#E0AC69",
      skin3: "#C68642",
      skin4: "#8D5524",
      skin5: "#6B4226",
      skin6: "#4A2C17",
    });
  });

  it.each([
    ["ink", "chalk", 16.0],
    ["ink", "danfo", 9.7],
    ["ink", "ankara", 4.8],
    ["chalk", "adire", 10.7],
    ["chalk", "laterite", 5.1],
    ["chalk", "leaf", 5.0],
    ["danfo", "adire", 6.5],
    ["chalk", "ankara", 3.3],
    ["ink", "laterite", 3.2],
    ["ink", "leaf", 3.2],
  ] as const)("text pair %s on %s = %s", (a, b, expected) => {
    expect(contrast(a, b)).toBe(expected);
  });
});

describe("character readability matches CAST.md section 3", () => {
  const perSkin = <T,>(fn: (s: (typeof SKINS)[number]) => T) => SKINS.map(fn);

  it("ink hair vs skin", () => {
    expect(perSkin((s) => contrast("ink", skinKey(s)))).toEqual([10.5, 8.4, 5.7, 2.8, 2.0, 1.4]);
  });

  it("hairRim edge on skins 4-6", () => {
    expect([4, 5, 6].map((s) => contrast("hairRim", skinKey(s as 4 | 5 | 6)))).toEqual([3.0, 4.3, 6.2]);
  });

  it("mouth colour per skin (lipDark 1-3, lipLight 4-6)", () => {
    expect(perSkin((s) => contrast(lipKey(s), skinKey(s)))).toEqual([4.9, 4.0, 2.7, 2.9, 4.1, 5.9]);
  });

  it("brow colour switches at skin 4", () => {
    expect(perSkin((s) => browKey(s))).toEqual(["ink", "ink", "ink", "hairRim", "hairRim", "hairRim"]);
  });

  it("eye whites on skins 4-6", () => {
    expect([4, 5, 6].map((s) => contrast("chalk", skinKey(s as 4 | 5 | 6)))).toEqual([5.6, 8.0, 11.7]);
  });

  it("chalk sticker rescues ink outline on adire", () => {
    expect(contrast("ink", "adire")).toBe(1.5);
    expect(contrast("chalk", "adire")).toBeGreaterThanOrEqual(5.0);
  });

  // Known near-misses against the 3.0 shape target. Documented, not hidden.
  // See CAST change C7 in the Cast v0 plan.
  it("flags mouths below 3.0 (skins 3 and 4)", () => {
    const below = SKINS.filter((s) => contrast(lipKey(s), skinKey(s)) < 3.0);
    expect(below).toEqual([3, 4]);
  });
});
