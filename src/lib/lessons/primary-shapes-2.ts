// src/lib/lessons/primary-shapes-2.ts
// "See it first" lessons for Primary 4–6 shapes and measures (length,
// perimeter, area, capacity, volume, plane and solid shapes, angles, bearings,
// polygons, scale drawing), one step per syllabus section in book order.
import type { Lesson } from "./types";
import { lesson, step } from "./primary-shapes-1";

// ---------- Primary 4 ----------

const P4_LENGTH = lesson(
  "p4",
  16,
  "Length",
  "Guess a length, then measure it, and add lengths in metres and centimetres.",
  "Estimating, comparing and adding and subtracting lengths.",
  [
    step(
      "Estimating length",
      "Estimate",
      [
        "A classroom door is about how tall?",
        ["2 m", "2 cm", "20 m", "200 m"],
        "Guess the stick's length, then measure it.",
      ],
      ["measure-length"],
      [
        "An estimate is a sensible guess.",
        "Use a body measure you know, e.g. your span is about 15 cm.",
        "Then measure to check.",
      ],
      ["\\text{span} \\approx 15\\text{ cm}"],
      "An estimate should be close, not exact.",
    ),
    step(
      "Comparing measurements",
      "Compare",
      [
        "Which is longer: 1 m 5 cm or 150 cm?",
        ["150 cm", "1 m 5 cm", "They are equal", "Can't tell"],
        "Go down the length ladder.",
      ],
      ["unit-ladder"],
      ["Change both lengths to the same unit.", "1 m 5 cm = 105 cm.", "Then compare the numbers."],
      ["1\\text{ m} = 100\\text{ cm}", "1\\text{ km} = 1000\\text{ m}"],
      "1 m 5 cm is 105 cm, not 150 cm.",
    ),
    step(
      "Adding and subtracting lengths",
      "Add, subtract",
      [
        "2 km 600 m + 1 km 700 m =",
        ["4 km 300 m", "3 km 1300 m", "3 km 300 m", "4 km 1300 m"],
        "Walk round the shape and add its sides.",
      ],
      ["perimeter-walk"],
      ["Line up km under km and m under m.", "Add the small units first.", "1000 m or more: carry 1 km."],
      ["1000\\text{ m} = 1\\text{ km}"],
      "Borrow 1 km as 1000 m when subtracting.",
    ),
  ],
);

const P4_SQUARES_RECTANGLES = lesson(
  "p4",
  18,
  "Squares and rectangles",
  "Walk round a rectangle for its perimeter, then fill it with squares for its area.",
  "Perimeter and area of squares and rectangles.",
  [
    step(
      "Perimeter of squares and rectangles",
      "Perimeter",
      [
        "A rectangle is 6 m by 3 m. Its perimeter is:",
        ["18 m", "9 m", "18 m²", "36 m"],
        "Walk round the rectangle below.",
      ],
      ["perimeter-walk"],
      ["Perimeter: distance all round.", "Rectangle: 2 lengths + 2 widths.", "Square: 4 × side."],
      ["P = 2(l + w)", "P = 4s"],
      "Perimeter is in m or cm, not m².",
    ),
    step(
      "Area of squares and rectangles",
      "Area",
      ["A rectangle is 6 m by 3 m. Its area is:", ["18 m²", "9 m²", "18 m", "36 m²"], "Count the squares below."],
      ["count-squares"],
      ["Area: how many unit squares fit inside.", "One row × number of rows.", "Rectangle: l × w. Square: s × s."],
      ["A = l \\times w", "A = s^2"],
      "Area is in square units: cm², m².",
    ),
  ],
);

