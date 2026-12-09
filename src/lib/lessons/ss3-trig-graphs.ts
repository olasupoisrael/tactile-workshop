// src/lib/lessons/ss3-trig-graphs.ts
// "See it first" lesson for New Concept Mathematics SS 3, Chapter 6
// (graphs of trigonometrical ratios). One step per textbook section, in book order.
import type { Lesson } from "./types";

export const SS3_TRIG_GRAPHS_LESSON: Lesson = {
  id: "ss3-trig-graphs",
  title: "Graphs of trigonometrical ratios",
  chapterLabel: "SSS 3 · Chapter 6",
  intro: "Turn a radius round a circle, unroll its height into a wave, then use the waves to solve equations.",
  blurb: "See sin, cos and tan come out of the unit circle, then read solutions off the graphs with a flat line.",
  level: "ss3",
  track: "core",
  chapter: 6,
  steps: [
    {
      section: "Trigonometrical ratios of any angle",
      short: "Any angle",
      think: {
        q: "cos 120° is:",
        options: ["Negative", "Positive", "Zero", "More than 1"],
        answer: 0,
        after: "Put the radius at 120° below and look at x.",
      },
      visuals: ["unit-circle"],
      why: [
        "The point at angle θ on a circle of radius 1 is (cos θ, sin θ).",
        "The acute angle to the x-axis gives the size of the ratio.",
        "The quadrant gives the sign: All, Sin, Tan, Cos.",
      ],
      formulas: ["\\sin(180^\\circ - \\theta) = \\sin\\theta", "\\cos(180^\\circ + \\theta) = -\\cos\\theta"],
      watch: "Sign first from the quadrant, then the number from the acute angle.",
    },
    {
      section: "The sine graph and the unit circle",
      short: "Sine wave",
      think: {
        q: "As the radius turns from 0° to 90°, its height:",
        options: ["Rises from 0 to 1", "Falls from 1 to 0", "Stays the same", "Rises from 0 to 90"],
        answer: 0,
        after: "Move along the sine graph below.",
      },
      visuals: ["unit-circle", "trig-graph"],
      why: [
        "The height of the turning point is sin θ.",
        "Plot that height against θ and you get a wave.",
        "It goes 0, 1, 0, −1, 0 at 0°, 90°, 180°, 270°, 360°.",
      ],
      formulas: ["-1 \\le \\sin\\theta \\le 1", "\\sin\\theta = 0 \\text{ at } 0^\\circ, 180^\\circ, 360^\\circ"],
      watch: "Draw one smooth curve. Joining points with a ruler is marked wrong.",
    },
    {
      section: "The cosine graph",
      short: "Cosine wave",
      think: {
        q: "At 0° the cosine graph starts at:",
        options: ["1", "0", "−1", "90"],
        answer: 0,
        after: "Switch the graph below to cos.",
      },
      visuals: ["trig-graph"],
      why: [
        "cos θ is the across distance of the turning point.",
        "It starts at 1, falls to −1 at 180°, then climbs back to 1.",
        "It is the sine wave moved 90° to the left.",
      ],
      formulas: [
        "\\cos\\theta = \\sin(\\theta + 90^\\circ)",
        "y = a\\cos x:\\ \\text{greatest } a,\\ \\text{least } -a",
      ],
      watch: "The greatest value of 3 cos x is 3 and it happens at x = 0°, not 90°.",
    },
    {
      section: "The tangent graph",
      short: "Tan graph",
      think: {
        q: "What happens to tan θ = sin θ ÷ cos θ near 90°?",
        options: ["It gets huge", "It becomes 0", "It equals 1", "It becomes −1"],
        answer: 0,
        after: "Slide x towards 90° below.",
      },
      visuals: ["tan-graph"],
      why: [
        "tan θ = sin θ ÷ cos θ.",
        "Near 90° and 270°, cos θ is almost 0, so the fraction shoots off.",
        "So the graph breaks into pieces with gaps at 90° and 270°.",
      ],
      formulas: [
        "\\tan\\theta = \\dfrac{\\sin\\theta}{\\cos\\theta}",
        "\\tan 90^\\circ,\\ \\tan 270^\\circ \\text{ undefined}",
      ],
      watch: "Do not join the pieces across 90° or 270°. Draw dashed upright lines there.",
    },
    {
      section: "Solving equations from trigonometrical graphs",
      short: "Solve on graph",
      think: {
        q: "How many times does the flat line y = 0.5 cut y = sin x from 0° to 360°?",
        options: ["Twice", "Once", "Three times", "Never"],
        answer: 0,
        after: "Slide the flat line below and read the crossings.",
      },
      visuals: ["graph-solve"],
      why: [
        "Draw the curve and the flat line y = k on the same axes.",
        "Each place they cross is a solution.",
        "Read the x value straight down from each crossing.",
      ],
      formulas: ["\\sin x = k \\Rightarrow \\text{read } x \\text{ where } y = k \\text{ cuts}"],
      key: "If k is above 1 or below −1, the line misses the wave: no solution.",
      watch: "Give every crossing in the range, not just the first one.",
    },
  ],
};
