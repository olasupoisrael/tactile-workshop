// src/lib/lessons/ss2-circles.ts
// "See it first" lessons for New Concept Mathematics SS 2, Chapter 10 (chord
// properties) and Chapter 11 (circle theorems). One step per textbook
// section, in book order. Each theorem is shown holding as points are dragged,
// then proved in a few lines from the one before it.
import type { Lesson } from "./types";

export const SS2_CHORDS_LESSON: Lesson = {
  id: "ss2-chords",
  title: "Chord properties of a circle",
  chapterLabel: "SSS 2 · Chapter 10",
  intro: "Slide a chord about and cross two chords. Each fact comes from a right-angled or similar triangle you can see.",
  blurb: "Drag a chord towards the centre and cross two chords: see why the line from the centre bisects a chord and why AX × XB = CX × XD.",
  level: "ss2",
  track: "core",
  chapter: 10,
  steps: [
    {
      section: "Chord properties of a circle",
      short: "Chord and centre",
      think: {
        q: "A chord is moved closer to the centre of its circle. What happens to its length?",
        options: ["It gets longer", "It gets shorter", "It stays the same", "It depends on the radius"],
        answer: 0,
        after: "Drag the chord's midpoint M below and watch.",
      },
      visuals: ["chord-bisector"],
      why: [
        "OA and OB are both radii, so triangle OAB is isosceles.",
        "The line from O at right angles to AB splits it into two equal right-angled triangles. So AM = MB.",
        "Each half is a right-angled triangle with hypotenuse r, so Pythagoras links r, d and half the chord.",
      ],
      formulas: ["OM \\perp AB \\Rightarrow AM = MB", "\\left(\\tfrac{1}{2}AB\\right)^2 + d^2 = r^2", "AB = 2\\sqrt{r^2 - d^2}"],
      key: "r = radius, d = distance from the centre to the chord (OM), M = midpoint of AB.",
      watch: "Pythagoras gives HALF the chord. Double it at the end; many candidates stop at the half.",
    },
    {
      section: "Chord theorems",
      short: "Crossing and equal chords",
      think: {
        q: "Two chords cross at X. AX = 2, XB = 6 and CX = 3. Guess XD.",
        options: ["4", "5", "9", "1"],
        answer: 0,
        after: "Check it below: drag X and compare the two products.",
      },
      visuals: ["crossing-chords"],
      why: [
        "Join AC and BD. Triangles AXC and DXB have the same angles (same segment, and vertically opposite at X).",
        "Similar triangles keep their sides in proportion: AX ÷ DX = CX ÷ BX, so AX × XB = CX × XD.",
        "Equal chords make equal right-angled triangles with the radius, so they are the same distance from O.",
      ],
      formulas: ["AX \\times XB = CX \\times XD", "\\text{Equal chords} \\Leftrightarrow \\text{equal distance from } O", "\\text{Chord} = r \\Rightarrow \\text{angle at } O = 60^\\circ"],
      watch: "Multiply the two parts of the SAME chord (AX × XB). Mixing parts of different chords is the usual slip.",
    },
  ],
};