const P4_CAPACITY = lesson(
  "p4",
  20,
  "Capacity",
  "Fill a measuring jug and change between litres and millilitres.",
  "Litres and millilitres, and adding, subtracting, multiplying and dividing capacities.",
  [
    step(
      "Litres and millilitres",
      "l and ml",
      ["How many millilitres make 1 litre?", ["1000", "100", "10", "500"], "Fill the jug to 1 litre."],
      ["fill-jug"],
      [
        "Litres (l) for big amounts, millilitres (ml) for small.",
        "1 l = 1000 ml.",
        "l to ml: × 1000. ml to l: ÷ 1000.",
      ],
      ["1\\text{ l} = 1000\\text{ ml}"],
      "2 l 50 ml is 2050 ml, not 250 ml.",
    ),
    step(
      "Adding and subtracting in litres",
      "Add, subtract",
      [
        "1 l 600 ml + 700 ml =",
        ["2 l 300 ml", "1 l 1300 ml", "2 l 1300 ml", "1 l 300 ml"],
        "Pour 600 ml, then add more.",
      ],
      ["fill-jug"],
      ["Line up l under l and ml under ml.", "Add the ml first.", "1000 ml or more: carry 1 l."],
      ["1000\\text{ ml} = 1\\text{ l}"],
      "Borrow 1 l as 1000 ml when subtracting.",
    ),
    step(
      "Multiplication and division in litres",
      "Times, share",
      ["4 cups of 250 ml fill:", ["1 litre", "250 ml", "4 litres", "100 ml"], "Pour 250 ml four times."],
      ["fill-jug"],
      [
        "Multiply: change to ml, multiply, change back.",
        "Divide: change to ml, share, change back.",
        "Check the answer is sensible.",
      ],
      ["4 \\times 250\\text{ ml} = 1000\\text{ ml} = 1\\text{ l}"],
      "Change everything to ml first.",
    ),
  ],
);

const P4_PLANE = lesson(
  "p4",
  21,
  "Plane shapes",
  "Fold shapes, see level and upright lines, and turn a compass.",
  "Symmetry of plane shapes, horizontal and vertical lines, and cardinal points.",
  [
    step(
      "Symmetry of plane shapes",
      "Symmetry",
      [
        "How many lines of symmetry does an equilateral triangle have?",
        ["3", "1", "0", "6"],
        "Show the fold lines below.",
      ],
      ["symmetry"],
      [
        "Fold along a line of symmetry and the halves match.",
        "Square: 4. Rectangle: 2. Equilateral triangle: 3.",
        "A circle has very many.",
      ],
      ["\\text{square: 4},\\ \\text{rectangle: 2}"],
      "Test by imagining folding the paper.",
    ),
    step(
      "Horizontal and vertical lines",
      "Level, upright",
      [
        "The edge of a table top is:",
        ["Horizontal", "Vertical", "Curved", "Slanting"],
        "Look at the level and upright lines below.",
      ],
      ["elevation"],
      [
        "Horizontal lines are level, like the ground.",
        "Vertical lines go straight up, like a pole.",
        "They meet at a right angle.",
      ],
      ["\\text{horizontal} \\perp \\text{vertical}"],
      "A slope is neither horizontal nor vertical.",
    ),
    step(
      "Cardinal points",
      "N, E, S, W",
      ["The sun rises in the:", ["East", "West", "North", "South"], "Turn the compass needle below."],
      ["compass"],
      [
        "The four cardinal points are North, East, South, West.",
        "Going clockwise: N, E, S, W.",
        "Between them: NE, SE, SW, NW.",
      ],
      ["N \\to E \\to S \\to W"],
      "Never Eat Soggy Wheat helps you remember the order.",
    ),
  ],
);

const P4_SOLIDS = lesson(
  "p4",
  22,
  "Three-dimensional shapes",
  "Turn solids round and count faces, edges and corners.",
  "Faces, edges and vertices of solids, and solids around us.",
  [
    step(
      "Faces, edges and vertices of solids",
      "F, E, V",
      ["How many vertices (corners) does a cuboid have?", ["8", "6", "12", "4"], "Turn each solid below."],
      ["solid-faces"],
      ["Face: a flat or curved surface.", "Edge: where two faces meet.", "Vertex: a corner where edges meet."],
      ["\\text{cuboid: } F = 6,\\ E = 12,\\ V = 8"],
      "Count the hidden back faces and edges.",
    ),
    step(
      "Solids in our environment",
      "Around us",
      ["A party hat is a:", ["Cone", "Cylinder", "Cube", "Pyramid"], "Pick the cone below."],
      ["solid-faces"],
      ["Boxes: cuboids. Dice: cubes.", "Tins: cylinders. Funnels: cones.", "Roof tops: prisms or pyramids."],
      ["\\text{dice} \\to \\text{cube}"],
      "Name the solid from its faces, not its size.",
    ),
  ],
);

