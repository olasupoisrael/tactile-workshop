// src/lib/lessons/ss2-trig.ts
// "See it first" lesson for New Concept Mathematics SS 2, Chapter 12: sine and
// cosine rules. One step per textbook section, in book order. The ratios are
// read off a point going round a circle; both rules come from dropping a height.
import type { Lesson } from "./types";

export const SS2_SINE_COSINE_LESSON: Lesson = {
  id: "ss2-sine-cosine",
  title: "Trigonometry: sine and cosine rules",
  chapterLabel: "SSS 2 · Chapter 12",
  intro: "Send a point round a circle to see sin, cos and tan past 90°, then open and squeeze triangles to see where both rules come from.",
  blurb: "Drag a point round the unit circle to see sin, cos and tan from 0° to 360°, then watch the sine rule, cosine rule and ½ab sin C come from one dropped height.",
  level: "ss2",
  track: "core",
  chapter: 12,
  steps: [
    {
      section: "Trigonometric ratios from 0° to 360°",
      short: "0° to 360°",
      think: {
        q: "sin 30° = 0.5. What do you think sin 150° is?",
        options: ["0.5", "−0.5", "0.866", "1.5"],
        answer: 0,
        after: "Drag P to 150° and see how high it is.",
      },
      visuals: ["unit-circle"],
      why: [
        "Put P on a circle of radius 1. At angle θ, P is cos θ across and sin θ up. That works for every angle, not only acute ones.",
        "Each angle has an acute twin to the x-axis: 180° − θ, θ − 180° or 360° − θ. The size of the ratio comes from that acute angle.",
        "The sign comes from where P is: All positive in quadrant 1, then Sin, Tan, Cos going round.",
      ],
      formulas: [
        "\\sin(180^\\circ - \\theta) = \\sin\\theta",
        "\\cos(180^\\circ - \\theta) = -\\cos\\theta",
        "\\tan(180^\\circ + \\theta) = \\tan\\theta",
        "\\cos(360^\\circ - \\theta) = \\cos\\theta",
      ],
      key: "Quadrants go anticlockwise from the positive x-axis: All, Sin, Tan, Cos.",
      watch: "Take the acute angle to the x-axis (never the y-axis), then fix the sign with All, Sin, Tan, Cos.",
    },
    {
      section: "The sine rule",
      short: "Sine rule",
      think: {
        q: "In any triangle, the biggest angle is always opposite…",
        options: ["the longest side", "the shortest side", "the base", "any side"],
        answer: 0,
        after: "Change the angles below and watch the sides.",
      },
      visuals: ["sine-rule"],
      why: [
        "Drop a height h from C onto AB. One right-angled triangle gives h = b sin A; the other gives h = a sin B.",
        "So b sin A = a sin B, which rearranges to a ÷ sin A = b ÷ sin B. A height from another corner brings in c.",
        "Bigger angle, bigger sine, longer side opposite it.",
      ],
      formulas: ["\\dfrac{a}{\\sin A} = \\dfrac{b}{\\sin B} = \\dfrac{c}{\\sin C}", "\\dfrac{\\sin A}{a} = \\dfrac{\\sin B}{b}"],
      key: "Side a is opposite angle A, b opposite B, c opposite C. Flip it over (second line) when finding an angle.",
      watch: "Use it when you know a side AND the angle opposite it. When finding an angle, check whether it could be obtuse.",
    },
    {
      section: "The cosine rule",
      short: "Cosine rule",
      think: {
        q: "Sides 6 and 8 with 90° between them give a third side of 10. Open that angle to 120°. The third side is:",
        options: ["more than 10", "less than 10", "still 10", "exactly 14"],
        answer: 0,
        after: "Open the angle below.",
      },
      visuals: ["cosine-rule"],
      why: [
        "Drop a height from C to H on line AB. Then AH = b cos A and CH = b sin A.",
        "In triangle CHB, Pythagoras gives a² = (b sin A)² + (c − b cos A)².",
        "Expand and use sin²A + cos²A = 1: a² = b² + c² − 2bc cos A. At 90°, cos A = 0 and it is plain Pythagoras.",
      ],
      formulas: ["a^2 = b^2 + c^2 - 2bc\\cos A", "\\cos A = \\dfrac{b^2 + c^2 - a^2}{2bc}"],
      key: "A is the angle between sides b and c; a is the side opposite A.",
      watch: "For an obtuse angle cos A is negative, so −2bc cos A ADDS. Watch the sign on your calculator.",
    },
    {
      section: "Application of sine and cosine rules",
      short: "Using the rules",
      think: {
        q: "You know two sides and the angle between them. Which rule finds the third side?",
        options: ["Cosine rule", "Sine rule", "Pythagoras", "Neither"],
        answer: 0,
        after: "Now the area: open the angle below.",
      },
      visuals: ["area-sine"],
      why: [
        "Know a side and its opposite angle? Sine rule. Two sides and the angle between, or all three sides? Cosine rule.",
        "Area: take a as the base. The height is b sin C, so area = ½ × a × b sin C.",
        "For roads, ships and fields, sketch the triangle first and mark what you know.",
      ],
      formulas: [
        "\\text{Area} = \\tfrac{1}{2}ab\\sin C",
        "\\text{side + opposite angle} \\to \\text{sine rule}",
        "\\text{two sides + angle between} \\to \\text{cosine rule}",
      ],
      watch: "½ab sin C needs the angle BETWEEN sides a and b. Any other angle gives the wrong area.",
    },
  ],
};
