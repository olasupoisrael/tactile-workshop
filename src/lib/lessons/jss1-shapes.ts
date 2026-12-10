// src/lib/lessons/jss1-shapes.ts
// "See it first" lessons for New Concept Mathematics JSS 1, Chapters 14–20
// (plane shapes, perimeter, area, solids, volume, construction, angles).
// One step per textbook section, in book order.
import type { Lesson } from "./types";

export const JSS1_PLANE_SHAPES_LESSON: Lesson = {
  id: "jss1-plane-shapes",
  title: "Plane shapes",
  chapterLabel: "JSS 1 · Chapter 14",
  intro: "Tilt lines, bend triangles and squash quadrilaterals to see what makes each flat shape what it is.",
  blurb: "Parallel and perpendicular lines, naming shapes, their properties and regular polygons, all moved by hand.",
  level: "jss1",
  track: "core",
  chapter: 14,
  steps: [
    {
      section: "Lines and angles: parallel and perpendicular lines",
      short: "Lines",
      think: {
        q: "Railway lines never meet however far they go. They are:",
        options: ["Parallel", "Perpendicular", "Crossing", "Curved"],
        answer: 0,
        after: "Tilt the cutting line below across the two parallel lines.",
      },
      visuals: ["parallel-angles"],
      why: [
        "Parallel lines stay the same distance apart, so they never meet.",
        "Perpendicular lines meet at a right angle (90°).",
        "Arrow marks on lines show they are parallel; a small square shows 90°.",
      ],
      formulas: ["AB \\parallel CD", "AB \\perp CD"],
      watch: "Lines can be parallel even when one is drawn longer than the other.",
    },
    {
      section: "Identifying plane shapes",
      short: "Name it",
      think: {
        q: "A flat shape with 4 straight sides is a:",
        options: ["Quadrilateral", "Triangle", "Pentagon", "Circle"],
        answer: 0,
        after: "Squash the quadrilateral below and watch its name change.",
      },
      visuals: ["quad-family"],
      why: [
        "Plane shapes are flat: they have length and breadth but no thickness.",
        "Count the straight sides: 3 triangle, 4 quadrilateral, 5 pentagon, 6 hexagon.",
        "A circle has one curved edge, every point the same distance from the centre.",
      ],
      formulas: [
        "3 \\text{ sides: triangle}",
        "4 \\text{ sides: quadrilateral}",
        "5 \\text{ pentagon},\\ 6 \\text{ hexagon}",
      ],
      watch: "A square is still a rectangle and a rhombus. One shape can have more than one name.",
    },
    {
      section: "Properties of the rectangle, square, triangles, parallelogram, trapezium and circle",
      short: "Properties",
      think: {
        q: "A triangle with all three sides equal is:",
        options: ["Equilateral", "Isosceles", "Scalene", "Right-angled"],
        answer: 0,
        after: "Move the top corner C below and read the triangle's type.",
      },
      visuals: ["triangle-types", "quad-family"],
      why: [
        "Triangles are named by sides (equilateral, isosceles, scalene) and by angles (acute, right, obtuse).",
        "Rectangle: opposite sides equal, all angles 90°. Square: all sides equal too.",
        "Parallelogram: opposite sides parallel. Trapezium: one pair of parallel sides.",
      ],
      formulas: ["\\text{angles of a triangle} = 180^\\circ", "\\text{angles of a quadrilateral} = 360^\\circ"],
      watch: "Equal-length marks (little dashes) on sides tell you which sides are equal. Don't trust how it looks.",
    },
    {
      section: "Polygons: regular and irregular",
      short: "Polygons",
      think: {
        q: "A polygon with all sides AND all angles equal is called:",
        options: ["Regular", "Irregular", "Reflex", "Similar"],
        answer: 0,
        after: "Change the number of sides below.",
      },
      visuals: ["polygon-angles"],
      why: [
        "A polygon is a closed flat shape made of straight sides.",
        "Regular: every side and every angle the same. Irregular: not.",
        "Names come from the number of sides: 5 pentagon, 6 hexagon, 8 octagon, 10 decagon.",
      ],
      formulas: ["\\text{interior angle sum} = (n - 2) \\times 180^\\circ"],
      watch: "A rhombus has equal sides but is not regular unless its angles are equal too (a square).",
    },
  ],
};

