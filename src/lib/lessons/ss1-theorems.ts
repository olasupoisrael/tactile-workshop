// src/lib/lessons/ss1-theorems.ts
// "See it first" lessons for New Concept Mathematics SS 1, Chapter 13 (basic
// theorems: triangles and polygons) and Chapter 14 (parallelograms and equal
// intercepts). One step per textbook section, in book order. Each theorem is
// watched holding while a shape is dragged, then argued in a few lines.
import type { Lesson } from "./types";

export const SS1_TRIANGLE_THEOREMS_LESSON: Lesson = {
  id: "ss1-triangle-theorems",
  title: "Basic geometrical theorems: triangles and polygons",
  chapterLabel: "SSS 1 · Chapter 13",
  intro: "Turn lines, stretch triangles and add sides to polygons. Watch which angles never change, then see why.",
  blurb: "Drag lines and triangles to see angles on a line, the angle sum of a triangle, Pythagoras' squares, isosceles triangles, polygon angles and congruence conditions.",
  level: "ss1",
  track: "core",
  chapter: 13,
  steps: [
    {
      section: "Angles on a straight line, at a point and vertically opposite angles",
      short: "Angles on a line",
      think: {
        q: "Two straight roads cross. One corner makes an angle of 70°. What is the corner directly opposite it?",
        options: ["70°", "110°", "20°", "290°"],
        answer: 0,
        after: "Turn the line below and watch all four angles.",
      },
      visuals: ["crossing-lines"],
      why: [
        "A straight line is half a turn: angles side by side on it add to 180°.",
        "A full turn round a point is 360°.",
        "Opposite angles both make 180° with the same neighbour, so they must be equal.",
      ],
      formulas: ["a + b = 180^\\circ \\text{ (on a line)}", "\\text{angles at a point} = 360^\\circ", "\\text{vertically opposite angles are equal}"],
      watch: "Vertically opposite means across the crossing point, not next door. Next-door angles add to 180°.",
    },
    {
      section: "Angle sum of a triangle and the exterior angle theorem",
      short: "Triangle angles",
      think: {
        q: "Tear the three corners off a paper triangle and put them together. They make:",
        options: ["A straight line", "A right angle", "A full circle", "It depends on the triangle"],
        answer: 0,
        after: "Change the triangle below, then press \"Why 180°?\".",
      },
      visuals: ["triangle-sum"],
      why: [
        "Draw a line through the top corner parallel to the base.",
        "Alternate angles copy the two base angles up to the top, beside the third angle. The three sit on a straight line: 180°.",
        "The outside angle and the inside angle at a corner make 180°, so the outside angle equals the other two inside angles.",
      ],
      formulas: ["A + B + C = 180^\\circ", "\\text{exterior angle} = \\text{sum of the two interior opposite angles}"],
      watch: "The exterior angle equals the two OPPOSITE interior angles, not the one next to it.",
    },
    {
      section: "Pythagoras' theorem",
      short: "Pythagoras",
      think: {
        q: "A right-angled triangle has short sides 3 and 4. Guess the long side.",
        options: ["5", "7", "6", "12"],
        answer: 0,
        after: "Build the squares on each side below.",
      },
      visuals: ["pythagoras-squares"],
      why: [
        "Draw a square on each side of a right-angled triangle.",
        "The two smaller squares together have exactly the area of the biggest square.",
        "So (short side)² + (short side)² = (hypotenuse)². Only right-angled triangles do this.",
      ],
      formulas: ["c^2 = a^2 + b^2", "a^2 = c^2 - b^2"],
      key: "c = hypotenuse, the longest side, opposite the right angle.",
      watch: "To find a SHORT side, subtract: a² = c² − b². Adding there is the most common slip.",
    },
    {
      section: "Isosceles and equilateral triangles",
      short: "Isosceles",
      think: {
        q: "A triangle has two equal sides. What else must be equal?",
        options: ["The two angles at the base", "All three angles", "Nothing else", "The top angle and one base angle"],
        answer: 0,
        after: "Squeeze the top angle below.",
      },
      visuals: ["isosceles"],
      why: [
        "Fold an isosceles triangle along the line from its top to the middle of its base.",
        "The two halves match exactly, so the base angles are equal.",
        "An equilateral triangle is isosceles every way round: all three angles are 60°.",
      ],
      formulas: ["\\text{base angle} = \\dfrac{180^\\circ - \\text{top angle}}{2}", "\\text{equilateral: each angle} = 60^\\circ"],
      watch: "The equal angles are opposite the equal sides. Find which sides are equal before you name the angles.",
    },
    {
      section: "Interior and exterior angles of polygons",
      short: "Polygons",
      think: {
        q: "A hexagon has 6 sides. How many triangles can you cut it into from one corner?",
        options: ["4", "6", "5", "3"],
        answer: 0,
        after: "Change the number of sides below.",
      },
      visuals: ["polygon-angles"],
      why: [
        "From one corner, diagonals cut an n-sided shape into (n − 2) triangles.",
        "Each triangle holds 180°, so the inside angles add to (n − 2) × 180°.",
        "Walk round the outside: you turn once completely, so the outside angles add to 360° for every polygon.",
      ],
      formulas: ["\\text{interior sum} = (n - 2) \\times 180^\\circ", "\\text{exterior sum} = 360^\\circ", "n = \\dfrac{360^\\circ}{\\text{each exterior angle}}"],
      key: "n = number of sides. Interior + exterior at a corner = 180°.",
      watch: "To find the number of sides, go through the EXTERIOR angle: 360° ÷ exterior angle.",
    },
    {
      section: "Congruent triangles",
      short: "Congruent triangles",
      think: {
        q: "Two triangles have the same three angles. Must they be the same size?",
        options: ["No", "Yes", "Only if they are right-angled", "Only if they are isosceles"],
        answer: 0,
        after: "Try each condition below, including AAA.",
      },
      visuals: ["congruence"],
      why: [
        "Congruent means same shape AND same size: one fits exactly on the other, even if turned or flipped.",
        "SSS, SAS, ASA and RHS each fix the triangle completely: only one triangle can be built.",
        "AAA fixes the shape but not the size, so it is not enough.",
      ],
      formulas: ["\\text{SSS},\\ \\text{SAS},\\ \\text{ASA},\\ \\text{RHS}"],
      key: "S = side, A = angle, R = right angle, H = hypotenuse. In SAS the angle must be BETWEEN the two sides.",
      watch: "Write the letters in matching order (△ABC ≡ △PQR means A ↔ P, B ↔ Q, C ↔ R).",
    },
  ],
};

