// src/lib/lessons/primary-shapes-1.ts
// "See it first" lessons for Primary 1–3 shapes and measures (length,
// capacity, area, perimeter, 2-D and 3-D shapes, symmetry), one step per
// syllabus section in book order. Words are kept short for young readers.
import type { ClassLevel } from "@/lib/class-practice/types";
import type { Lesson, LessonStep, LessonVisual } from "./types";

/** One step. The first option is the right answer (the page shuffles them). */
export function step(
  section: string,
  short: string,
  think: [q: string, options: string[], after: string],
  visuals: LessonVisual[],
  why: [string, string, string],
  formulas: string[],
  watch: string,
): LessonStep {
  return {
    section,
    short,
    think: { q: think[0], options: think[1], answer: 0, after: think[2] },
    visuals,
    why,
    formulas,
    watch,
  };
}

export function lesson(
  level: ClassLevel,
  chapter: number,
  title: string,
  intro: string,
  blurb: string,
  steps: LessonStep[],
): Lesson {
  const n = level.slice(1);
  return {
    id: `${level}-${title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}`,
    title,
    chapterLabel: `Primary ${n} · Chapter ${chapter}`,
    intro,
    blurb,
    level,
    track: "core",
    chapter,
    steps,
  };
}

// ---------- Primary 1 ----------

const P1_LENGTH = lesson(
  "p1",
  11,
  "Length",
  "Measure a stick with your hand, with pencils and with a ruler.",
  "Long and short, comparing and ordering lengths, and measuring with hand spans.",
  [
    step(
      "Idea of length",
      "Long or short",
      ["Which is longer?", ["A broom", "A pencil", "A coin", "A button"], "Make the stick longer and shorter below."],
      ["measure-length"],
      [
        "Length tells us how long something is.",
        "Some things are long, some are short.",
        "We can use our hands to measure length.",
      ],
      ["\\text{long} \\leftrightarrow \\text{short}"],
      "Tall is length going up. Long is length going across.",
    ),
    step(
      "Comparing length",
      "Compare",
      [
        "Two sticks start at the same place. The longer one:",
        ["Goes further", "Stops first", "Is always heavier", "Is always red"],
        "Change the stick and count spans.",
      ],
      ["measure-length"],
      ["Put the two things side by side.", "Start them at the same line.", "The one that goes further is longer."],
      ["\\text{longer} > \\text{shorter}"],
      "Always line up the starting ends.",
    ),
    step(
      "Ordering length",
      "In order",
      [
        "To put sticks in order from shortest, you start with:",
        ["The shortest", "The longest", "Any stick", "The heaviest"],
        "Try a short stick, then a long one.",
      ],
      ["measure-length"],
      ["Compare two at a time.", "Put the shortest first.", "Then the next, up to the longest."],
      ["\\text{shortest} < \\dots < \\text{longest}"],
      "Check each one against its neighbour.",
    ),
    step(
      "Natural units of measuring length",
      "Hand spans",
      [
        "A hand span is:",
        ["Thumb to little finger, hand open", "One finger", "One step", "One metre"],
        "Measure with hand spans, then pencils.",
      ],
      ["measure-length"],
      [
        "We can measure with hand spans, feet, steps or pencils.",
        "Count how many fit along the thing.",
        "Different hands give different answers.",
      ],
      ["\\text{length} = \\text{number of spans}"],
      "Put the units end to end with no gaps.",
    ),
    step(
      "Things that can be measured in our environment",
      "Around us",
      [
        "Which can we measure with hand spans?",
        ["A table", "The sky", "The wind", "A song"],
        "Measure the stick below.",
      ],
      ["measure-length"],
      [
        "Tables, doors, books and floors all have length.",
        "Use spans for small things, steps for long things.",
        "Write down how many units you counted.",
      ],
      ["\\text{small: spans}", "\\text{long: steps}"],
      "Choose a unit that fits the size of the thing.",
    ),
  ],
);