export const JSS1_PERIMETER_LESSON: Lesson = {
  id: "jss1-perimeters",
  title: "Perimeters of plane shapes",
  chapterLabel: "JSS 1 · Chapter 15",
  intro: "Walk round shapes and roll a wheel to see what perimeter and circumference really measure.",
  blurb: "Units of length, walking round shapes to add up the edges, and rolling a wheel to find π.",
  level: "jss1",
  track: "core",
  chapter: 15,
  steps: [
    {
      section: "Units of length",
      short: "Units",
      think: {
        q: "How many centimetres make 1 metre?",
        options: ["100", "10", "1000", "60"],
        answer: 0,
        after: "Go down the length ladder below.",
      },
      visuals: ["unit-ladder"],
      why: [
        "km for long journeys, m for rooms, cm for books, mm for tiny things.",
        "Going to a smaller unit gives a bigger number, so multiply.",
        "Going to a bigger unit gives a smaller number, so divide.",
      ],
      formulas: ["1\\text{ km} = 1000\\text{ m}", "1\\text{ m} = 100\\text{ cm}", "1\\text{ cm} = 10\\text{ mm}"],
      watch: "Change every length to the same unit before you add them.",
    },
    {
      section: "Perimeters of regular and irregular shapes",
      short: "Walk round",
      think: {
        q: "A rectangle is 6 m long and 3 m wide. How far is it all the way round?",
        options: ["18 m", "9 m", "18 m²", "12 m"],
        answer: 0,
        after: "Walk round the shapes below.",
      },
      visuals: ["perimeter-walk"],
      why: [
        "Perimeter is the total distance round the outside edge.",
        "Add every side. A rectangle has two lengths and two breadths.",
        "A regular shape has equal sides, so multiply one side by the number of sides.",
      ],
      formulas: ["P_{\\text{rectangle}} = 2(l + b)", "P_{\\text{square}} = 4s"],
      watch: "Perimeter is a length (m, cm), not an area (m², cm²).",
    },
    {
      section: "Circumference of a circle",
      short: "Circumference",
      think: {
        q: "Roll a wheel once along the ground. The distance it goes is about:",
        options: ["3 diameters", "1 diameter", "2 diameters", "6 diameters"],
        answer: 0,
        after: "Roll the wheel below.",
      },
      visuals: ["circle-roll"],
      why: [
        "The circumference is the perimeter of a circle.",
        "Every circle's rim is a little more than 3 diameters long.",
        "That number is π ≈ 3.14 or 22/7.",
      ],
      formulas: ["C = \\pi d = 2\\pi r"],
      watch: "If you are given the radius, double it before using C = πd.",
    },
    {
      section: "Word problems involving perimeters",
      short: "Word problems",
      think: {
        q: "Fencing a square plot of side 20 m needs how much wire for one round?",
        options: ["80 m", "40 m", "400 m", "20 m"],
        answer: 0,
        after: "Walk round the L-shaped plot below.",
      },
      visuals: ["perimeter-walk"],
      why: [
        "Fencing, edging, borders and laps all mean perimeter.",
        "Draw a sketch and write each length on it.",
        "Find the perimeter, then multiply by the cost per metre if asked.",
      ],
      formulas: ["\\text{cost} = \\text{perimeter} \\times \\text{rate}"],
      watch: "A gate or door left open is not fenced: subtract its width.",
    },
  ],
};