// ---------- Primary 5 ----------

const P5_PERIMETER = lesson(
  "p5",
  16,
  "Perimeter",
  "Walk round regular and odd-shaped figures and add the sides.",
  "Perimeter of regular and irregular plane shapes.",
  [
    step(
      "Perimeter of regular plane shapes",
      "Regular",
      [
        "A regular hexagon has sides of 4 cm. Its perimeter:",
        ["24 cm", "10 cm", "16 cm", "48 cm"],
        "Walk round the shapes below.",
      ],
      ["perimeter-walk", "circle-roll"],
      [
        "A regular shape has all sides equal.",
        "Perimeter = number of sides × side.",
        "A circle's perimeter (circumference) is about 3.14 × diameter.",
      ],
      ["P = n \\times s", "C = \\pi d"],
      "Count the sides carefully: a hexagon has 6.",
    ),
    step(
      "Perimeter of irregular plane shapes",
      "Irregular",
      [
        "To find the perimeter of an L-shape you:",
        ["Add every side", "Multiply two sides", "Add two sides", "Count squares"],
        "Walk round the L-shape below.",
      ],
      ["perimeter-walk"],
      ["Write every side's length on the shape.", "Work out any missing sides from the others.", "Add them all."],
      ["P = a + b + c + \\dots"],
      "Missing sides: total length minus the parts you know.",
    ),
  ],
);

const P5_AREA = lesson(
  "p5",
  17,
  "Area",
  "Count squares, then use length × width, and cut a rectangle in half.",
  "Area of regular and irregular shapes and of a right-angled triangle.",
  [
    step(
      "Area of regular shapes",
      "Rectangles",
      ["A square has side 7 cm. Its area:", ["49 cm²", "28 cm²", "14 cm²", "49 cm"], "Change the rectangle below."],
      ["count-squares"],
      ["Area counts unit squares.", "Rectangle: length × width.", "Square: side × side."],
      ["A = l \\times w", "A = s^2"],
      "Area units are squared: cm², m².",
    ),
    step(
      "Area of irregular shapes",
      "Odd shapes",
      [
        "An L-shape can be split into:",
        ["Two rectangles", "One circle", "Three triangles only", "Nothing"],
        "Pick the L-shape below.",
      ],
      ["count-squares", "area-shapes"],
      ["Split the shape into rectangles.", "Find each area.", "Add them up."],
      ["A = A_1 + A_2"],
      "Make sure the pieces don't overlap.",
    ),
    step(
      "Area of a right-angled triangle",
      "Triangle",
      [
        "A right-angled triangle is half of a:",
        ["Rectangle", "Circle", "Cube", "Line"],
        "Pick the triangle and count.",
      ],
      ["count-squares"],
      [
        "Two equal right-angled triangles make a rectangle.",
        "So the triangle is half the rectangle.",
        "Area = ½ × base × height.",
      ],
      ["A = \\tfrac12 \\times b \\times h"],
      "Use the two sides that meet at the square corner.",
    ),
  ],
);

