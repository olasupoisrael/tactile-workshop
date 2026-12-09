// src/lib/lessons/ss1-trig.ts
// "See it first" lessons for New Concept Mathematics SS 1, Chapter 15
// (trigonometrical ratios) and Chapter 16 (general angles and graphs). One step
// per textbook section, in book order. Ratios are watched staying fixed while a
// triangle grows, then the unit circle carries them past 90°.
import type { Lesson } from "./types";

export const SS1_TRIG_RATIOS_LESSON: Lesson = {
  id: "ss1-trig-ratios",
  title: "Trigonometrical ratios",
  chapterLabel: "SSS 1 · Chapter 15",
  intro:
    "Grow a right-angled triangle and watch three numbers that never change. Those numbers are sine, cosine and tangent.",
  blurb:
    "Drag right-angled triangles to see sine, cosine and tangent, find sides and angles, the special angles 30°, 45° and 60°, and angles of elevation and depression.",
  level: "ss1",
  track: "core",
  chapter: 15,
  steps: [
    {
      section: "Sine, cosine and tangent of an acute angle",
      short: "sin, cos, tan",
      think: {
        q: "Two ramps rise at the same angle. One is twice as long as the other. How do height ÷ length compare?",
        options: ["They are the same", "The long ramp's is double", "The long ramp's is half", "You can't tell"],
        answer: 0,
        after: "Make the triangle below bigger and smaller.",
      },
      visuals: ["trig-ratios"],
      why: [
        "Triangles with the same angles are the same shape, just scaled up or down.",
        "Scaling multiplies every side by the same number, so the ratio of two sides stays fixed.",
        "So each angle has its own fixed ratios. We name them sine, cosine and tangent.",
      ],
      formulas: [
        "\\sin\\theta = \\dfrac{\\text{opp}}{\\text{hyp}}",
        "\\cos\\theta = \\dfrac{\\text{adj}}{\\text{hyp}}",
        "\\tan\\theta = \\dfrac{\\text{opp}}{\\text{adj}}",
      ],
      key: "SOH CAH TOA. opp = side facing θ, adj = side next to θ (not the hypotenuse), hyp = longest side.",
      watch: "Name the sides from the angle you are using. Opposite for one angle is adjacent for the other.",
    },
    {
      section: "Finding sides using trigonometrical ratios",
      short: "Find a side",
      think: {
        q: "A 10 m ladder leans on a wall. As the ladder gets steeper, the top of the ladder goes:",
        options: ["Higher up the wall", "Lower down the wall", "Stays at the same height", "Off the wall"],
        answer: 0,
        after: "Tilt the ladder below.",
      },
      visuals: ["ladder"],
      why: [
        "Mark the side you know and the side you want, then pick the ratio that uses both.",
        "Put in the numbers: sin 40° = h ÷ 10.",
        "Multiply across: h = 10 × sin 40°. If the unknown is on the bottom, divide instead.",
      ],
      formulas: [
        "\\text{opp} = \\text{hyp} \\times \\sin\\theta",
        "\\text{adj} = \\text{hyp} \\times \\cos\\theta",
        "\\text{opp} = \\text{adj} \\times \\tan\\theta",
      ],
      watch: "When the unknown is the hypotenuse, divide: hyp = opp ÷ sin θ. Don't multiply.",
    },
    {
      section: "Finding angles using trigonometrical ratios",
      short: "Find an angle",
      think: {
        q: "A right-angled triangle has its two short sides equal. The angle at the base is:",
        options: ["45°", "30°", "60°", "90°"],
        answer: 0,
        after: "Change the two sides below and watch the angle.",
      },
      visuals: ["find-angle"],
      why: [
        "Find the ratio first, from the two sides you know.",
        "Then ask: which angle has this ratio? That is the inverse, written tan⁻¹, sin⁻¹ or cos⁻¹.",
        "On a calculator press SHIFT then tan. With tables, look the ratio up in the body of the table.",
      ],
      formulas: [
        "\\theta = \\tan^{-1}\\!\\left(\\dfrac{\\text{opp}}{\\text{adj}}\\right)",
        "\\theta = \\sin^{-1}\\!\\left(\\dfrac{\\text{opp}}{\\text{hyp}}\\right)",
      ],
      watch: "sin⁻¹ x means the angle whose sine is x. It is not 1 ÷ sin x.",
    },
    {
      section: "Trigonometrical ratios of complementary angles",
      short: "Complementary",
      think: {
        q: "In a right-angled triangle one angle is 30°. The third angle is:",
        options: ["60°", "30°", "90°", "150°"],
        answer: 0,
        after: "Move the angle below and compare sin of one with cos of the other.",
      },
      visuals: ["complementary"],
      why: [
        "The two acute angles of a right-angled triangle add to 90°. They are complementary.",
        "The side opposite one of them is adjacent to the other.",
        "So the sine of one angle is the cosine of the other.",
      ],
      formulas: ["\\sin\\theta = \\cos(90^\\circ - \\theta)", "\\cos\\theta = \\sin(90^\\circ - \\theta)"],
      watch: "sin 30° = cos 60°, not cos 30°. Pair the angles that add to 90°.",
    },
    {
      section: "Trigonometrical ratios of special angles (30°, 45°, 60°)",
      short: "30°, 45°, 60°",
      think: {
        q: "Cut a square along its diagonal. Each corner angle at the cut is:",
        options: ["45°", "30°", "60°", "90°"],
        answer: 0,
        after: "Pick each triangle below and read its sides.",
      },
      visuals: ["special-triangles"],
      why: [
        "Half a square of side 1 has sides 1, 1 and √2, with angles 45°.",
        "Half an equilateral triangle of side 2 has sides 1, √3 and 2, with angles 30° and 60°.",
        "Read any ratio off these two triangles. No table or calculator needed.",
      ],
      formulas: [
        "\\sin 30^\\circ = \\tfrac12,\\ \\cos 30^\\circ = \\tfrac{\\sqrt3}{2}",
        "\\sin 45^\\circ = \\cos 45^\\circ = \\tfrac{1}{\\sqrt2}",
        "\\tan 30^\\circ = \\tfrac{1}{\\sqrt3},\\ \\tan 60^\\circ = \\sqrt3",
      ],
      watch: 'Leave answers in surd form (like √3 ⁄ 2) when the question says "without tables".',
    },
    {
      section: "Finding other ratios from one given ratio",
      short: "One ratio gives all",
      think: {
        q: "sin θ = 3 ⁄ 5. The opposite side is 3 and the hypotenuse is 5. The third side is:",
        options: ["4", "2", "8", "√34"],
        answer: 0,
        after: "Pick a ratio below and see its triangle.",
      },
      visuals: ["ratio-to-triangle"],
      why: [
        "A ratio like 3 ⁄ 5 tells you two sides of a right-angled triangle.",
        "Find the third side with Pythagoras.",
        "Now read off any other ratio from the three sides.",
      ],
      formulas: ["\\text{adj}^2 = \\text{hyp}^2 - \\text{opp}^2", "\\tan\\theta = \\dfrac{\\sin\\theta}{\\cos\\theta}"],
      watch: "Draw the triangle first. Guessing the third side without Pythagoras gives wrong ratios.",
    },
    {
      section: "Angles of elevation and depression",
      short: "Elevation",
      think: {
        q: "You walk closer to a tall tree. The angle you look up to the top gets:",
        options: ["Bigger", "Smaller", "Stays the same", "Zero"],
        answer: 0,
        after: "Change the angle below, then switch to looking down.",
      },
      visuals: ["elevation"],
      why: [
        "Elevation: measured UP from the flat line of your eyes. Depression: measured DOWN from it.",
        "The height, the flat distance and your line of sight make a right-angled triangle.",
        "The angle of depression from the top equals the angle of elevation from the bottom (alternate angles).",
      ],
      formulas: ["\\text{height} = \\text{distance} \\times \\tan\\theta"],
      watch: "Measure depression from the horizontal, not from the vertical wall or pole.",
    },
  ],
};