export const JSS1_AREA_LESSON: Lesson = {
  id: "jss1-areas",
  title: "Areas of plane shapes",
  chapterLabel: "JSS 1 · Chapter 16",
  intro: "Cut shapes and slide the pieces to turn every area formula into a rectangle.",
  blurb:
    "Rectangles, triangles, parallelograms and trapeziums by cutting and moving, a circle from slices, and composite shapes.",
  level: "jss1",
  track: "core",
  chapter: 16,
  steps: [
    {
      section: "Areas of rectangles, squares, parallelograms, triangles and trapeziums",
      short: "Flat shapes",
      think: {
        q: "A parallelogram has base 6 cm and height 3 cm. Cut off a corner and slide it across. You get:",
        options: ["A 6 by 3 rectangle", "A triangle", "A square", "A circle"],
        answer: 0,
        after: "Cut and slide the pieces below.",
      },
      visuals: ["area-shapes"],
      why: [
        "Area counts unit squares: a rectangle holds l × b of them.",
        "A parallelogram cuts and slides into a rectangle: base × height.",
        "Two equal triangles make a parallelogram, so a triangle is half of it.",
      ],
      formulas: ["A = lb", "A = \\tfrac12 bh", "A = \\tfrac12 (a + b)h"],
      watch: "Use the upright height, not the slanting side.",
    },
    {
      section: "Area of a circle",
      short: "Circle",
      think: {
        q: "Cut a circle into many thin slices and lay them head to tail. The shape looks like:",
        options: ["A rectangle", "A triangle", "A circle", "A square"],
        answer: 0,
        after: "Pick the circle below and add slices.",
      },
      visuals: ["area-shapes"],
      why: [
        "The slices make a shape close to a rectangle.",
        "Its length is half the circumference, πr. Its height is r.",
        "So the area is πr × r = πr².",
      ],
      formulas: ["A = \\pi r^2"],
      watch: "Square the radius before multiplying by π. If given the diameter, halve it first.",
    },
    {
      section: "Areas of composite shapes and real-life problems",
      short: "Composite",
      think: {
        q: "An L-shaped floor can be split into:",
        options: ["Two rectangles", "One circle", "Three circles", "It cannot be split"],
        answer: 0,
        after: "Walk round the L-shape below and look at its corners.",
      },
      visuals: ["perimeter-walk", "area-shapes"],
      why: [
        "Split the shape into rectangles, triangles or circles you know.",
        "Find each area, then add (or subtract a hole).",
        "For tiles or paint, divide the total area by the area one covers.",
      ],
      formulas: ["A = A_1 + A_2", "\\text{tiles} = \\dfrac{\\text{floor area}}{\\text{tile area}}"],
      watch: "Change units first: 1 m² = 10 000 cm², not 100.",
    },
  ],
};

export const JSS1_SOLIDS_LESSON: Lesson = {
  id: "jss1-solids",
  title: "Three-dimensional shapes",
  chapterLabel: "JSS 1 · Chapter 17",
  intro: "Turn solids in your hand to count faces, edges and corners, then open a box into its net.",
  blurb: "Faces, edges and vertices of cubes, prisms, pyramids, cylinders and cones, and folding a net into a box.",
  level: "jss1",
  track: "core",
  chapter: 17,
  steps: [
    {
      section: "Properties of solids: faces, edges and vertices",
      short: "F, E, V",
      think: {
        q: "How many faces does a cube have?",
        options: ["6", "4", "8", "12"],
        answer: 0,
        after: "Turn the solids below and count.",
      },
      visuals: ["solid-faces"],
      why: [
        "A face is a surface, an edge is where two faces meet, a vertex is a corner.",
        "Turn the solid: the hidden back faces count too.",
        "For flat-faced solids, faces + vertices − edges = 2.",
      ],
      formulas: ["F + V - E = 2"],
      watch: "A cylinder has a curved face as well as two flat ones.",
    },
    {
      section: "Nets of solids",
      short: "Nets",
      think: {
        q: "Open out a closed box and lay it flat. How many rectangles do you see?",
        options: ["6", "4", "5", "8"],
        answer: 0,
        after: "Open the box below.",
      },
      visuals: ["box-net", "cylinder-unroll"],
      why: [
        "A net is the flat shape that folds up into the solid.",
        "Each face of the solid is one piece of the net.",
        "A cylinder's net is a rectangle with two circles.",
      ],
      formulas: [
        "\\text{cube net} = 6 \\text{ squares}",
        "\\text{cylinder net} = \\text{rectangle} + 2 \\text{ circles}",
      ],
      watch: "Not every set of six squares folds into a cube. Imagine folding before you choose.",
    },
  ],
};