export const SS2_CIRCLE_THEOREMS_LESSON: Lesson = {
  id: "ss2-circle-theorems",
  title: "Circle theorems",
  chapterLabel: "SSS 2 · Chapter 11",
  intro: "Drag points round each circle and watch which angles never change. Every theorem here grows from the first one.",
  blurb: "Drag points round a circle: see the angle at the centre double the angle at the edge, the right angle in a semicircle, equal angles in a segment, cyclic quadrilaterals and the alternate segment theorem.",
  level: "ss2",
  track: "core",
  chapter: 11,
  steps: [
    {
      section: "Angles at the centre of a circle",
      short: "Centre angle",
      think: {
        q: "Arc AB makes 50° at a point C on the circle. What angle does it make at the centre O?",
        options: ["100°", "50°", "25°", "130°"],
        answer: 0,
        after: "Drag C round the circle below.",
      },
      visuals: ["centre-angle"],
      why: [
        "Draw the diameter from C through O. It cuts the picture into two isosceles triangles (two sides of each are radii).",
        "In each one, the outside angle at O equals the two equal base angles added: twice the part of ∠C on that side.",
        "Add the two parts: ∠AOB = 2 × ∠ACB. If AB is a diameter, ∠AOB = 180°, so ∠ACB = 90°.",
      ],
      formulas: ["\\angle AOB = 2\\,\\angle ACB", "\\text{Reflex } \\angle AOB = 2 \\times \\text{angle on the minor arc}"],
      watch: "Both angles must stand on the SAME arc. Check which arc each angle faces before you double or halve.",
    },
    {
      section: "Angle in a semicircle",
      short: "Semicircle",
      think: {
        q: "AB is a diameter and C is any point on the circle. What is ∠ACB?",
        options: ["90°", "180°", "60°", "It depends on where C is"],
        answer: 0,
        after: "Drag C round the circle below and watch the angle at C.",
      },
      visuals: ["semicircle"],
      why: [
        "AB passes through O, so the angle AB makes at the centre is a straight line: 180°.",
        "The angle at the circumference is half the angle at the centre: 180° ÷ 2 = 90°.",
        "Or: OA = OB = OC makes two isosceles triangles. With base angles p and q, triangle ABC gives 2p + 2q = 180°, so ∠ACB = p + q = 90°.",
      ],
      formulas: ["\\angle ACB = 90^\\circ", "\\angle CAB + \\angle CBA = 90^\\circ", "\\text{Right angle on a circle} \\Rightarrow \\text{hypotenuse is a diameter}"],
      key: "AB = diameter, C = any point on the circle.",
      watch: "Once ∠C = 90°, the other two angles add to 90°, not 180°. And for lengths, the diameter is the hypotenuse: use Pythagoras.",
    },
    {
      section: "Angles in the same segment of a circle",
      short: "Same segment",
      think: {
        q: "C and D are both on the big arc above chord AB, and ∠ACB = 40°. What is ∠ADB?",
        options: ["40°", "80°", "140°", "20°"],
        answer: 0,
        after: "Move C and D below and watch the two angles.",
      },
      visuals: ["same-segment"],
      why: [
        "∠ACB is half of ∠AOB, the centre angle on arc AB.",
        "∠ADB is half of the same ∠AOB.",
        "Half of the same angle: they are equal wherever C and D sit on that arc.",
      ],
      formulas: ["\\angle ACB = \\angle ADB"],
      key: "C and D must be on the same side of chord AB.",
      watch: "A point on the OTHER side of the chord gives 180° minus the angle, not the same angle.",
    },
    {
      section: "Cyclic quadrilaterals",
      short: "Cyclic quadrilateral",
      think: {
        q: "A four-sided shape has all four corners on a circle, and ∠A = 70°. Guess ∠C, the opposite corner.",
        options: ["110°", "70°", "290°", "20°"],
        answer: 0,
        after: "Drag the corners below.",
      },
      visuals: ["cyclic-quad"],
      why: [
        "∠A is half the centre angle on arc BCD; ∠C is half the centre angle on arc BAD.",
        "Those two centre angles go all the way round O, so together they make 360°.",
        "Half of 360° is 180°, so ∠A + ∠C = 180°. The outside angle at C is 180° − ∠C, which is ∠A.",
      ],
      formulas: ["\\angle A + \\angle C = 180^\\circ", "\\angle B + \\angle D = 180^\\circ", "\\text{Exterior angle} = \\text{interior opposite angle}"],
      watch: "OPPOSITE angles add to 180°, not neighbouring ones. Check that the letters go round the circle in order.",
    },
    {
      section: "Tangents and angles in the alternate segment",
      short: "Tangents",
      think: {
        q: "Two tangents are drawn from a point P to a circle. One is 7 cm long. The other is:",
        options: ["7 cm", "14 cm", "3.5 cm", "Impossible to tell"],
        answer: 0,
        after: "Move P below, then turn the chord in the second picture.",
      },
      visuals: ["tangent-lengths", "alternate-segment"],
      why: [
        "A tangent touches the circle once, at right angles to the radius there.",
        "From P, triangles OAP and OBP are right-angled, share OP and have equal radii, so PA = PB.",
        "Tangent and chord: the angle between them is half the centre angle on the arc inside it. So is the angle in the other segment, so they are equal.",
      ],
      formulas: ["OA \\perp \\text{tangent at } A", "PA = PB", "\\angle SAB = \\angle ACB"],
      key: "PA, PB = tangents from P; ∠SAB = angle between tangent and chord; C = any point in the alternate segment.",
      watch: "The alternate segment is on the OTHER side of the chord from the angle you are given.",
    },
  ],
};
