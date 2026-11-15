import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PEOPLE } from "@/components/avatar/people";
import { LanguageToggle } from "@/components/language/LanguageToggle";
import { BalanceScaleInput } from "@/components/manipulatives/BalanceScaleInput";
import { BinarySwitchInput } from "@/components/manipulatives/BinarySwitchInput";
import { FractionTrayInput } from "@/components/manipulatives/FractionTrayInput";
import { KeypadInput } from "@/components/manipulatives/KeypadInput";
import { NairaTrayInput } from "@/components/manipulatives/NairaTrayInput";
import { VisualDiagram } from "@/components/manipulatives/VisualDiagram";
import { FeedbackSheet } from "@/components/session/FeedbackSheet";
import { SessionProgressBar } from "@/components/session/SessionProgressBar";
import { PALETTE, type PaletteKey } from "@/config/palette";
import {
  CURRICULUM_WORLDS,
  generateVariantForProblem,
  generateWorldSession,
  type VisualDiagramSpec,
} from "./curriculum";
import { describeVisualDiagram } from "./diagram-a11y";
import type { ClassBand } from "./progress-storage";

type RGB = readonly [number, number, number];

function hexToRgb(hex: string): RGB {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

function srgbChannelToLinear(c255: number): number {
  const c = c255 / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function rgbToLinear([r, g, b]: RGB): RGB {
  return [srgbChannelToLinear(r), srgbChannelToLinear(g), srgbChannelToLinear(b)];
}

function linearLuminance([r, g, b]: RGB): number {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastFromRgb(a: RGB, b: RGB): number {
  const la = linearLuminance(rgbToLinear(a));
  const lb = linearLuminance(rgbToLinear(b));
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

function blendRgbaOnBg(fgHex: string, bgHex: string, alpha: number): RGB {
  const [fr, fg, fb] = hexToRgb(fgHex);
  const [br, bg, bb] = hexToRgb(bgHex);
  return [
    fr * alpha + br * (1 - alpha),
    fg * alpha + bg * (1 - alpha),
    fb * alpha + bb * (1 - alpha),
  ];
}

// Machado et al. (2009) physiologically accurate 3x3 severity=1.0 simulation
// matrices applied in linear RGB space.
const CVD_MATRICES = {
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
} as const;

function linearToSrgb255(lin: number): number {
  const c = Math.max(0, Math.min(1, lin));
  const gamma = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
  return gamma * 255;
}

function simulateCvd(hex: string, mode: keyof typeof CVD_MATRICES | "achromatopsia"): RGB {
  const lin = rgbToLinear(hexToRgb(hex));
  if (mode === "achromatopsia") {
    const y = linearLuminance(lin);
    const g = linearToSrgb255(y);
    return [g, g, g];
  }
  const m = CVD_MATRICES[mode];
  const r = m[0][0] * lin[0] + m[0][1] * lin[1] + m[0][2] * lin[2];
  const g = m[1][0] * lin[0] + m[1][1] * lin[1] + m[1][2] * lin[2];
  const b = m[2][0] * lin[0] + m[2][1] * lin[1] + m[2][2] * lin[2];
  return [linearToSrgb255(r), linearToSrgb255(g), linearToSrgb255(b)];
}

function walkTsFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkTsFiles(full));
    } else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
      out.push(full);
    }
  }
  return out;
}