export const JSS1_VOLUME_LESSON: Lesson = {
  id: "jss1-volume",
  title: "Volume",
  chapterLabel: "JSS 1 · Chapter 18",
  intro: "Fill a box with unit cubes layer by layer, and see why litres and cm³ are the same thing.",
  blurb: "Units of volume, filling cuboids with cubes, capacity in litres and the volume of a triangular prism.",
  level: "jss1",
  track: "core",
  chapter: 18,
  steps: [
    {
      section: "Units of volume",
      short: "Units",
      think: {
        q: "A 1 cm cube is cut into 1 mm cubes. How many small cubes?",
        options: ["1000", "10", "100", "30"],
        answer: 0,
        after: "Pick Volume on the ladder below.",
      },
      visuals: ["unit-ladder"],
      why: [
        "Volume is measured in cubes: mm³, cm³, m³.",
        "1 cm = 10 mm, so 1 cm³ = 10 × 10 × 10 mm³.",
        "Each volume step is the length step cubed.",
      ],
      formulas: ["1\\text{ cm}^3 = 1000\\text{ mm}^3", "1\\text{ m}^3 = 1\\,000\\,000\\text{ cm}^3"],
      watch: "Don't multiply by 10 or 100 for volume. Cube the length step.",
    },
    {
      section: "Volume of cubes and cuboids",
      short: "Cuboid",
      think: {
        q: "A box is 4 cubes long, 3 wide and 2 high. How many cubes fill it?",
        options: ["24", "9", "14", "12"],
        answer: 0,
        after: "Fill the box below layer by layer.",
      },
      visuals: ["cube-fill"],
      why: ["One layer on the bottom holds l × b cubes.", "There are h layers.", "So the box holds l × b × h cubes."],
      formulas: ["V = l \\times b \\times h", "V_{\\text{cube}} = s^3"],
      watch: "All three lengths must be in the same unit.",
    },
    {
      section: "Capacity",
      short: "Capacity",
      think: {
        q: "A 10 cm by 10 cm by 10 cm box holds 1000 cm³. That is:",
        options: ["1 litre", "10 litres", "100 litres", "1 ml"],
        answer: 0,
        after: "Pick Volume on the ladder below and read the litres.",
      },
      visuals: ["unit-ladder"],
      why: [
        "Capacity is how much liquid a container holds.",
        "1 ml takes up 1 cm³, so 1 litre = 1000 cm³.",
        "Find the volume in cm³, then divide by 1000 for litres.",
      ],
      formulas: ["1\\text{ litre} = 1000\\text{ cm}^3", "1\\text{ m}^3 = 1000\\text{ litres}"],
      watch: "Volume is in cm³ or m³; capacity is in ml or litres. Show the change of unit.",
    },
    {
      section: "Volume of a right-angled triangular prism",
      short: "Prism",
      think: {
        q: "Cut a cuboid corner to corner down its length. Each piece is:",
        options: ["Half the cuboid", "A quarter", "The same as the cuboid", "A third"],
        answer: 0,
        after: "Stack the slices below.",
      },
      visuals: ["coin-stack"],
      why: [
        "A prism has the same cross-section all along its length.",
        "Volume = area of the end face × length.",
        "A right-angled triangle end has area ½ × base × height.",
      ],
      formulas: ["V = \\tfrac12 bh \\times l"],
      watch: "Use the triangle's two shorter (perpendicular) sides for b and h.",
    },
  ],
};

