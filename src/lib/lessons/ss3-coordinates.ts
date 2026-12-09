// src/lib/lessons/ss3-coordinates.ts
// "See it first" lessons for New Concept Mathematics SS 3, Chapter 9
// (coordinate geometry of straight lines) and Chapter 10 (equation of a straight
// line). One step per textbook section, in book order.
import type { Lesson } from "./types";

export const SS3_COORDINATES_LESSON: Lesson = {
  id: "ss3-coordinate-geometry",
  title: "Coordinate geometry of straight lines",
  chapterLabel: "SSS 3 · Chapter 9",
  intro: "Move points on the grid and watch distance turn into Pythagoras and the mid-point turn into an average.",
  blurb:
    "Move points round the four quadrants, plot y = mx + c from a table, see distance as Pythagoras and the mid-point as an average.",
  level: "ss3",
  track: "core",
  chapter: 9,
  steps: [
    {
      section: "The Cartesian rectangular coordinates",
      short: "Quadrants",
      think: {
        q: "A point has a negative x and a positive y. Where is it?",
        options: ["Top left", "Top right", "Bottom left", "Bottom right"],
        answer: 0,
        after: "Move P round the grid below.",
      },
      visuals: ["coord-plane"],
      why: [
        "Two number lines cross at right angles at the origin O.",
        "(x, y) means go x across, then y up.",
        "The signs of x and y tell you the quadrant.",
      ],
      formulas: ["\\text{I}: (+,+)\\quad \\text{II}: (-,+)", "\\text{III}: (-,-)\\quad \\text{IV}: (+,-)"],
      watch: "x always comes first. (2, 5) and (5, 2) are different points.",
    },
    {
      section: "Plotting a linear graph",
      short: "Plot a line",
      think: {
        q: "For y = 2x + 1, what is y when x = 3?",
        options: ["7", "6", "5", "9"],
        answer: 0,
        after: "Change m and c below and watch the table.",
      },
      visuals: ["line-plot"],
      why: [
        "Make a table: choose x values, work out y for each.",
        "Each step of 1 in x adds the same amount to y, so the points line up.",
        "Join them with a ruler. The line cuts the y-axis at c.",
      ],
      formulas: ["y = mx + c", "\\text{x-axis: put } y = 0", "\\text{y-axis: put } x = 0"],
      watch: "Use at least three points. If they don't line up, one y value is wrong.",
    },
    {
      section: "Distance between two points",
      short: "Distance",
      think: {
        q: "A is 3 across and 4 up from B. How far apart are they in a straight line?",
        options: ["5", "7", "1", "12"],
        answer: 0,
        after: "Move B below and watch the triangle.",
      },
      visuals: ["distance-grid"],
      why: [
        "Go across, then up: that makes a right-angled triangle under AB.",
        "Its sides are the change in x and the change in y.",
        "AB is the hypotenuse, so use Pythagoras.",
      ],
      formulas: ["AB = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}"],
      watch: "Subtracting a negative adds: 3 − (−2) = 5. Square after subtracting.",
    },
    {
      section: "Mid-point of the line joining two points",
      short: "Mid-point",
      think: {
        q: "Half-way between 2 and 8 on a number line is:",
        options: ["5", "6", "4", "3"],
        answer: 0,
        after: "Move B below and watch M.",
      },
      visuals: ["midpoint-grid"],
      why: [
        "Half-way along AB is half-way across and half-way up.",
        "Half-way between two numbers is their average.",
        "So average the x's and average the y's.",
      ],
      formulas: ["M = \\left(\\dfrac{x_1 + x_2}{2},\\ \\dfrac{y_1 + y_2}{2}\\right)"],
      watch: "Add the coordinates, don't subtract. Subtracting is for distance and gradient.",
    },
    {
      section: "Practical applications of coordinate geometry",
      short: "Use it",
      think: {
        q: "M is the mid-point of AB. A is 2 steps left of M. Where is B?",
        options: ["2 steps right of M", "At M", "4 steps right of M", "2 steps left of A"],
        answer: 0,
        after: 'Pick "Find the other end" below.',
      },
      visuals: ["midpoint-grid", "distance-grid"],
      why: [
        "To find an end from the mid-point, take the same step again: B = 2M − A.",
        "Side lengths come from the distance formula.",
        "A rectangle's area is (change in x) × (change in y).",
      ],
      formulas: ["B = (2m_x - a_x,\\ 2m_y - a_y)"],
      watch: "Sketch the points first. A quick sketch catches sign mistakes.",
    },
  ],
};