const P5_VOLUME = lesson(
  "p5",
  18,
  "Volume and capacity",
  "Fill a box with unit cubes and see how cm³ and litres match.",
  "Volume with unit cubes, cubes and cuboids by formula, and litres and cubic centimetres.",
  [
    step(
      "Volume using unit cubes",
      "Unit cubes",
      [
        "Volume tells us:",
        ["How much space a solid takes up", "How long it is", "Its area", "Its weight"],
        "Fill the box with cubes below.",
      ],
      ["cube-fill"],
      ["Volume is the space inside a solid.", "Count the unit cubes that fill it.", "Each unit cube is 1 cm³."],
      ["\\text{volume} = \\text{number of cubes}"],
      "Count the hidden cubes inside too.",
    ),
    step(
      "Volume of cubes and cuboids by formula",
      "Formula",
      [
        "A box 4 cm by 3 cm by 2 cm holds how many 1 cm cubes?",
        ["24", "9", "12", "14"],
        "Fill the box layer by layer.",
      ],
      ["cube-fill"],
      ["One layer holds length × width cubes.", "There are 'height' layers.", "Volume = l × w × h."],
      ["V = l \\times w \\times h", "V_{\\text{cube}} = s^3"],
      "Volume units are cubed: cm³, m³.",
    ),
    step(
      "Litres and cubic centimetres",
      "l and cm³",
      ["1 litre is how many cm³?", ["1000", "100", "10", "1"], "Fill the jug to 1 litre."],
      ["fill-jug", "unit-ladder"],
      ["1 ml of water fills 1 cm³.", "So 1 litre = 1000 cm³.", "A 10 cm cube holds exactly 1 litre."],
      ["1\\text{ l} = 1000\\text{ cm}^3"],
      "Divide cm³ by 1000 to get litres.",
    ),
  ],
);

const P5_LINES = lesson(
  "p5",
  21,
  "Lines, angles and bearings",
  "Tilt lines, turn angles and spin a compass.",
  "Parallel and perpendicular lines, complementary and supplementary angles, compass directions and bearings.",
  [
    step(
      "Parallel and perpendicular lines",
      "Lines",
      [
        "Lines that meet at a square corner are:",
        ["Perpendicular", "Parallel", "Curved", "Equal"],
        "Tilt the cutting line below.",
      ],
      ["parallel-angles"],
      [
        "Parallel lines never meet, like rail tracks.",
        "Perpendicular lines meet at 90°.",
        "Arrows show parallel; a small square shows 90°.",
      ],
      ["AB \\parallel CD", "AB \\perp CD"],
      "Parallel lines can be slanting too.",
    ),
    step(
      "Complementary and supplementary angles",
      "Pairs",
      ["Two angles make 180°. They are:", ["Supplementary", "Complementary", "Equal", "Reflex"], "Turn the arm below."],
      ["angle-turn", "crossing-lines"],
      [
        "Complementary angles add up to 90°.",
        "Supplementary angles add up to 180°.",
        "Angles on a straight line are supplementary.",
      ],
      ["a + b = 90^\\circ", "a + b = 180^\\circ"],
      "C for Corner (90°), S for Straight (180°).",
    ),
    step(
      "Compass directions and bearings",
      "Bearings",
      ["Facing North, a quarter turn clockwise faces:", ["East", "West", "South", "North"], "Turn the compass below."],
      ["compass"],
      [
        "Directions: N, NE, E, SE, S, SW, W, NW.",
        "A bearing measures clockwise from North.",
        "East is 090°, South 180°, West 270°.",
      ],
      ["N = 000^\\circ,\\ E = 090^\\circ"],
      "Bearings always have three figures.",
    ),
  ],
);