export const JSS1_CONSTRUCTION_LESSON: Lesson = {
  id: "jss1-construction",
  title: "Construction",
  chapterLabel: "JSS 1 · Chapter 19",
  intro: "Watch each construction step by step: compass arcs that land exactly where they must.",
  blurb:
    "Instruments, parallel and perpendicular lines, bisecting a line, and constructing 90° and 60° with ruler and compasses.",
  level: "jss1",
  track: "core",
  chapter: 19,
  steps: [
    {
      section: "Mathematical instruments",
      short: "Instruments",
      think: {
        q: "Which instrument draws a circle?",
        options: ["Compasses", "Protractor", "Set square", "Ruler"],
        answer: 0,
        after: "Open the compasses below.",
      },
      visuals: ["compass-circle"],
      why: [
        "Ruler: straight lines and lengths. Compasses: circles and arcs.",
        "Protractor: measures angles. Set squares: 90°, 60°, 45°, 30°.",
        "Every point on a compass arc is the same distance from the point.",
      ],
      formulas: ["\\text{arc} = \\text{all points } r \\text{ from the centre}"],
      watch: "Keep a sharp pencil and don't change the compass width in the middle of a step.",
    },
    {
      section: "Construction of parallel and perpendicular lines",
      short: "Parallel, perpendicular",
      think: {
        q: "To draw a line through P parallel to AB, you copy:",
        options: ["An angle", "A circle", "A length", "A triangle"],
        answer: 0,
        after: "Step through the construction below.",
      },
      visuals: ["construct-parallel", "construct-perpendicular"],
      why: [
        "Equal corresponding angles make parallel lines.",
        "So copy the angle at one crossing up to P.",
        "For a perpendicular, mark two points equally far from P, then bisect.",
      ],
      formulas: ["\\text{equal corresponding angles} \\Rightarrow \\text{parallel}"],
      watch: "Leave all construction arcs showing. Examiners look for them.",
    },
    {
      section: "Bisecting a line segment",
      short: "Bisect a line",
      think: {
        q: "Bisecting a line means cutting it into:",
        options: ["Two equal parts", "Three equal parts", "A right angle", "Two unequal parts"],
        answer: 0,
        after: "Step through the bisection below.",
      },
      visuals: ["bisect-line"],
      why: [
        "With the same radius (more than half AB) draw arcs from A and from B.",
        "The arcs cross at two points, each equally far from A and B.",
        "The line through them cuts AB in half at right angles.",
      ],
      formulas: ["AM = MB,\\ \\angle PMA = 90^\\circ"],
      watch: "If the radius is less than half AB the arcs won't meet.",
    },
    {
      section: "Perpendicular from a point to a line",
      short: "Drop a perpendicular",
      think: {
        q: "The shortest way from a point to a line is:",
        options: ["At right angles", "At 45°", "Along the line", "Any slant"],
        answer: 0,
        after: "Step through the construction below.",
      },
      visuals: ["construct-perpendicular"],
      why: [
        "From P, draw an arc cutting the line at X and Y.",
        "P is equally far from X and Y.",
        "Bisect XY: the line through P meets the line at 90°.",
      ],
      formulas: ["PX = PY \\Rightarrow PN \\perp XY"],
      watch: "The arc from P must cut the line twice; open the compasses wider if not.",
    },
    {
      section: "Construction of angles 90° and 60°",
      short: "90° and 60°",
      think: {
        q: "Three equal sides make a triangle whose angles are all:",
        options: ["60°", "90°", "45°", "30°"],
        answer: 0,
        after: "Step through 60° below, then try 90°, then 135° (90° + 45°).",
      },
      visuals: ["construct-angles"],
      why: [
        "Keeping the same radius makes an equilateral triangle, so 60°.",
        "A perpendicular gives 90°.",
        "Bisect these to get 30° and 45°.",
        "135° = 90° + 45°: bisect the right angle on the other side of the perpendicular.",
      ],
      formulas: [
        "60^\\circ \\div 2 = 30^\\circ",
        "90^\\circ \\div 2 = 45^\\circ",
        "135^\\circ = 90^\\circ + 45^\\circ",
      ],
      watch: "Don't use a protractor for constructions. Ruler and compasses only.",
    },
  ],
};