export const SS1_PARALLELOGRAMS_LESSON: Lesson = {
  id: "ss1-parallelograms",
  title: "Basic geometrical theorems: parallelograms and equal intercepts",
  chapterLabel: "SSS 1 · Chapter 14",
  intro: "Lean a parallelogram, drag a triangle's corner and tilt a line across parallels. Each fact comes from congruent or similar triangles.",
  blurb: "Lean a parallelogram, join the mid-points of a triangle and tilt a line across parallels: see the parallelogram, mid-point and equal intercept theorems.",
  level: "ss1",
  track: "core",
  chapter: 14,
  steps: [
    {
      section: "Properties of a parallelogram",
      short: "Parallelogram",
      think: {
        q: "Draw both diagonals of a parallelogram. Where do they cross?",
        options: ["At the middle of each", "Nearer the longer side", "At right angles always", "They don't cross"],
        answer: 0,
        after: "Lean it below and press \"Diagonals\".",
      },
      visuals: ["parallelogram"],
      why: [
        "A parallelogram has both pairs of opposite sides parallel.",
        "Each diagonal splits it into two congruent triangles (ASA, using alternate angles).",
        "From those triangles: the diagonals cut each other in half.",
      ],
      formulas: ["AB \\parallel DC,\\quad AD \\parallel BC", "AO = OC,\\quad BO = OD"],
      watch: "Diagonals of a parallelogram bisect each other, but they are NOT equal unless it is a rectangle.",
    },
    {
      section: "Opposite sides and angles of a parallelogram",
      short: "Sides and angles",
      think: {
        q: "One angle of a parallelogram is 70°. What is the angle next to it?",
        options: ["110°", "70°", "20°", "290°"],
        answer: 0,
        after: "Lean the parallelogram and read the angles.",
      },
      visuals: ["parallelogram"],
      why: [
        "The same congruent triangles give: opposite sides are equal, opposite angles are equal.",
        "Next-door angles sit between parallel lines (co-interior), so they add to 180°.",
        "Equal opposite sides give equations: set them equal and solve for x.",
      ],
      formulas: ["AB = DC,\\quad AD = BC", "\\angle A = \\angle C,\\quad \\angle B = \\angle D", "\\angle A + \\angle B = 180^\\circ"],
      watch: "Opposite angles are EQUAL; next-door angles ADD to 180°. Mixing them up is the usual slip.",
    },
    {
      section: "The mid-point theorem",
      short: "Mid-points",
      think: {
        q: "Join the mid-points of two sides of a triangle. How long is that line compared with the third side?",
        options: ["Half as long", "The same length", "Twice as long", "It depends"],
        answer: 0,
        after: "Drag the top corner below.",
      },
      visuals: ["midpoint"],
      why: [
        "AM is half of AB and AN is half of AC, with the same angle at A.",
        "So triangle AMN is triangle ABC at half size (similar triangles).",
        "That makes MN half of BC, and parallel to it.",
      ],
      formulas: ["MN \\parallel BC", "MN = \\tfrac{1}{2}BC"],
      watch: "Joining all three mid-points gives a triangle with HALF the perimeter, not a quarter (the area is a quarter).",
    },
    {
      section: "The equal intercept theorem",
      short: "Equal intercepts",
      think: {
        q: "Equally spaced parallel lines cut a slanting line. The pieces of that line are:",
        options: ["All equal", "Getting longer", "Getting shorter", "Equal only if it is upright"],
        answer: 0,
        after: "Lean the orange line below, then split a line.",
      },
      visuals: ["equal-intercepts"],
      why: [
        "Between equally spaced parallels, each piece of a slanting line belongs to a congruent triangle, so the pieces are equal.",
        "Two transversals cut by the same parallels are cut in the same ratio.",
        "That gives a construction to split any line into equal parts, or in a ratio like 2 : 3.",
      ],
      formulas: ["\\dfrac{p_1}{q_1} = \\dfrac{p_2}{q_2}", "AP = \\dfrac{m}{m + n} \\times AB"],
      key: "p₁, q₁ = pieces on one line; p₂, q₂ = pieces on the other. P divides AB in the ratio m : n.",
      watch: "In the ratio m : n, AP is m out of (m + n) parts, not m out of n.",
    },
  ],
};