const P5_PLANE = lesson(
  "p5",
  22,
  "Plane shapes",
  "Squash quadrilaterals and name the parts of a circle.",
  "Properties of the rhombus, square and rectangle, quadrilaterals, and parts of a circle.",
  [
    step(
      "Properties of rhombus, square and rectangle",
      "Properties",
      [
        "A rhombus has:",
        ["4 equal sides", "4 right angles always", "3 sides", "No equal sides"],
        "Squash the shapes below.",
      ],
      ["quad-family"],
      [
        "Rhombus: 4 equal sides, opposite sides parallel.",
        "Rectangle: 4 right angles, opposite sides equal.",
        "Square: both at once.",
      ],
      ["\\text{square} = \\text{rhombus} + \\text{right angles}"],
      "A rhombus leans; a square stands upright.",
    ),
    step(
      "Quadrilaterals",
      "4 sides",
      ["A quadrilateral has how many sides?", ["4", "3", "5", "6"], "Try each shape below."],
      ["quad-family"],
      [
        "Any flat shape with 4 straight sides.",
        "Square, rectangle, rhombus, parallelogram, kite, trapezium.",
        "Its angles add up to 360°.",
      ],
      ["\\text{angle sum} = 360^\\circ"],
      "A trapezium has just one pair of parallel sides.",
    ),
    step(
      "Parts of a circle",
      "Circle parts",
      [
        "The line across a circle through its centre is the:",
        ["Diameter", "Radius", "Corner", "Side"],
        "Pick the circle below.",
      ],
      ["shape-sides", "circle-roll"],
      [
        "Centre: the middle point.",
        "Radius: centre to edge. Diameter: edge to edge through the centre.",
        "Circumference: the distance round.",
      ],
      ["d = 2r", "C = \\pi d"],
      "The diameter is twice the radius.",
    ),
  ],
);

const P5_ANGLES = lesson(
  "p5",
  23,
  "Angles",
  "Turn an arm, read a protractor and fit angles on a line and in shapes.",
  "Types of angles, transversals and measuring, angles on a line and in shapes.",
  [
    step(
      "Types of angles",
      "Types",
      ["An angle less than 90° is:", ["Acute", "Obtuse", "Right", "Reflex"], "Turn the arm and read its name."],
      ["angle-turn"],
      [
        "Acute: less than 90°. Right: exactly 90°.",
        "Obtuse: between 90° and 180°. Straight: 180°.",
        "Reflex: more than 180°.",
      ],
      ["\\text{right angle} = 90^\\circ"],
      "Look at which side the angle arc is on.",
    ),
    step(
      "Transversal and measuring angles",
      "Measure",
      [
        "A line crossing two parallel lines is called a:",
        ["Transversal", "Diameter", "Radius", "Vertex"],
        "Tilt the cutting line below.",
      ],
      ["parallel-angles", "angle-turn"],
      [
        "A transversal cuts across two or more lines.",
        "Put the protractor's centre on the vertex.",
        "Read from 0° on the arm you start from.",
      ],
      ["\\text{corresponding angles are equal}"],
      "Use the scale that starts at 0 on your arm.",
    ),
    step(
      "Angles on a straight line and in shapes",
      "Line and shapes",
      ["Two angles on a straight line are 110° and:", ["70°", "90°", "250°", "110°"], "Turn the crossing line below."],
      ["crossing-lines", "triangle-sum"],
      [
        "Angles on a straight line add to 180°.",
        "Angles in a triangle add to 180°.",
        "Angles in a quadrilateral add to 360°.",
      ],
      ["\\text{line: } 180^\\circ", "\\text{triangle: } 180^\\circ", "\\text{quadrilateral: } 360^\\circ"],
      "Subtract the angles you know from the total.",
    ),
  ],
);

const P5_SOLIDS = lesson(
  "p5",
  24,
  "Three-dimensional shapes",
  "Turn cubes, cuboids, pyramids and prisms and count their parts.",
  "Cube, cuboid and pyramid, and square-based and triangular prisms.",
  [
    step(
      "Cube, cuboid and pyramid",
      "Cube to pyramid",
      ["A square-based pyramid has how many faces?", ["5", "4", "6", "8"], "Pick the pyramid below."],
      ["solid-faces"],
      [
        "Cube: 6 equal squares. Cuboid: 6 rectangles.",
        "Pyramid: a base and triangles meeting at a point.",
        "Square-based pyramid: 5 faces, 8 edges, 5 vertices.",
      ],
      ["F + V - E = 2"],
      "The base of a pyramid counts as a face.",
    ),
    step(
      "Square-based and triangular prisms",
      "Prisms",
      ["A triangular prism has how many faces?", ["5", "3", "6", "9"], "Pick the prism below and open the box net."],
      ["solid-faces", "box-net"],
      [
        "A prism has the same shape all along its length.",
        "Triangular prism: 2 triangles and 3 rectangles.",
        "A cuboid is a square- or rectangle-based prism.",
      ],
      ["\\text{triangular prism: } F = 5,\\ E = 9,\\ V = 6"],
      "Look at the end face to name a prism.",
    ),
  ],
);

