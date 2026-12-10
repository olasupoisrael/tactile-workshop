// src/lib/lessons/ss1-constructions.ts
// "See it first" lessons for New Concept Mathematics SS 1, Chapter 11 (basic
// constructions) and Chapter 12 (quadrilaterals and loci). One step per
// textbook section, in book order. Each construction is played one compass move
// at a time, with the reason it works.
import type { Lesson } from "./types";

export const SS1_CONSTRUCTIONS_LESSON: Lesson = {
  id: "ss1-constructions",
  title: "Basic geometrical constructions",
  chapterLabel: "SSS 1 · Chapter 11",
  intro:
    "Watch each construction one compass move at a time, then see why it works. Have your ruler, compasses and pencil ready.",
  blurb:
    "Step through constructions with ruler and compasses: parallel and perpendicular lines, the perpendicular bisector, 60°, 30°, 90°, 45° and 135° angles, and triangles from three sides.",
  level: "ss1",
  track: "core",
  chapter: 11,
  // SSS 3 Ch 19 revises constructions.
  alsoFor: [{ level: "ss3", track: "core", n: 19 }],
  steps: [
    {
      section: "Revision: construction instruments",
      short: "Instruments",
      think: {
        q: "You may use only two instruments in a true construction. Which two?",
        options: [
          "Ruler and compasses",
          "Protractor and ruler",
          "Set square and protractor",
          "Compasses and protractor",
        ],
        answer: 0,
        after: "Draw a circle step by step below.",
      },
      visuals: ["compass-circle"],
      why: [
        "The ruler draws straight lines and measures lengths.",
        "Compasses draw arcs: every point on an arc is the same distance from the centre.",
        "That one fact, equal distances, is behind every construction in this chapter.",
      ],
      formulas: ["\\text{arc} = \\text{all points } r \\text{ from the centre}"],
      watch: "Use a sharp pencil and keep the compasses' opening fixed between paired arcs. Leave all arcs showing.",
    },
    {
      section: "Construction of parallel lines",
      short: "Parallel lines",
      think: {
        q: "Two lines are cut by a third line. The corresponding angles are equal. The two lines are:",
        options: ["Parallel", "Perpendicular", "Meeting soon", "Equal in length"],
        answer: 0,
        after: "Press Next to copy the angle below.",
      },
      visuals: ["construct-parallel"],
      why: [
        "Draw any line from P to the given line: a transversal.",
        "Copy the angle it makes at the bottom up to P, using two equal arcs and one measured gap.",
        "Equal corresponding angles force the lines to be parallel.",
      ],
      formulas: [
        "\\text{corresponding angles equal} \\Rightarrow \\text{lines parallel}",
        "\\text{co-interior angles} = 180^\\circ",
      ],
      watch: "Copy the angle in the same position (corresponding), not the one across the line.",
    },
    {
      section: "Construction of perpendicular lines",
      short: "Perpendicular",
      think: {
        q: "From a point P, which line to a straight road is shortest?",
        options: ["The one at 90° to the road", "Any slanting one", "The one at 45°", "They are all equal"],
        answer: 0,
        after: "Step through the construction below.",
      },
      visuals: ["construct-perpendicular"],
      why: [
        "An arc from P cuts the line at X and Y, the same distance from P.",
        "Equal arcs from X and Y meet at Q, also equally far from X and Y.",
        "So PQ is the perpendicular bisector of XY and meets the line at 90°.",
      ],
      formulas: ["PN^2 = PA^2 - AN^2"],
      key: "N = the foot of the perpendicular. PN is the distance from P to the line.",
      watch: "The distance from a point to a line means the perpendicular distance, never a slanting one.",
    },
    {
      section: "Bisecting a line segment (the perpendicular bisector)",
      short: "Bisect a line",
      think: {
        q: "A point is the same distance from A and from B. Where can it be?",
        options: ["Anywhere on one straight line", "Only at the mid-point", "Only on AB", "Nowhere"],
        answer: 0,
        after: "Press Next to bisect AB below.",
      },
      visuals: ["bisect-line"],
      why: [
        "Arcs of the same radius from A and from B meet at P and Q.",
        "P and Q are each equally far from A and B.",
        "The line PQ holds every such point. It cuts AB in half at 90°.",
      ],
      formulas: ["PA = PB \\text{ for every P on the bisector}", "AM = MB = \\tfrac12 AB"],
      watch: "Open the compasses to MORE than half of AB, or the arcs won't meet.",
    },
    {
      section: "Bisecting and constructing angles",
      short: "Angles",
      think: {
        q: "An equilateral triangle has all sides equal. Each of its angles is:",
        options: ["60°", "90°", "45°", "30°"],
        answer: 0,
        after: "Step through 60° then 30°, then 90° then 45°, then 135° (90° + 45°).",
      },
      visuals: ["construct-angles"],
      why: [
        "Three equal arcs make an equilateral triangle, so the angle is 60°.",
        "A perpendicular gives 90°.",
        "Bisecting halves any angle, and adding two angles side by side gives their sum.",
        "135°: make 90° with a perpendicular OY, then bisect the 90° on the other side of OY. From OA that is 90° + 45°.",
      ],
      formulas: [
        "60^\\circ \\to 30^\\circ \\to 15^\\circ",
        "90^\\circ \\to 45^\\circ \\to 22\\tfrac12^\\circ",
        "75^\\circ = 60^\\circ + 15^\\circ",
        "135^\\circ = 90^\\circ + 45^\\circ",
      ],
      watch:
        "Angles like 50° or 70° cannot be made with ruler and compasses alone. Don't use a protractor in a construction.",
    },
    {
      section: "Construction of triangles",
      short: "Triangles",
      think: {
        q: "Can you make a triangle with sides 2 cm, 3 cm and 7 cm?",
        options: [
          "No, 2 + 3 is less than 7",
          "Yes, any three lengths work",
          "Yes, but only right-angled",
          "Only if 7 is the base",
        ],
        answer: 0,
        after: "Construct the 7, 5, 6 triangle below.",
      },
      visuals: ["construct-triangle"],
      why: [
        "Draw the longest side as the base.",
        "An arc from each end, with the other two lengths as radii, finds the third corner.",
        "The arcs only meet if the two shorter sides add to more than the longest.",
      ],
      formulas: ["a + b > c", "\\text{SSS, SAS, ASA, RHS fix one triangle}"],
      watch: "Always draw a rough sketch first and label it with the given measurements.",
    },
  ],
};