export const SS3_STRAIGHT_LINE_LESSON: Lesson = {
  id: "ss3-straight-line",
  title: "Equation of a straight line",
  chapterLabel: "SSS 3 · Chapter 10",
  intro: "Tilt a line to feel its gradient, turn it through 90°, and build its equation from a point or two points.",
  blurb:
    "See gradient as rise over run, compare parallel and perpendicular gradients, and build y = mx + c from a gradient and intercept, a point, or two points.",
  level: "ss3",
  track: "core",
  chapter: 10,
  steps: [
    {
      section: "Gradient and intercept",
      short: "Gradient",
      think: {
        q: "A road rises 3 m for every 6 m along. Its gradient is:",
        options: ["½", "2", "3", "18"],
        answer: 0,
        after: "Tilt the line below.",
      },
      visuals: ["gradient-slope"],
      why: [
        "Gradient is how much the line rises for each 1 across: rise ÷ run.",
        "In y = mx + c, m is the gradient and c is where it cuts the y-axis.",
        "From two points: change in y ÷ change in x.",
      ],
      formulas: ["m = \\dfrac{y_2 - y_1}{x_2 - x_1}", "ax + by = k \\Rightarrow y = -\\tfrac{a}{b}x + \\tfrac{k}{b}"],
      watch: "Make y the subject before reading m and c from an equation like 3x + 2y = 6.",
    },
    {
      section: "Angle between two lines; parallel and perpendicular lines",
      short: "Parallel, perpendicular",
      think: {
        q: "A line has gradient 2. A line at right angles to it has gradient:",
        options: ["−½", "2", "−2", "½"],
        answer: 0,
        after: "Switch between parallel and perpendicular below.",
      },
      visuals: ["perp-lines"],
      why: [
        "Parallel lines climb at the same rate: equal gradients.",
        "Turning a line through 90° swaps rise and run and flips one sign.",
        "For any two lines, tan of the angle between them comes from their gradients.",
      ],
      formulas: [
        "\\text{parallel: } m_1 = m_2",
        "\\text{perpendicular: } m_1 m_2 = -1",
        "\\tan\\theta = \\left|\\dfrac{m_1 - m_2}{1 + m_1 m_2}\\right|",
      ],
      watch: "Perpendicular means flip AND change sign: 2 becomes −½, not ½.",
    },
    {
      section: "Determining the equation from gradient and intercept",
      short: "From m and c",
      think: {
        q: "A line has gradient 3 and cuts the y-axis at −2. Its equation is:",
        options: ["y = 3x − 2", "y = −2x + 3", "y = 3x + 2", "y = x − 2"],
        answer: 0,
        after: "Set m and c below.",
      },
      visuals: ["line-plot"],
      why: [
        "y = mx + c already holds both facts.",
        "Put the gradient in for m and the intercept in for c.",
        "Check with one point from the table.",
      ],
      formulas: ["y = mx + c"],
      watch: "c is where the line cuts the y-axis, not the x-axis.",
    },
    {
      section: "Point-gradient form of the equation of a line",
      short: "Point and m",
      think: {
        q: "A line goes through (1, 2) with gradient 3. Which other point is on it?",
        options: ["(2, 5)", "(2, 3)", "(3, 2)", "(0, 3)"],
        answer: 0,
        after: "Move A and change m below.",
      },
      visuals: ["point-gradient"],
      why: [
        "Take any point (x, y) on the line.",
        "Its gradient with the known point A is m: (y − y₁) ÷ (x − x₁) = m.",
        "Multiply across to get the equation.",
      ],
      formulas: ["y - y_1 = m(x - x_1)"],
      watch: "Watch double negatives: through (−2, 3) gives y − 3 = m(x + 2).",
    },
    {
      section: "Equation of a line through two points",
      short: "Two points",
      think: {
        q: "To find the line through two points, what do you work out first?",
        options: ["The gradient", "The mid-point", "The distance", "The angle"],
        answer: 0,
        after: 'Pick "Two points" below and move them.',
      },
      visuals: ["point-gradient"],
      why: [
        "Two points fix one line.",
        "Find the gradient from the two points.",
        "Then use either point with the point-gradient form.",
      ],
      formulas: ["m = \\dfrac{y_2 - y_1}{x_2 - x_1}", "y - y_1 = m(x - x_1)"],
      watch: "If x₁ = x₂ the line is vertical: its equation is x = x₁, and it has no gradient.",
    },
  ],
};