const P5_MEASUREMENT = lesson(
  "p5",
  25,
  "Measurement",
  "Measure heights and distances, and change between mm, cm, m and km.",
  "Measuring height, changing units of height and distance, and measuring distances.",
  [
    step(
      "Measuring height",
      "Height",
      [
        "To measure your height you stand:",
        ["Straight against a wall", "Bent over", "On a chair", "Lying sideways"],
        "Measure the stick with a ruler below.",
      ],
      ["measure-length"],
      [
        "Height is length going up.",
        "Stand straight, heels to the wall.",
        "Read from the floor (0) to the top of the head.",
      ],
      ["\\text{height in m and cm}"],
      "Start from 0, not from the end of the tape.",
    ),
    step(
      "Changing units of height and distance",
      "Change units",
      ["1.5 m in centimetres is:", ["150 cm", "15 cm", "1500 cm", "105 cm"], "Go down the length ladder."],
      ["unit-ladder"],
      ["km → m: × 1000. m → cm: × 100. cm → mm: × 10.", "Smaller unit: multiply.", "Bigger unit: divide."],
      ["1\\text{ km} = 1000\\text{ m}", "1\\text{ m} = 100\\text{ cm}"],
      "Moving the decimal point: 1.5 m = 150 cm.",
    ),
    step(
      "Measuring distances",
      "Distance",
      [
        "A long road is best measured in:",
        ["Kilometres", "Millimetres", "Centimetres", "Litres"],
        "Roll the wheel below.",
      ],
      ["circle-roll", "unit-ladder"],
      [
        "Long distances use kilometres.",
        "A measuring wheel counts turns: each turn is its circumference.",
        "Distance = turns × circumference.",
      ],
      ["\\text{distance} = \\text{turns} \\times \\pi d"],
      "Give the unit with the answer.",
    ),
  ],
);

// ---------- Primary 6 ----------

const P6_SCALE = lesson(
  "p6",
  8,
  "Scale drawing",
  "Draw a room at different scales and read real distances off a map.",
  "Scale drawings of objects, and maps and real distances.",
  [
    step(
      "Scale drawing of objects",
      "Draw to scale",
      [
        "On a scale of 1 cm to 2 m, a 10 m room is drawn:",
        ["5 cm", "20 cm", "12 cm", "8 cm"],
        "Change the scale below.",
      ],
      ["scale-drawing"],
      [
        "A scale says what 1 cm on paper stands for.",
        "Divide each real length by the scale.",
        "The drawing has the same shape, just smaller.",
      ],
      ["\\text{drawing} = \\text{real} \\div \\text{scale}"],
      "Write the scale on your drawing.",
    ),
    step(
      "Maps and real distances",
      "Maps",
      [
        "A map scale is 1 cm : 10 km. Two towns are 3 cm apart. Real distance:",
        ["30 km", "13 km", "3 km", "300 km"],
        "Read lengths off the drawing below.",
      ],
      ["scale-drawing"],
      ["Measure the map distance with a ruler.", "Multiply by the scale.", "Give the answer in km."],
      ["\\text{real} = \\text{map} \\times \\text{scale}"],
      "Measure in a straight line unless the road bends.",
    ),
  ],
);

