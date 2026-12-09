// src/lib/lessons/ss1-mensuration.ts
// "See it first" lesson for New Concept Mathematics SS 1, Chapter 17 (plane
// shapes: mensuration). One step per textbook section, in book order. Each area
// formula comes from cutting and moving pieces; arcs and sectors are a fraction
// of the whole circle.
import type { Lesson } from "./types";

export const SS1_PLANE_MENSURATION_LESSON: Lesson = {
  id: "ss1-plane-mensuration",
  title: "Plane shapes: mensuration",
  chapterLabel: "SSS 1 · Chapter 17",
  intro: "Cut shapes up and move the pieces to see where every area formula comes from. Then take slices of a circle.",
  blurb:
    "Move pieces to see the area formulas, slide a triangle between parallels, and change a sector to find arc length, perimeter, sector area, segment area and the cone it folds into.",
  level: "ss1",
  track: "core",
  chapter: 17,
  // SSS 3 revises plane shapes (Ch 18) and arcs and sectors (Ch 20).
  alsoFor: [
    { level: "ss3", track: "core", n: 18 },
    { level: "ss3", track: "core", n: 20 },
  ],
  steps: [
    {
      section: "Perimeter and area of plane shapes",
      short: "Areas",
      think: {
        q: "Cut a triangle off one end of a parallelogram and stick it on the other end. You get:",
        options: ["A rectangle with the same area", "A bigger shape", "A triangle", "A smaller shape"],
        answer: 0,
        after: "Slide the piece below, then try the other shapes.",
      },
      visuals: ["area-shapes"],
      why: [
        "A parallelogram rearranges into a rectangle: base × height.",
        "Two equal triangles, or two equal trapeziums, fit together into a parallelogram, so each is half.",
        "A circle cut into thin slices lays out as a rectangle πr long and r high: πr².",
      ],
      formulas: [
        "\\text{parallelogram} = bh",
        "\\text{triangle} = \\tfrac12 bh",
        "\\text{trapezium} = \\tfrac12(a + b)h",
        "C = 2\\pi r,\\quad A = \\pi r^2",
      ],
      key: "h is the perpendicular height. a and b are the parallel sides of the trapezium.",
      watch: "Use the perpendicular height, not the slanting side. Perimeter is in cm; area is in cm².",
    },
    {
      section: "Theorems on areas",
      short: "Same parallels",
      think: {
        q: "Two triangles share the same base and their tops lie on a line parallel to it. Their areas are:",
        options: [
          "Equal",
          "Different, the taller-looking one is bigger",
          "Different, the slanted one is smaller",
          "You can't tell",
        ],
        answer: 0,
        after: "Move E along the top line below.",
      },
      visuals: ["same-parallels"],
      why: [
        "Area depends only on the base and the perpendicular height.",
        "Between two parallel lines the height is the same everywhere.",
        "So shapes on the same base between the same parallels keep the same area, however much they lean.",
      ],
      formulas: [
        "\\triangle = \\tfrac12 \\times \\text{parallelogram}",
        "\\text{same base, same parallels} \\Rightarrow \\text{equal area}",
      ],
      watch: "This only works when the base is the same AND both shapes reach the same parallel line.",
    },
    {
      section: "Length of an arc",
      short: "Arc length",
      think: {
        q: "A quarter of a circle has an angle of 90° at the centre. Its arc is what part of the circumference?",
        options: ["¼", "½", "⅓", "90"],
        answer: 0,
        after: "Change the angle below and watch the fraction.",
      },
      visuals: ["arc-length"],
      why: [
        "A full turn is 360° and goes all the way round: 2πr.",
        "An angle of θ goes θ/360 of the way round.",
        "So the arc is that fraction of the circumference.",
      ],
      formulas: ["\\text{arc} = \\dfrac{\\theta}{360^\\circ} \\times 2\\pi r"],
      watch: "Use 2πr for an arc, not πr². Arc length is a length, in cm.",
    },
    {
      section: "Perimeter of sectors and segments",
      short: "Perimeters",
      think: {
        q: "A slice of pizza has a curved crust and two straight cut edges. Its perimeter is:",
        options: ["Crust + both cut edges", "The crust only", "Crust + one cut edge", "Two cut edges only"],
        answer: 0,
        after: "Switch between sector and segment below.",
      },
      visuals: ["sector-perimeter"],
      why: [
        "A sector is bounded by the arc and two radii.",
        "A segment is bounded by the arc and the chord.",
        "Find the chord with 2r sin(θ/2), from the isosceles triangle OAB.",
      ],
      formulas: [
        "\\text{sector} = \\text{arc} + 2r",
        "\\text{segment} = \\text{arc} + \\text{chord}",
        "\\text{chord} = 2r\\sin\\tfrac{\\theta}{2}",
      ],
      watch: "Don't forget the two radii for a sector. Many lose marks giving the arc alone.",
    },
    {
      section: "Area of a sector",
      short: "Sector area",
      think: {
        q: "A cake is cut into slices of 60° each. How many slices are there?",
        options: ["6", "4", "8", "60"],
        answer: 0,
        after: "Change the angle below and watch the slice's share of the circle.",
      },
      visuals: ["sector-area"],
      why: [
        "The whole circle has area πr² and angle 360°.",
        "A sector of angle θ is θ/360 of the circle.",
        "So it gets the same fraction of the area.",
      ],
      formulas: ["\\text{sector area} = \\dfrac{\\theta}{360^\\circ} \\times \\pi r^2"],
      watch: "Square the radius: πr². Using 2πr here gives the arc, not the area.",
    },
    {
      section: "Area of a segment",
      short: "Segment area",
      think: {
        q: "A chord cuts a slice into a triangle and a curved part. The curved part's area is:",
        options: ["Sector − triangle", "Sector + triangle", "Triangle − sector", "Half the sector"],
        answer: 0,
        after: "Change the angle below and watch the three areas.",
      },
      visuals: ["segment-area"],
      why: [
        "The sector is made of the triangle OAB plus the segment.",
        "So the segment is the sector with the triangle taken away.",
        "The triangle has two sides r with angle θ between them: ½r² sin θ.",
      ],
      formulas: ["\\text{segment} = \\dfrac{\\theta}{360^\\circ}\\pi r^2 - \\tfrac12 r^2 \\sin\\theta"],
      watch: "The triangle needs ½r² sin θ, not ½ × r × r. Only a 90° angle makes them the same.",
    },
    {
      section: "Forming a cone from a sector",
      short: "Sector to cone",
      think: {
        q: "Roll a paper sector into a cone. The curved edge of the sector becomes:",
        options: ["The rim of the cone's base", "The height", "The slant edge", "Nothing"],
        answer: 0,
        after: "Unroll the cone below.",
      },
      visuals: ["cone-unroll"],
      why: [
        "The radius of the sector becomes the slant height l of the cone.",
        "The arc of the sector wraps round to become the base circumference, 2πr.",
        "So arc = 2πr gives the base radius; then Pythagoras gives the height.",
      ],
      formulas: [
        "\\dfrac{\\theta}{360^\\circ} \\times 2\\pi l = 2\\pi r",
        "r = \\dfrac{\\theta}{360^\\circ} \\times l",
        "h = \\sqrt{l^2 - r^2}",
      ],
      key: "l = sector radius (slant height), r = cone base radius, h = cone height.",
      watch: "The sector's radius is the slant height, not the base radius of the cone.",
    },
  ],
};