const P1_SOLIDS = lesson(
  "p1",
  14,
  "Three-dimensional shapes",
  "Turn solid shapes round and see their faces, edges and corners.",
  "Sorting solids, naming cubes, cuboids, cylinders and cones, and finding them around us.",
  [
    step(
      "Sorting three-dimensional shapes",
      "Sort",
      ["Which can roll?", ["A tin of milk", "A box", "A book", "A brick"], "Turn each solid below."],
      ["solid-faces"],
      [
        "Solids are shapes you can hold.",
        "Some have flat faces only; some have curved faces.",
        "Curved ones can roll; flat ones can stack.",
      ],
      ["\\text{flat faces: stack}", "\\text{curved face: roll}"],
      "A cylinder can roll AND stack.",
    ),
    step(
      "Identifying and naming solids",
      "Names",
      ["A Maggi cube is shaped like a:", ["Cube", "Cone", "Cylinder", "Sphere"], "Pick each solid below."],
      ["solid-faces"],
      [
        "A cube has 6 equal square faces.",
        "A cuboid is like a box.",
        "A cylinder is like a tin; a cone is like a party hat.",
      ],
      ["\\text{cube, cuboid, cylinder, cone}"],
      "A cube is a special cuboid with all sides the same.",
    ),
    step(
      "Three-dimensional shapes in our environment",
      "Around us",
      ["A tin of tomato is a:", ["Cylinder", "Cube", "Cone", "Cuboid"], "Turn the cylinder below."],
      ["solid-faces"],
      ["Boxes and bricks are cuboids.", "Tins and drums are cylinders.", "Funnels and party hats are cones."],
      ["\\text{tin} \\to \\text{cylinder}"],
      "Look at the shape, not the colour or size.",
    ),
    step(
      "Cubes and cuboids",
      "Cubes, cuboids",
      ["How many faces does a box have?", ["6", "4", "8", "3"], "Turn the cube, then the cuboid."],
      ["solid-faces"],
      [
        "Both have 6 flat faces, 12 edges and 8 corners.",
        "All faces of a cube are the same square.",
        "A cuboid has rectangle faces.",
      ],
      ["\\text{faces} = 6"],
      "Count the faces you can't see at the back.",
    ),
  ],
);

const P1_FLAT = lesson(
  "p1",
  15,
  "Two-dimensional shapes",
  "Count the sides and corners of flat shapes.",
  "Sorting flat shapes and naming squares, rectangles, triangles and circles.",
  [
    step(
      "Sorting two-dimensional shapes",
      "Sort",
      ["Which shape has no corners?", ["Circle", "Square", "Triangle", "Rectangle"], "Pick each shape below."],
      ["shape-sides"],
      [
        "Flat shapes can be drawn on paper.",
        "Some have straight sides and corners.",
        "A circle is round with no corners.",
      ],
      ["\\text{straight sides} \\mid \\text{round}"],
      "Sort by sides and corners, not by colour.",
    ),
    step(
      "Naming squares, rectangles and circles",
      "Names",
      ["A shape with 4 equal sides is a:", ["Square", "Rectangle", "Circle", "Triangle"], "Try each shape below."],
      ["shape-sides"],
      ["A square has 4 equal sides.", "A rectangle has 4 sides, 2 long and 2 short.", "A circle is perfectly round."],
      ["\\text{square: 4 equal sides}"],
      "Turning a square doesn't change its name.",
    ),
    step(
      "Squares and rectangles",
      "Square or rectangle",
      ["How many corners does a rectangle have?", ["4", "3", "2", "0"], "Stretch the rectangle below."],
      ["shape-sides"],
      [
        "Both have 4 sides and 4 square corners.",
        "A square's sides are all the same.",
        "A rectangle is longer one way.",
      ],
      ["\\text{corners} = 4"],
      "A square is a special rectangle.",
    ),
    step(
      "Squares, rectangles and circles in our environment",
      "Around us",
      ["A plate is shaped like a:", ["Circle", "Square", "Rectangle", "Triangle"], "Pick the circle below."],
      ["shape-sides"],
      ["Doors and books are rectangles.", "Floor tiles are often squares.", "Plates, clocks and coins are circles."],
      ["\\text{door} \\to \\text{rectangle}"],
      "Look at the face of the object.",
    ),
  ],
);

// ---------- Primary 2 ----------

const P2_LENGTH = lesson(
  "p2",
  15,
  "Length",
  "Measure with hand spans and pencils, then with a ruler in centimetres.",
  "Natural units, and standard units: metres and centimetres.",
  [
    step(
      "Natural (non-standard) units",
      "Natural units",
      [
        "Ada and Musa measure the same table in spans and get different answers because:",
        ["Their hands are different sizes", "The table changed", "They can't count", "Spans are metres"],
        "Measure in spans, then pencils.",
      ],
      ["measure-length"],
      [
        "Spans, feet, steps and pencils are natural units.",
        "Count how many fit along the thing.",
        "People's hands and feet are not the same size.",
      ],
      ["\\text{length} = \\text{count of units}"],
      "Put units end to end with no gaps or overlaps.",
    ),
    step(
      "Standard units: metres and centimetres",
      "Metres and cm",
      ["How many centimetres make one metre?", ["100", "10", "1000", "50"], "Pick the ruler below."],
      ["measure-length", "unit-ladder"],
      [
        "A ruler gives everyone the same answer.",
        "Small things: centimetres (cm).",
        "Long things: metres (m). 1 m = 100 cm.",
      ],
      ["1\\text{ m} = 100\\text{ cm}"],
      "Start measuring from 0 on the ruler, not from its edge.",
    ),
  ],
);