const ALL_DIAGRAM_SAMPLES: readonly VisualDiagramSpec[] = [
  { kind: "route-strip", stops: ["Ojota", "Ikeja", "Yaba"], kmMarks: ["0 km", "5 km"], activeIndex: 1, speedLabel: "60 km/h" },
  { kind: "coord-grid", p1: [1, 2], p2: [4, 8] },
  { kind: "market-crate", items: [{ label: { en: "Garri", pcm: "Garri" }, value: "N450", accent: "danfo" }] },
  { kind: "bar-chart", bars: [{ label: "Mon", value: 12 }, { label: "Tue", value: 18 }], unit: "goals" },
  { kind: "shape-measure", shape: "rectangle", labels: ["8 cm", "5 cm"], angleArc: "90 deg" },
  { kind: "shape-measure", shape: "right-triangle", labels: ["3 cm", "4 cm", "5 cm"], angleArc: "90 deg" },
  { kind: "shape-measure", shape: "angle-line", labels: ["120 deg", "x"], angleArc: "180 deg" },
  { kind: "shape-measure", shape: "circle-chord", labels: ["r = 7 cm", "AB = 10 cm"], angleArc: "64 deg" },
  { kind: "shape-measure", shape: "bearing", labels: ["From A to B"], angleArc: "045 deg" },
  { kind: "shape-measure", shape: "cylinder", labels: ["r = 7 cm", "h = 10 cm"] },
  { kind: "shape-measure", shape: "sector", labels: ["r = 14 cm"], angleArc: "90 deg" },
  { kind: "place-blocks", hundreds: 2, tens: 4, ones: 6 },
  { kind: "venn-2", setALabel: "Maths", setBLabel: "Physics", onlyA: 12, both: 8, onlyB: 5, outside: 3 },
  { kind: "matrix-2x2", a: 3, b: 1, c: 2, d: 4 },
  { kind: "sequence-tiles", terms: [2, 6, 10, 14, "?"] },
  {
    kind: "vector-grid",
    vectors: [
      { label: "a", dx: 3, dy: 2, accent: "danfo" },
      { label: "b", dx: -1, dy: 4, accent: "ankara" },
    ],
  },
  { kind: "calculus-curve", fnLabel: "y = x^2", mode: "tangent", xStart: 0, xEnd: 4, highlightX: 2, note: "Slope at x=2" },
  { kind: "calculus-curve", fnLabel: "y = 2x", mode: "area", xStart: 1, xEnd: 4 },
  { kind: "calculus-curve", fnLabel: "y = x^2 - 4x + 5", mode: "turning-point", xStart: 0, xEnd: 4, highlightX: 2 },
  { kind: "force-diagram", bodyLabel: "Crate 5 kg", leftForce: "10 N", rightForce: "25 N", upLabel: "R", accelLabel: "a = 3 m/s^2" },
];