export const SS1_TRIG_GRAPHS_LESSON: Lesson = {
  id: "ss1-trig-graphs",
  title: "Trigonometry: general angles and graphs",
  chapterLabel: "SSS 1 · Chapter 16",
  intro:
    "Spin a radius round a circle. Its height is sine and its sideways distance is cosine, for any angle up to 360°.",
  blurb:
    "Spin a point round the unit circle to see sine and cosine in all four quadrants, solve for angles up to 360°, and draw and read sine and cosine graphs.",
  level: "ss1",
  track: "core",
  chapter: 16,
  steps: [
    {
      section: "Angles between 0° and 360°: the four quadrants",
      short: "Four quadrants",
      think: {
        q: "A point goes round a circle of radius 1 from the right-hand side. At 90° it is:",
        options: ["At the top", "At the bottom", "On the left", "Back at the start"],
        answer: 0,
        after: "Turn the radius below all the way round.",
      },
      visuals: ["unit-circle"],
      why: [
        "On a circle of radius 1, the point at angle θ sits at (cos θ, sin θ).",
        "Left of the centre, x is negative, so cos θ is negative. Below the centre, sin θ is negative.",
        "So each quarter has its own signs: All, Sin, Tan, Cos going round.",
      ],
      formulas: ["x = \\cos\\theta,\\quad y = \\sin\\theta", "\\tan\\theta = \\dfrac{y}{x}"],
      key: "Quadrant 1: all +. Quadrant 2: sin +. Quadrant 3: tan +. Quadrant 4: cos +.",
      watch: "Angles are measured anticlockwise from the positive x-axis, not from the y-axis.",
    },
    {
      section: "Trigonometrical ratios of obtuse and reflex angles",
      short: "Big angles",
      think: {
        q: "sin 30° = 0.5. Which other angle below 360° also has sine 0.5?",
        options: ["150°", "210°", "330°", "60°"],
        answer: 0,
        after: "Put the radius at 30°, then at 150°, and compare the heights.",
      },
      visuals: ["unit-circle"],
      why: [
        "Every big angle has a partner acute angle, measured to the nearest part of the x-axis.",
        "The size of the ratio comes from that acute angle.",
        "The sign comes from the quadrant: 180° − θ, 180° + θ, 360° − θ.",
      ],
      formulas: [
        "\\sin(180^\\circ - \\theta) = \\sin\\theta",
        "\\cos(180^\\circ - \\theta) = -\\cos\\theta",
        "\\sin(360^\\circ - \\theta) = -\\sin\\theta",
      ],
      watch: "Get the sign from the quadrant first, then the number from the acute angle.",
    },
    {
      section: "Finding angles from 0° to 360° for a given ratio",
      short: "Solve for θ",
      think: {
        q: "How many angles from 0° to 360° have sine equal to 0.5?",
        options: ["Two", "One", "Four", "None"],
        answer: 0,
        after: "Slide the line below and watch where it cuts the circle.",
      },
      visuals: ["ratio-solutions"],
      why: [
        "sin θ = k is a flat line at height k. It cuts the circle in two places.",
        "cos θ = k is an upright line. It also cuts in two places.",
        "Find the acute angle first, then use the signs to place both answers.",
      ],
      formulas: [
        "\\sin\\theta = k:\\ \\theta = \\alpha \\text{ or } 180^\\circ - \\alpha",
        "\\cos\\theta = k:\\ \\theta = \\alpha \\text{ or } 360^\\circ - \\alpha",
      ],
      key: "α = the acute angle from tables or SHIFT sin. If k is negative, use the two quadrants where the ratio is negative.",
      watch: "The calculator gives only one answer. There is nearly always a second one.",
    },
    {
      section: "Graphs of sine and cosine",
      short: "The waves",
      think: {
        q: "Unroll the height of a point going round a circle along a line. The picture is:",
        options: ["A wave", "A straight line", "A circle", "A parabola"],
        answer: 0,
        after: "Move along the graph below and try sin and cos.",
      },
      visuals: ["trig-graph"],
      why: [
        "Plot the height of the turning point (sin θ) against θ: you get a wave.",
        "sin starts at 0 and climbs to 1 at 90°. cos starts at 1 and falls.",
        "Both repeat every 360° and never go above 1 or below −1.",
      ],
      formulas: ["-1 \\le \\sin x \\le 1", "y = a\\sin x + c \\text{ peaks at } a + c"],
      watch: "Draw a smooth curve through the points, not straight lines joining them.",
    },
    {
      section: "Tables of values and reading the graphs",
      short: "Read the graph",
      think: {
        q: "On the graph of y = sin x, where does the curve cross the line y = 0?",
        options: ["0°, 180° and 360°", "90° and 270°", "Only at 0°", "Nowhere"],
        answer: 0,
        after: "Switch to the table below, then read values off the graph.",
      },
      visuals: ["trig-graph"],
      why: [
        "Make a table: x every 30°, work out y, then plot the points.",
        "To solve an equation, draw the flat line y = k across the graph.",
        "Each place it cuts the curve gives an answer. Read straight down to the x-axis.",
      ],
      formulas: [
        "y = 2\\sin x + 1 \\text{ at } x = 30^\\circ \\text{ is } 2",
        "\\text{solve } f(x) = k:\\ \\text{read where } y = k \\text{ meets the curve}",
      ],
      watch: "Choose a sensible scale (for example 2 cm to 30°) and label both axes.",
    },
  ],
};