const P2_CAPACITY = lesson(
  "p2",
  17,
  "Capacity",
  "Fill a jug and see how much it holds.",
  "What capacity means, and comparing and ordering containers.",
  [
    step(
      "Meaning of capacity and measuring containers",
      "How much it holds",
      [
        "Capacity tells us:",
        ["How much a container holds", "How heavy it is", "How long it is", "Its colour"],
        "Pour water into the jug below.",
      ],
      ["fill-jug"],
      [
        "Capacity is how much a container can hold.",
        "We can count cups of water to fill it.",
        "A measuring jug shows it with lines.",
      ],
      ["\\text{capacity} = \\text{how much it holds}"],
      "Fill to the top line, no spills.",
    ),
    step(
      "Comparing and ordering containers",
      "Compare",
      [
        "A bucket and a cup: which holds more?",
        ["The bucket", "The cup", "They are the same", "Neither"],
        "Pour different amounts below.",
      ],
      ["fill-jug"],
      [
        "Fill one and pour it into the other.",
        "If it overflows, the first holds more.",
        "Order from holds least to holds most.",
      ],
      ["\\text{holds more} > \\text{holds less}"],
      "A tall thin bottle may hold less than a short wide bowl.",
    ),
  ],
);

const P2_FLAT = lesson(
  "p2",
  18,
  "Two-dimensional shapes",
  "Count sides and corners on squares, rectangles, triangles and circles.",
  "Naming flat shapes and counting their sides and corners.",
  [
    step(
      "Squares, rectangles, circles and triangles",
      "Names",
      ["A shape with 3 sides is a:", ["Triangle", "Square", "Circle", "Rectangle"], "Try each shape below."],
      ["shape-sides"],
      ["Triangle: 3 sides.", "Square and rectangle: 4 sides.", "Circle: round, no straight sides."],
      ["\\text{triangle: 3 sides}"],
      "A triangle can be thin or wide; it still has 3 sides.",
    ),
    step(
      "Counting sides and corners",
      "Count",
      ["How many corners does a triangle have?", ["3", "4", "2", "0"], "Count the dots on each shape."],
      ["shape-sides"],
      [
        "A corner is where two sides meet.",
        "Shapes with straight sides have as many corners as sides.",
        "A circle has no corners.",
      ],
      ["\\text{sides} = \\text{corners}"],
      "Touch each corner as you count so you don't miss one.",
    ),
  ],
);

const P2_AREA = lesson(
  "p2",
  19,
  "Area",
  "Cover shapes with squares and count them.",
  "Area by counting squares, and comparing areas.",
  [
    step(
      "Area by counting squares",
      "Count squares",
      [
        "Area tells us:",
        ["How much surface a shape covers", "How long its edge is", "How heavy it is", "How tall it is"],
        "Count the squares below.",
      ],
      ["count-squares"],
      ["Cover the shape with equal squares.", "Count all the squares.", "That number is the area."],
      ["\\text{area} = \\text{number of squares}"],
      "Don't count a square twice.",
    ),
    step(
      "Comparing areas",
      "Compare",
      [
        "Shape A covers 12 squares, shape B covers 9. Which is bigger?",
        ["A", "B", "They are equal", "Can't tell"],
        "Make the rectangle bigger and smaller.",
      ],
      ["count-squares"],
      ["Count the squares in each shape.", "More squares means a bigger area.", "Use the same size squares for both."],
      ["12 > 9"],
      "Different shapes can have the same area.",
    ),
  ],
);