const P6_PERIMETER_AREA = lesson(
  "p6",
  16,
  "Perimeter and area",
  "Walk round shapes for perimeter and cover them with squares for area.",
  "Perimeter and area of regular and irregular shapes.",
  [
    step(
      "Perimeter of regular shapes",
      "Perimeter",
      [
        "A regular pentagon has sides of 6 cm. Perimeter:",
        ["30 cm", "11 cm", "36 cm", "25 cm"],
        "Walk round the shapes below.",
      ],
      ["perimeter-walk", "circle-roll"],
      ["Regular: all sides equal.", "Perimeter = number of sides × side.", "Circle: C = πd."],
      ["P = n \\times s", "C = \\pi d = 2\\pi r"],
      "Use π = 22/7 or 3.14 as the question says.",
    ),
    step(
      "Perimeter of irregular shapes",
      "Odd shapes",
      [
        "To find a missing side of an L-shape you:",
        ["Subtract from the full length", "Guess", "Multiply", "Count squares"],
        "Walk round the L-shape.",
      ],
      ["perimeter-walk"],
      ["Label every side.", "Missing side = whole length − known part.", "Add all sides."],
      ["P = \\text{sum of all sides}"],
      "Count each side once.",
    ),
    step(
      "Area of regular shapes",
      "Area",
      ["A rectangle is 8 m by 5 m. Area:", ["40 m²", "26 m²", "13 m²", "40 m"], "Cut and slide the shapes below."],
      ["count-squares", "area-shapes"],
      [
        "Rectangle: l × w. Triangle: ½ × b × h.",
        "Parallelogram: b × h. Circle: πr².",
        "Cutting and sliding shows where each comes from.",
      ],
      ["A = lw", "A = \\tfrac12 bh", "A = \\pi r^2"],
      "Use the upright height, not the slanting side.",
    ),
    step(
      "Area of irregular shapes",
      "Odd shapes",
      [
        "An irregular shape's area is found by:",
        ["Splitting it into known shapes", "Adding its sides", "Guessing", "Measuring its weight"],
        "Pick the L-shape below.",
      ],
      ["count-squares"],
      ["Split into rectangles and triangles.", "Find each area.", "Add them, or subtract a hole."],
      ["A = A_1 + A_2 - A_{\\text{hole}}"],
      "Check the pieces cover the shape exactly once.",
    ),
  ],
);

const P6_ANGLES = lesson(
  "p6",
  19,
  "Angles, lines and bearings",
  "Turn arms and lines, and steer by compass bearings.",
  "Types of angles, angles on a line, at a point and in shapes, and compass bearings.",
  [
    step(
      "Types of angles",
      "Types",
      ["An angle of 200° is:", ["Reflex", "Obtuse", "Acute", "Right"], "Turn the arm past 180°."],
      ["angle-turn"],
      ["Acute < 90°, right = 90°, obtuse between 90° and 180°.", "Straight = 180°.", "Reflex: between 180° and 360°."],
      ["\\text{full turn} = 360^\\circ"],
      "A reflex angle is the big outside angle.",
    ),
    step(
      "Angles on a line, at a point and in shapes",
      "Rules",
      ["Angles at a point add up to:", ["360°", "180°", "90°", "270°"], "Turn the crossing line below."],
      ["crossing-lines", "triangle-sum"],
      [
        "On a straight line: 180°. At a point: 360°.",
        "Vertically opposite angles are equal.",
        "Triangle: 180°. Quadrilateral: 360°.",
      ],
      ["\\text{line: } 180^\\circ", "\\text{point: } 360^\\circ"],
      "Write the reason next to each angle you find.",
    ),
    step(
      "Compass directions and bearings",
      "Bearings",
      ["The bearing of South-West is:", ["225°", "135°", "045°", "315°"], "Turn the compass needle below."],
      ["compass", "journey"],
      [
        "Bearings are measured clockwise from North.",
        "They have three figures: 045°, 225°.",
        "NE = 045°, SE = 135°, SW = 225°, NW = 315°.",
      ],
      ["\\text{bearing: clockwise from N}"],
      "Start from North every time.",
    ),
  ],
);