export const SS1_QUADS_LOCI_LESSON: Lesson = {
  id: "ss1-quadrilaterals-loci",
  title: "Constructions: quadrilaterals and loci",
  chapterLabel: "SSS 1 · Chapter 12",
  intro:
    "Meet the quadrilateral family, build one with compasses, then plot points that obey a rule and watch a path appear.",
  blurb:
    "Compare squares, rectangles, rhombuses, parallelograms, kites and trapeziums, construct a parallelogram, plot loci point by point and find where two loci meet.",
  level: "ss1",
  track: "core",
  chapter: 12,
  steps: [
    {
      section: "Properties of quadrilaterals",
      short: "The family",
      think: {
        q: "A square has four equal sides. Is a square also a rhombus?",
        options: ["Yes", "No", "Only if it is large", "Only if turned"],
        answer: 0,
        after: "Pick each shape below and compare.",
      },
      visuals: ["quad-family"],
      why: [
        "Each shape is defined by its sides, its angles and its diagonals.",
        "A square has every property of a rectangle and of a rhombus.",
        "The four angles of any quadrilateral add to 360°: it splits into two triangles.",
      ],
      formulas: ["A + B + C + D = 360^\\circ", "\\text{parallelogram: next-door angles} = 180^\\circ"],
      watch:
        "A rhombus has equal sides but its diagonals are not equal. Only the square and rectangle have equal diagonals.",
    },
    {
      section: "Construction of quadrilaterals",
      short: "Build one",
      think: {
        q: "To construct a parallelogram ABCD, which facts help you place C?",
        options: ["DC = AB and BC = AD", "All angles are 90°", "The diagonals are equal", "C is the mid-point of BD"],
        answer: 0,
        after: "Press Next to build the parallelogram below.",
      },
      visuals: ["construct-quad"],
      why: [
        "Start with one side and the angle at one end.",
        "Mark the second side along that angle.",
        "Use the shape's properties (equal opposite sides) to swing two arcs and find the last corner.",
      ],
      formulas: [
        "\\text{rectangle diagonal} = \\sqrt{l^2 + b^2}",
        "\\text{rhombus with } 60^\\circ: \\text{short diagonal} = \\text{side}",
      ],
      watch: "Label every corner in order (A, B, C, D round the shape), or the sides end up crossed.",
    },
    {
      section: "Loci: meaning and types of locus",
      short: "Locus",
      think: {
        q: "A goat is tied to a peg with a tight rope. As it walks round, its path is:",
        options: ["A circle", "A straight line", "A square", "A zigzag"],
        answer: 0,
        after: "Pick a rule below and plot more and more points.",
      },
      visuals: ["locus"],
      why: [
        "A locus is the set of all points that obey a rule.",
        "Plot a few points that obey it, and a path appears.",
        "The four main ones: a circle, a perpendicular bisector, a pair of parallel lines, and angle bisectors.",
      ],
      formulas: [
        "\\text{fixed distance from O} \\to \\text{circle}",
        "\\text{equidistant from A and B} \\to \\text{perpendicular bisector}",
      ],
      watch: "A fixed distance from a line gives TWO parallel lines, one on each side.",
    },
    {
      section: "Intersection of loci",
      short: "Where loci meet",
      think: {
        q: "A and B are 10 cm apart. How many points are 3 cm from A and 3 cm from B?",
        options: ["None", "One", "Two", "Four"],
        answer: 0,
        after: "Move A and B apart below.",
      },
      visuals: ["loci-meet"],
      why: [
        "Draw each locus separately.",
        "A point that obeys both rules must lie on both paths.",
        "So the answers are where the paths cross. Count the crossings.",
      ],
      formulas: ["AB < 2r: 2 \\text{ points}", "AB = 2r: 1 \\text{ point}", "AB > 2r: \\text{none}"],
      watch: "Draw both loci fully before deciding. A second crossing is easy to miss.",
    },
  ],
};