const P2_SOLIDS = lesson(
  "p2",
  20,
  "Three-dimensional shapes",
  "Turn solids round and count their faces and edges.",
  "Cubes, cuboids and cylinders, and their faces and edges.",
  [
    step(
      "Cubes, cuboids and cylinders",
      "Names",
      ["A tin of milk is a:", ["Cylinder", "Cube", "Cuboid", "Cone"], "Pick each solid below."],
      ["solid-faces"],
      [
        "A cube has 6 equal square faces.",
        "A cuboid has 6 rectangle faces.",
        "A cylinder has 2 round faces and a curved side.",
      ],
      ["\\text{cube, cuboid, cylinder}"],
      "Name the shape from its faces.",
    ),
    step(
      "Faces and edges",
      "Faces, edges",
      ["How many edges does a cube have?", ["12", "6", "8", "4"], "Turn the cube and count."],
      ["solid-faces"],
      [
        "A face is a flat or curved surface.",
        "An edge is where two faces meet.",
        "Turn the solid to count the hidden ones.",
      ],
      ["\\text{cube: 6 faces, 12 edges}"],
      "Count the back edges too.",
    ),
  ],
);

// ---------- Primary 3 ----------

const P3_LENGTH = lesson(
  "p3",
  12,
  "Length",
  "Measure with spans, then with metres and centimetres, and add lengths.",
  "Non-standard units, metres and centimetres, and adding and subtracting lengths.",
  [
    step(
      "Measuring with non-standard units",
      "Spans",
      [
        "A desk measured in pencils is about 5 pencils. In spans it is about:",
        ["A different number", "Always 5", "0", "100"],
        "Measure in spans and pencils.",
      ],
      ["measure-length"],
      ["Spans, steps and pencils can measure length.", "Count how many fit.", "Answers change with the unit."],
      ["\\text{length} = \\text{count of units}"],
      "Give the unit with your answer: 5 pencils, not just 5.",
    ),
    step(
      "Metres and centimetres",
      "m and cm",
      ["2 m is how many centimetres?", ["200", "20", "2000", "102"], "Go down the length ladder."],
      ["measure-length", "unit-ladder"],
      ["Use cm for short things and m for long things.", "1 m = 100 cm.", "m to cm: × 100. cm to m: ÷ 100."],
      ["1\\text{ m} = 100\\text{ cm}"],
      "Write 1 m 30 cm as 130 cm before you calculate.",
    ),
    step(
      "Adding and subtracting lengths",
      "Add, subtract",
      [
        "3 m 40 cm + 1 m 80 cm =",
        ["5 m 20 cm", "4 m 120 cm", "4 m 20 cm", "5 m 120 cm"],
        "Walk round the shape and add its sides.",
      ],
      ["perimeter-walk"],
      ["Put m under m and cm under cm.", "Add the cm first.", "100 cm or more: change 100 cm into 1 m."],
      ["100\\text{ cm} = 1\\text{ m}"],
      "When subtracting, borrow 1 m as 100 cm.",
    ),
  ],
);

const P3_PERIMETER = lesson(
  "p3",
  13,
  "Perimeter",
  "Walk round shapes and add up the sides.",
  "Perimeter of squares, rectangles, triangles and regular shapes, and real-life problems.",
  [
    step(
      "Perimeter of squares and rectangles",
      "Square, rectangle",
      [
        "A square has sides of 5 cm. Its perimeter is:",
        ["20 cm", "25 cm", "10 cm", "15 cm"],
        "Walk round the rectangle below.",
      ],
      ["perimeter-walk"],
      [
        "Perimeter is the distance all round the edge.",
        "Square: 4 equal sides, so 4 × side.",
        "Rectangle: length + width + length + width.",
      ],
      ["P = 4 \\times s", "P = 2 \\times (l + w)"],
      "Add all four sides, not just two.",
    ),
    step(
      "Perimeter of triangles and regular shapes",
      "Triangles",
      [
        "A triangle has sides 3, 4 and 5 cm. Perimeter:",
        ["12 cm", "60 cm", "7 cm", "9 cm"],
        "Walk round the triangle below.",
      ],
      ["perimeter-walk"],
      [
        "Add the three sides of a triangle.",
        "A regular shape has all sides equal.",
        "Regular: side × number of sides.",
      ],
      ["P = a + b + c", "P = n \\times s"],
      "Check every side has the same unit.",
    ),
    step(
      "Real-life problems on perimeter",
      "Real life",
      ["Fencing round a garden uses:", ["Perimeter", "Area", "Weight", "Capacity"], "Walk round the L-shaped garden."],
      ["perimeter-walk"],
      ["Fences, borders and laps are perimeter.", "Draw the shape and label the sides.", "Add all the sides."],
      ["\\text{fence} = \\text{perimeter}"],
      "Don't forget short sides in odd shapes.",
    ),
  ],
);