const P6_POLYGONS = lesson(
  "p6",
  20,
  "Polygons",
  "Change the number of sides and fold polygons for symmetry.",
  "Polygons up to the octagon, and lines of symmetry.",
  [
    step(
      "Polygons up to the octagon",
      "Names",
      [
        "A polygon with 8 sides is an:",
        ["Octagon", "Hexagon", "Pentagon", "Heptagon"],
        "Change the number of sides below.",
      ],
      ["polygon-angles"],
      [
        "3 triangle, 4 quadrilateral, 5 pentagon.",
        "6 hexagon, 7 heptagon, 8 octagon.",
        "Regular: all sides and angles equal.",
      ],
      ["\\text{angle sum} = (n - 2) \\times 180^\\circ"],
      "Oct means 8 (like an octopus's arms).",
    ),
    step(
      "Lines of symmetry",
      "Symmetry",
      [
        "A regular hexagon has how many lines of symmetry?",
        ["6", "3", "2", "1"],
        "Pick the hexagon and show all the fold lines.",
      ],
      ["symmetry"],
      [
        "Fold along a line of symmetry: the halves match.",
        "A regular polygon has as many lines as sides.",
        "Irregular shapes may have one or none.",
      ],
      ["\\text{regular } n\\text{-gon: } n \\text{ lines}"],
      "Check both kinds of line: corner to corner and side to side.",
    ),
  ],
);

const P6_VOLUME = lesson(
  "p6",
  22,
  "Volume and capacity",
  "Fill boxes with cubes, stack coins into cylinders, and pour cones.",
  "Volume of cuboids, cylinders, cones and prisms, and litres and centilitres.",
  [
    step(
      "Volume of cubes and cuboids",
      "Cuboids",
      ["A cube of side 3 cm has volume:", ["27 cm³", "9 cm³", "18 cm³", "12 cm³"], "Fill the box below."],
      ["cube-fill"],
      ["One layer: l × w cubes.", "h layers.", "V = l × w × h."],
      ["V = lwh", "V = s^3"],
      "All lengths in the same unit.",
    ),
    step(
      "Volume of cylinders and cones",
      "Cylinders, cones",
      [
        "A cone holds what part of a cylinder with the same base and height?",
        ["One third", "One half", "The same", "Two times"],
        "Stack coins, then pour cones.",
      ],
      ["coin-stack", "pour"],
      ["A cylinder is a stack of circles: πr² × h.", "Three cones fill one cylinder.", "So a cone is ⅓πr²h."],
      ["V = \\pi r^2 h", "V = \\tfrac13 \\pi r^2 h"],
      "Use the radius, not the diameter.",
    ),
    step(
      "Volume of prisms",
      "Prisms",
      [
        "Volume of a prism =",
        ["End area × length", "Length + width", "Perimeter × length", "Side × 3"],
        "Stack the slices below.",
      ],
      ["coin-stack"],
      ["A prism has the same end shape all along.", "Find the area of the end.", "Multiply by the length."],
      ["V = A \\times l"],
      "For a triangular end, area = ½ × base × height.",
    ),
    step(
      "Litres and centilitres",
      "l and cl",
      ["1 litre is how many centilitres?", ["100", "1000", "10", "50"], "Fill the jug and read the level."],
      ["fill-jug"],
      ["1 l = 100 cl = 1000 ml.", "1 cl = 10 ml.", "1 l fills 1000 cm³."],
      ["1\\text{ l} = 100\\text{ cl} = 1000\\text{ ml}"],
      "Centi means hundredth, milli means thousandth.",
    ),
  ],
);

export const PRIMARY_LESSONS_2: readonly Lesson[] = [
  P4_LENGTH,
  P4_SQUARES_RECTANGLES,
  P4_CAPACITY,
  P4_PLANE,
  P4_SOLIDS,
  P5_PERIMETER,
  P5_AREA,
  P5_VOLUME,
  P5_LINES,
  P5_PLANE,
  P5_ANGLES,
  P5_SOLIDS,
  P5_MEASUREMENT,
  P6_SCALE,
  P6_PERIMETER_AREA,
  P6_ANGLES,
  P6_POLYGONS,
  P6_VOLUME,
];