export const JSS1_ANGLES_LESSON: Lesson = {
  id: "jss1-angles",
  title: "Angles",
  chapterLabel: "JSS 1 · Chapter 20",
  intro: "Turn an arm, read a clock and tilt lines to see what angles are and the rules they follow.",
  blurb:
    "Angle as a turn, measuring and naming angles, clock angles, crossing lines, parallel lines and the triangle's 180°.",
  level: "jss1",
  track: "core",
  chapter: 20,
  steps: [
    {
      section: "Meaning of an angle",
      short: "A turn",
      think: {
        q: "A quarter turn is how many degrees?",
        options: ["90°", "180°", "45°", "360°"],
        answer: 0,
        after: "Turn the arm below.",
      },
      visuals: ["angle-turn"],
      why: [
        "An angle is the amount of turn between two lines that meet.",
        "The point where they meet is the vertex.",
        "Longer arms do not make a bigger angle; only the turn counts.",
      ],
      formulas: ["\\text{full turn} = 360^\\circ"],
      watch: "Name an angle with three letters, vertex in the middle: ∠ABC has its vertex at B.",
    },
    {
      section: "Units of angle and measuring with a protractor",
      short: "Protractor",
      think: {
        q: "A protractor's centre goes on:",
        options: ["The vertex", "The end of an arm", "Anywhere on the line", "The paper's edge"],
        answer: 0,
        after: "Turn the arm and read the scale below.",
      },
      visuals: ["angle-turn"],
      why: [
        "Angles are measured in degrees (°). A full turn is 360°.",
        "Put the centre on the vertex and the 0° line along one arm.",
        "Count from 0 on that same scale up to the other arm.",
      ],
      formulas: ["\\text{full turn} = 360^\\circ", "\\text{half turn} = 180^\\circ"],
      watch: "Protractors have two scales. Read the one that starts at 0 on your arm.",
    },
    {
      section: "Classification of angles",
      short: "Name the angle",
      think: {
        q: "An angle of 130° is:",
        options: ["Obtuse", "Acute", "Reflex", "Right"],
        answer: 0,
        after: "Turn the arm and read its name.",
      },
      visuals: ["angle-turn"],
      why: [
        "Acute: less than 90°. Right: 90°. Obtuse: between 90° and 180°.",
        "Straight: 180°. Reflex: between 180° and 360°.",
        "Two angles making 90° are complementary; making 180°, supplementary.",
      ],
      formulas: ["\\text{complementary: } a + b = 90^\\circ", "\\text{supplementary: } a + b = 180^\\circ"],
      watch: "A reflex angle is the outside one. Draw the arc round the long way.",
    },
    {
      section: "Angles on a clock face",
      short: "Clock",
      think: {
        q: "At 3 o'clock, the angle between the hands is:",
        options: ["90°", "30°", "180°", "45°"],
        answer: 0,
        after: "Change the time below.",
      },
      visuals: ["clock-angle"],
      why: [
        "12 hour marks share 360°, so each gap is 30°.",
        "The minute hand turns 360° in 60 minutes: 6° a minute.",
        "The hour hand also moves: ½° a minute.",
      ],
      formulas: ["\\text{angle} = |30H - 5.5M|"],
      watch: "At 2:30 the hour hand is halfway between 2 and 3, not on the 2.",
    },
    {
      section: "Angles at intersecting lines",
      short: "Crossing lines",
      think: {
        q: "Two straight lines cross. The angles opposite each other are:",
        options: ["Equal", "Add to 90°", "Add to 360°", "Different"],
        answer: 0,
        after: "Turn one line below.",
      },
      visuals: ["crossing-lines"],
      why: [
        "Angles on a straight line add up to 180°.",
        "Angles at a point add up to 360°.",
        "Vertically opposite angles are equal.",
      ],
      formulas: ["a + b = 180^\\circ", "a = c \\text{ (vertically opposite)}"],
      watch: "Give the reason with each angle you find, e.g. 'angles on a straight line'.",
    },
    {
      section: "Angles and parallel lines",
      short: "Parallel lines",
      think: {
        q: "A line crosses two parallel lines. The angles in the same corner at each crossing are:",
        options: ["Equal", "Add to 180°", "Add to 90°", "Unrelated"],
        answer: 0,
        after: "Try each pair below.",
      },
      visuals: ["parallel-angles"],
      why: [
        "Corresponding angles (F shape) are equal.",
        "Alternate angles (Z shape) are equal.",
        "Co-interior angles (C shape) add up to 180°.",
      ],
      formulas: [
        "\\text{corresponding: } a = b",
        "\\text{alternate: } a = b",
        "\\text{co-interior: } a + b = 180^\\circ",
      ],
      watch: "These rules only work when the lines are parallel (arrow marks).",
    },
    {
      section: "Angles in a triangle",
      short: "Triangle",
      think: {
        q: "Tear the three corners off a paper triangle and put them together. They make:",
        options: ["A straight line", "A right angle", "A full turn", "Nothing special"],
        answer: 0,
        after: "Change the triangle below.",
      },
      visuals: ["triangle-sum"],
      why: [
        "The three angles of any triangle add up to 180°.",
        "A parallel line through the top makes two pairs of alternate angles.",
        "So the three angles sit along a straight line.",
      ],
      formulas: ["a + b + c = 180^\\circ"],
      watch: "Subtract the two known angles from 180°, not from 360°.",
    },
  ],
};

export const JSS1_LESSONS: readonly Lesson[] = [
  JSS1_PLANE_SHAPES_LESSON,
  JSS1_PERIMETER_LESSON,
  JSS1_AREA_LESSON,
  JSS1_SOLIDS_LESSON,
  JSS1_VOLUME_LESSON,
  JSS1_CONSTRUCTION_LESSON,
  JSS1_ANGLES_LESSON,
];