const P3_AREA = lesson(
  "p3",
  14,
  "Area",
  "Count unit squares, then find a quicker way.",
  "Area by counting unit squares, and area of squares and rectangles by formula.",
  [
    step(
      "Area by counting unit squares",
      "Count squares",
      [
        "A shape covers 8 unit squares. Its area is:",
        ["8 square units", "8 cm", "4 square units", "16 units"],
        "Count the squares below.",
      ],
      ["count-squares"],
      ["A unit square is 1 by 1.", "Count the squares that cover the shape.", "Two half squares make one whole."],
      ["\\text{area} = \\text{number of squares}"],
      "Area units are square units (cm²), not cm.",
    ),
    step(
      "Area of squares and rectangles by formula",
      "Formula",
      [
        "A rectangle is 5 squares long and 3 wide. Area:",
        ["15 squares", "8 squares", "16 squares", "53 squares"],
        "Change the length and width below.",
      ],
      ["count-squares"],
      ["One row has 'length' squares.", "There are 'width' rows.", "So area = length × width."],
      ["A = l \\times w", "A_{\\text{square}} = s \\times s"],
      "Perimeter adds; area multiplies.",
    ),
  ],
);

const P3_CAPACITY = lesson(
  "p3",
  17,
  "Capacity",
  "Pour water into a measuring jug and read the level.",
  "The litre, and measuring with a graduated cylinder.",
  [
    step(
      "The litre",
      "Litre",
      ["A big bottle of water often holds:", ["1 litre or more", "1 ml", "1 cm", "1 kg"], "Fill the jug to the top."],
      ["fill-jug"],
      ["We measure capacity in litres (l).", "Small amounts are millilitres (ml).", "1 litre = 1000 ml."],
      ["1\\text{ l} = 1000\\text{ ml}"],
      "Half a litre is 500 ml.",
    ),
    step(
      "Measuring with a graduated cylinder",
      "Read the scale",
      [
        "The marks on a measuring jug are 100 ml apart. Water is 3 marks up. It holds:",
        ["300 ml", "3 ml", "30 ml", "3 l"],
        "Pour and read the scale.",
      ],
      ["fill-jug"],
      [
        "A graduated cylinder has lines (graduations).",
        "Find what each small step means.",
        "Read the line at the top of the water at eye level.",
      ],
      ["\\text{reading} = \\text{marks} \\times \\text{step}"],
      "Bend down: read at eye level, not from above.",
    ),
  ],
);

const P3_SYMMETRY = lesson(
  "p3",
  18,
  "Symmetry and shapes",
  "Fold shapes and see when the halves match.",
  "Lines of symmetry, properties of squares, rectangles and triangles, curves and straight lines.",
  [
    step(
      "Lines of symmetry",
      "Fold lines",
      ["How many lines of symmetry does a square have?", ["4", "2", "1", "0"], "Show more fold lines below."],
      ["symmetry"],
      [
        "A line of symmetry is a fold line.",
        "Fold along it and the halves match exactly.",
        "Some shapes have many, some have none.",
      ],
      ["\\text{square: 4 lines}", "\\text{rectangle: 2 lines}"],
      "The diagonal of a rectangle is NOT a line of symmetry.",
    ),
    step(
      "Properties of squares, rectangles and triangles",
      "Properties",
      ["A rectangle's opposite sides are:", ["Equal", "Different", "Curved", "Missing"], "Try each shape below."],
      ["shape-sides", "triangle-types"],
      [
        "Square: 4 equal sides, 4 square corners.",
        "Rectangle: opposite sides equal, 4 square corners.",
        "Triangle: 3 sides, 3 corners.",
      ],
      ["\\text{square corner} = 90^\\circ"],
      "A square is also a rectangle.",
    ),
    step(
      "Curves and straight lines",
      "Curves",
      [
        "A circle is made of a:",
        ["Curved line", "Straight line", "Zig-zag line", "Dotted line"],
        "Pick the circle below.",
      ],
      ["shape-sides"],
      [
        "A straight line goes in one direction.",
        "A curved line bends.",
        "Shapes can have straight sides, curved sides or both.",
      ],
      ["\\text{circle: one curved line}"],
      "Use a ruler for straight lines and a compass for circles.",
    ),
  ],
);

export const PRIMARY_LESSONS_1: readonly Lesson[] = [
  P1_LENGTH,
  P1_SOLIDS,
  P1_FLAT,
  P2_LENGTH,
  P2_CAPACITY,
  P2_FLAT,
  P2_AREA,
  P2_SOLIDS,
  P3_LENGTH,
  P3_PERIMETER,
  P3_AREA,
  P3_CAPACITY,
  P3_SYMMETRY,
];