describe("WCAG contrast & color-blind safety", () => {
  it("keeps all active CAST UI text pairs at WCAG AA >= 4.5:1", () => {
    const aaPairs: readonly [PaletteKey, PaletteKey][] = [
      ["ink", "chalk"],
      ["ink", "danfo"],
      ["ink", "ankara"],
      ["chalk", "adire"],
      ["chalk", "laterite"],
      ["chalk", "leaf"],
      ["danfo", "adire"],
      ["laterite", "chalk"],
      ["leaf", "chalk"],
    ];

    for (const [fg, bg] of aaPairs) {
      expect(contrastFromRgb(hexToRgb(PALETTE[fg]), hexToRgb(PALETTE[bg]))).toBeGreaterThanOrEqual(4.5);
    }

    // Muted labels in dark/light ink on chalk stay AA compliant.
    expect(contrastFromRgb(blendRgbaOnBg(PALETTE.ink, PALETTE.chalk, 0.75), hexToRgb(PALETTE.chalk))).toBeGreaterThanOrEqual(4.5);
    expect(contrastFromRgb(blendRgbaOnBg(PALETTE.ink, PALETTE.chalk, 0.8), hexToRgb(PALETTE.chalk))).toBeGreaterThanOrEqual(4.5);
  });

  it("maintains readable contrast across Protanopia, Deuteranopia, Tritanopia, and Achromatopsia", () => {
    // Low-contrast small-text pairs are documented below 4.5:1 and banned from src/.
    expect(contrastFromRgb(hexToRgb(PALETTE.chalk), hexToRgb(PALETTE.ankara))).toBeLessThan(4.5);
    expect(contrastFromRgb(hexToRgb(PALETTE.ink), hexToRgb(PALETTE.laterite))).toBeLessThan(4.5);
    expect(contrastFromRgb(hexToRgb(PALETTE.ink), hexToRgb(PALETTE.leaf))).toBeLessThan(4.5);

    const modes = ["protanopia", "deuteranopia", "tritanopia", "achromatopsia"] as const;
    const activePairs: readonly [PaletteKey, PaletteKey, number][] = [
      ["ink", "chalk", 10.0],
      ["ink", "danfo", 6.5],
      ["ink", "ankara", 3.5],
      ["chalk", "adire", 7.0],
      ["chalk", "laterite", 3.5],
      ["chalk", "leaf", 3.5],
      ["danfo", "adire", 4.5],
    ];

    for (const mode of modes) {
      for (const [fg, bg, minRatio] of activePairs) {
        const simContrast = contrastFromRgb(
          simulateCvd(PALETTE[fg], mode),
          simulateCvd(PALETTE[bg], mode),
        );
        expect(simContrast, `${fg} on ${bg} under ${mode}`).toBeGreaterThanOrEqual(minRatio);
      }
    }

    // Prove leaf vs laterite collapse closely under red-green deficiency,
    // justifying mandatory non-color dual-coding (solid/dashed + glyphs).
    const leafLum = linearLuminance(rgbToLinear(hexToRgb(PALETTE.leaf)));
    const lateriteLum = linearLuminance(rgbToLinear(hexToRgb(PALETTE.laterite)));
    expect(Math.abs(leafLum - lateriteLum)).toBeLessThan(0.02);
  });

  it("prevents banned color pairs, useAnimate(), reducedMotion='always', or unlabeled inputs in src/", () => {
    const srcDir = path.resolve(__dirname, "..");
    const files = walkTsFiles(srcDir).filter((file) => !file.endsWith("accessibility.test.ts"));

    const violations: string[] = [];
    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      const rel = path.relative(srcDir, file);

      for (const chunk of content.split(/["'`?:]/)) {
        if (
          !chunk.includes("bg-ankara") &&
          !chunk.includes("bg-laterite") &&
          !chunk.includes("bg-leaf")
        ) {
          continue;
        }
        const tokens = new Set(chunk.trim().split(/\s+/));
        if (tokens.has("bg-ankara") && tokens.has("text-chalk")) {
          violations.push(`${rel} mixes bg-ankara + text-chalk`);
        }
        if (tokens.has("bg-laterite") && tokens.has("text-ink")) {
          violations.push(`${rel} mixes bg-laterite + text-ink`);
        }
        if (tokens.has("bg-leaf") && tokens.has("text-ink")) {
          violations.push(`${rel} mixes bg-leaf + text-ink`);
        }
      }
      if (/\buseAnimate\s*\(/.test(content)) {
        violations.push(`${rel} calls useAnimate()`);
      }
      if (/reducedMotion\s*=\s*["']always["']/.test(content)) {
        violations.push(`${rel} passes reducedMotion='always'`);
      }

      for (const m of content.matchAll(/<(input|select|textarea)\b([\s\S]*?)>/g)) {
        const attrs = m[2] ?? "";
        if (!/\bid=/.test(attrs)) violations.push(`${rel} form field missing id=`);
        if (!/\bname=/.test(attrs)) violations.push(`${rel} form field missing name=`);
      }
    }
    expect(violations).toEqual([]);
  });
});

describe("diagram screen-reader descriptions", () => {
  it("describes all 12 diagram variants and sub-shapes in EN and PCM", () => {
    for (const diagram of ALL_DIAGRAM_SAMPLES) {
      const en = describeVisualDiagram(diagram, "en");
      const pcm = describeVisualDiagram(diagram, "pcm");
      expect(en.length).toBeGreaterThan(15);
      expect(pcm.length).toBeGreaterThan(15);
      expect(en.endsWith(".")).toBe(true);
    }
  });

  it("covers every generated curriculum problem across all 6 worlds & 4 class bands", () => {
    const bands: readonly ClassBand[] = ["p1_3", "p4_6", "jss", "sss"];

    for (const world of CURRICULUM_WORLDS) {
      for (const band of bands) {
        const topics = world.bandTopics[band];
        topics.forEach((topic, idx) => {
          const problem = generateVariantForProblem(world.id, band, topic.id, 1000 + idx);
          if (problem.diagram) {
            const descEn = describeVisualDiagram(problem.diagram, "en");
            const descPcm = describeVisualDiagram(problem.diagram, "pcm");
            expect(descEn.trim().length).toBeGreaterThan(10);
            expect(descPcm.trim().length).toBeGreaterThan(10);
          }
        });

        const session = generateWorldSession(world.id, band, {
          seed: 4242,
          count: 6,
          secondaryFocus: band === "sss" ? "all" : undefined,
        });
        expect(session.length).toBeGreaterThan(0);
        for (const p of session) {
          if (p.diagram) {
            expect(describeVisualDiagram(p.diagram, "en").trim().length).toBeGreaterThan(10);
          }
        }
      }
    }
  });
});

describe("component accessibility semantics & SSR markup", () => {
  it("renders all 12 VisualDiagram variants with SVG title+aria-label or figcaption.sr-only", () => {
    for (const diagram of ALL_DIAGRAM_SAMPLES) {
      const html = renderToStaticMarkup(h(VisualDiagram, { diagram, lang: "en" }));
      expect(html).not.toMatch(/bg-ankara[^"]*text-chalk|text-chalk[^"]*bg-ankara/);
      const isSvgRoot =
        diagram.kind === "coord-grid" ||
        diagram.kind === "shape-measure" ||
        diagram.kind === "venn-2" ||
        diagram.kind === "vector-grid" ||
        diagram.kind === "calculus-curve" ||
        diagram.kind === "force-diagram";

      if (isSvgRoot) {
        expect(html).toContain("<svg");
        expect(html).toContain("aria-label=");
        expect(html).toContain("<title>");
      } else {
        expect(html).toContain("<figcaption class=\"sr-only\">");
      }
    }
  });

  it("renders form fields with matching labels, ids, and names", () => {
    const langHtml = renderToStaticMarkup(h(LanguageToggle, { compact: true }));
    expect(langHtml).toContain("<label");
    expect(langHtml).toContain("name=\"cast-language\"");
    expect(langHtml).toMatch(/<select[^>]+id="/);

    const keypadHtml = renderToStaticMarkup(
      h(KeypadInput, {
        unit: "km/h",
        allowNegative: true,
        allowDecimal: true,
        lang: "en",
        onSubmit: () => {},
      }),
    );
    expect(keypadHtml).toContain("<label");
    expect(keypadHtml).toContain("name=\"math-answer\"");
    expect(keypadHtml).toMatch(/autoComplete="off"/i);
    expect(keypadHtml).toMatch(/<input[^>]+id="/);
    expect(keypadHtml).toContain("aria-label=\"Toggle negative sign\"");
  });

  it("exposes live status, switch, spinbutton, progressbar, and dual-coded feedback semantics", () => {
    const switchHtml = renderToStaticMarkup(
      h(BinarySwitchInput, { bits: [8, 4, 2, 1], lang: "en", onSubmit: () => {} }),
    );
    expect(switchHtml).toContain("role=\"group\"");
    expect(switchHtml).toContain("role=\"switch\"");
    expect(switchHtml).toContain("aria-checked=\"false\"");
    expect(switchHtml).toContain("aria-live=\"polite\"");

    const scaleHtml = renderToStaticMarkup(
      h(BalanceScaleInput, {
        coeffLeft: 2,
        fixedLeft: 3,
        variableLabel: "x",
        fixedRight: 11,
        startGuess: 1,
        minGuess: 0,
        maxGuess: 10,
        step: 1,
        lang: "en",
        onSubmit: () => {},
      }),
    );
    expect(scaleHtml).toContain("role=\"spinbutton\"");
    expect(scaleHtml).toContain("aria-valuenow=\"1\"");
    expect(scaleHtml).toContain("aria-valuemin=\"0\"");
    expect(scaleHtml).toContain("aria-valuemax=\"10\"");
    expect(scaleHtml).toContain("aria-live=\"polite\"");

    const fractionHtml = renderToStaticMarkup(
      h(FractionTrayInput, {
        totalCells: 6,
        columns: 3,
        itemLabel: { en: "slice", pcm: "piece" },
        lang: "en",
        onSubmit: () => {},
      }),
    );
    expect(fractionHtml).toContain("role=\"group\"");
    expect(fractionHtml).toContain("aria-pressed=\"false\"");
    expect(fractionHtml).toContain("aria-live=\"polite\"");

    const nairaHtml = renderToStaticMarkup(
      h(NairaTrayInput, { denominations: [50, 100, 200, 500], lang: "en", onSubmit: () => {} }),
    );
    expect(nairaHtml).toContain("role=\"group\"");
    expect(nairaHtml).toContain("bg-ankara text-ink");
    expect(nairaHtml).not.toContain("bg-ankara text-chalk");
    expect(nairaHtml).toContain("aria-live=\"polite\"");

    const progressHtml = renderToStaticMarkup(
      h(SessionProgressBar, {
        tone: "light",
        contextLabel: "Motor Park",
        segments: [
          { key: "s1", done: true, current: false, isReview: false },
          { key: "s2", done: false, current: true, isReview: true },
        ],
        stepIdx: 1,
        sessionDone: false,
        isFixItRound: true,
        comboStreak: 2,
        still: true,
      }),
    );
    expect(progressHtml).toContain("role=\"progressbar\"");
    expect(progressHtml).toContain("aria-valuemin=\"0\"");
    expect(progressHtml).toContain("aria-valuenow=\"1\"");
    expect(progressHtml).toContain("aria-valuetext=\"Question 2 of 2, Fix-it review round\"");
    expect(progressHtml).toContain("border-dashed");

    const rightSheet = renderToStaticMarkup(
      h(FeedbackSheet, {
        open: true,
        status: "correct",
        feedbackKey: "k1",
        hostId: "conductor-seyi",
        hostName: "Conductor Seyi",
        pupilPerson: PEOPLE["conductor-seyi"],
        uiLang: "en",
        contentLang: "en",
        seed: 1,
        comboStreak: 2,
        displayAnswer: "12",
        workingSteps: ["Step 1: Divide"],
        showWorking: false,
        isLastStep: false,
        still: true,
        onToggleWorking: () => {},
        onShowWorking: () => {},
        onTryAgain: () => {},
        onContinue: () => {},
      }),
    );
    expect(rightSheet).toContain("role=\"status\"");
    expect(rightSheet).toContain("border-solid");

    const wrongSheet = renderToStaticMarkup(
      h(FeedbackSheet, {
        open: true,
        status: "missed-once",
        feedbackKey: "k2",
        hostId: "conductor-seyi",
        hostName: "Conductor Seyi",
        pupilPerson: PEOPLE["conductor-seyi"],
        uiLang: "en",
        contentLang: "en",
        seed: 1,
        comboStreak: 0,
        displayAnswer: "12",
        workingSteps: ["Step 1: Divide"],
        showWorking: false,
        isLastStep: false,
        still: true,
        onToggleWorking: () => {},
        onShowWorking: () => {},
        onTryAgain: () => {},
        onContinue: () => {},
      }),
    );
    expect(wrongSheet).toContain("border-dashed");
    expect(wrongSheet).toContain("Not yet");
  });
});
