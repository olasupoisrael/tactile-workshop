// src/lib/lessons/jss2-shapes.ts
// "See it first" lessons for New Concept Mathematics JSS 2, Chapters 13–20
// (graphs, plane shapes, scale drawing, angles in polygons, elevation and
// depression, bearings, Pythagoras, constructions). One step per textbook section.
import type { Lesson } from "./types";

export const JSS2_GRAPHS_LESSON: Lesson = {
  id: "jss2-graphs",
  title: "Graphs",
  chapterLabel: "JSS 2 · Chapter 13",
  intro: "Plot points, draw a line from a table, follow a journey and convert units by reading a graph.",
  blurb: "Coordinates, straight-line graphs from tables, distance-time graphs and conversion graphs.",
  level: "jss2",
  track: "core",
  chapter: 13,
  steps: [
    {
      section: "Cartesian plane and coordinates",
      short: "Coordinates",
      think: {
        q: "To plot (3, 2), you go:",
        options: ["3 across, then 2 up", "3 up, then 2 across", "2 across, then 3 up", "5 across"],
        answer: 0,
        after: "Move P round the grid below.",
      },
      visuals: ["coord-plane"],
      why: [
        "The x-axis goes across and the y-axis goes up. They cross at the origin (0, 0).",
        "A point (x, y): go x across first, then y up.",
        "Negative numbers go left or down.",
      ],
      formulas: ["(x, y) = (\\text{across}, \\text{up})"],
      watch: "Across first, then up: (3, 2) and (2, 3) are different points.",
    },
    {
      section: "Tables of values and linear graphs",
      short: "Line from a table",
      think: {
        q: "For y = x + 1, what is y when x = 2?",
        options: ["3", "2", "1", "4"],
        answer: 0,
        after: "Change the line below and watch its table.",
      },
      visuals: ["line-plot"],
      why: [
        "Pick some x values and work out y for each one.",
        "Plot each (x, y) pair.",
        "For a linear rule the points lie on a straight line: join them with a ruler.",
      ],
      formulas: ["y = mx + c"],
      watch: "Choose a sensible scale so the line fills the graph paper, and label both axes.",
    },
    {
      section: "Distance-time graphs",
      short: "Journeys",
      think: {
        q: "On a distance-time graph, a flat (level) part means:",
        options: ["Stopped", "Going fast", "Going back", "Speeding up"],
        answer: 0,
        after: "Follow the trip below.",
      },
      visuals: ["distance-time"],
      why: [
        "Time goes across, distance from the start goes up.",
        "The steepness of the line is the speed.",
        "Flat means resting; a line coming down means returning.",
      ],
      formulas: ["\\text{speed} = \\dfrac{\\text{distance}}{\\text{time}}"],
      watch: "Read the scale on each axis carefully: one square may be 2 km or 15 minutes.",
    },
    {
      section: "Conversion graphs",
      short: "Convert",
      think: {
        q: "8 km is 5 miles. About how many miles is 40 km?",
        options: ["25", "50", "64", "20"],
        answer: 0,
        after: "Read the graph below.",
      },
      visuals: ["conversion-graph"],
      why: [
        "When one unit is a fixed multiple of another, the graph is a straight line through (0, 0).",
        "Plot one known pair and join it to the origin.",
        "Go up from one scale to the line, then across to the other.",
      ],
      formulas: ["\\text{miles} = \\text{km} \\times \\tfrac58"],
      watch: "Draw the dashed reading lines on your graph so the examiner can see your reading.",
    },
  ],
};

export const JSS2_PLANE_SHAPES_LESSON: Lesson = {
  id: "jss2-plane-shapes",
  title: "Plane shapes",
  chapterLabel: "JSS 2 · Chapter 14",
  intro: "Bend triangles, squash quadrilaterals and fit tiles round a point.",
  blurb: "Triangle and quadrilateral properties, how shapes are related, and which tiles cover a floor.",
  level: "jss2",
  track: "core",
  chapter: 14,
  steps: [
    {
      section: "Triangles: types and properties",
      short: "Triangles",
      think: {
        q: "A triangle has two equal sides. Its two base angles are:",
        options: ["Equal", "Both 90°", "Different", "Both 45°"],
        answer: 0,
        after: "Move the top corner C below.",
      },
      visuals: ["triangle-types"],
      why: [
        "By sides: equilateral (3 equal), isosceles (2 equal), scalene (none).",
        "By angles: acute, right-angled, obtuse-angled.",
        "Equal sides face equal angles.",
      ],
      formulas: ["\\text{angle sum} = 180^\\circ", "\\text{equilateral: each angle } 60^\\circ"],
      watch: "A right-angled triangle can also be isosceles (45°, 45°, 90°).",
    },
    {
      section: "Quadrilaterals: properties",
      short: "Quadrilaterals",
      think: {
        q: "Which quadrilateral has diagonals that cross at 90° and all sides equal?",
        options: ["Rhombus", "Rectangle", "Trapezium", "Kite"],
        answer: 0,
        after: "Try each shape below.",
      },
      visuals: ["quad-family"],
      why: [
        "Look at sides (equal? parallel?), angles, and diagonals.",
        "Rectangle diagonals are equal; rhombus diagonals cross at 90°.",
        "A kite has two pairs of equal sides next to each other.",
      ],
      formulas: ["\\text{angle sum} = 360^\\circ"],
      watch: "A trapezium has only ONE pair of parallel sides.",
    },
    {
      section: "Similarities, differences and connections between shapes",
      short: "Shape family",
      think: {
        q: "Every square is also a:",
        options: ["Rectangle", "Kite only", "Trapezium only", "Triangle"],
        answer: 0,
        after: "Squash a square below and see what it turns into.",
      },
      visuals: ["quad-family"],
      why: [
        "Shapes form a family: a square is a special rectangle and a special rhombus.",
        "Both rectangles and rhombuses are special parallelograms.",
        "List what is the same and what is different to compare two shapes.",
      ],
      formulas: ["\\text{square} \\subset \\text{rectangle} \\subset \\text{parallelogram}"],
      watch: "A rectangle is not always a square: its sides need not all be equal.",
    },
    {
      section: "Patterns with plane shapes",
      short: "Tiling",
      think: {
        q: "Regular hexagons cover a floor with no gaps because 3 corners of 120° make:",
        options: ["360°", "180°", "270°", "300°"],
        answer: 0,
        after: "Try each tile below.",
      },
      visuals: ["tessellate"],
      why: [
        "A tiling (tessellation) covers a surface with no gaps or overlaps.",
        "At each point the corners must add up to 360°.",
        "Equilateral triangles, squares and regular hexagons work; regular pentagons don't.",
      ],
      formulas: ["\\text{corners round a point} = 360^\\circ"],
      watch: "Check the corner angle divides 360 exactly before saying a shape tiles.",
    },
  ],
};

export const JSS2_SCALE_LESSON: Lesson = {
  id: "jss2-scale-drawing",
  title: "Scale drawing",
  chapterLabel: "JSS 2 · Chapter 15",
  intro: "Draw a room on squared paper at different scales and watch every length shrink by the same number.",
  blurb: "Scales and scale factors, making and reading scale drawings, and maps.",
  level: "jss2",
  track: "core",
  chapter: 15,
  steps: [
    {
      section: "Scales and scale factors",
      short: "Scale",
      think: {
        q: "On a scale of 1 cm to 2 m, a 12 m wall is drawn:",
        options: ["6 cm", "24 cm", "12 cm", "2 cm"],
        answer: 0,
        after: "Change the scale below.",
      },
      visuals: ["scale-drawing"],
      why: [
        "A scale says how much real length 1 unit on paper stands for.",
        "1 cm : 2 m means 1 cm : 200 cm, i.e. the ratio 1 : 200.",
        "Every real length is divided by the same number.",
      ],
      formulas: ["\\text{drawing} = \\dfrac{\\text{real}}{\\text{scale}}", "1\\text{ cm} : 2\\text{ m} = 1 : 200"],
      watch: "Change both sides of a ratio scale to the same unit first.",
    },
    {
      section: "Making and reading scale drawings",
      short: "Draw and read",
      think: {
        q: "On a 1 cm : 4 m plan a room measures 3 cm long. The real room is:",
        options: ["12 m", "7 m", "0.75 m", "3 m"],
        answer: 0,
        after: "Pick 1 cm : 4 m below.",
      },
      visuals: ["scale-drawing"],
      why: [
        "To make a drawing: real ÷ scale gives each paper length.",
        "To read a drawing: paper length × scale gives the real length.",
        "Angles stay the same; only lengths change.",
      ],
      formulas: ["\\text{real} = \\text{drawing} \\times \\text{scale}"],
      watch: "Measure carefully to the nearest mm; a small error grows when multiplied back.",
    },
    {
      section: "Maps and real-life applications",
      short: "Maps",
      think: {
        q: "A map uses 1 cm : 5 km. Two towns are 4 cm apart. Real distance:",
        options: ["20 km", "9 km", "1.25 km", "45 km"],
        answer: 0,
        after: "Try each scale below, then think of a map.",
      },
      visuals: ["scale-drawing"],
      why: [
        "Maps, building plans and models are all scale drawings.",
        "Map distance × scale = real distance.",
        "A ratio scale like 1 : 50 000 means 1 cm stands for 50 000 cm = 0.5 km.",
      ],
      formulas: ["1 : 50\\,000 \\Rightarrow 1\\text{ cm} = 0.5\\text{ km}"],
      watch: "100 000 cm = 1 km. Convert carefully to km.",
    },
  ],
};

export const JSS2_POLYGON_ANGLES_LESSON: Lesson = {
  id: "jss2-polygon-angles",
  title: "Angles in a polygon",
  chapterLabel: "JSS 2 · Chapter 16",
  intro: "Turn crossing lines, reshape triangles and add sides to polygons to see where every angle rule comes from.",
  blurb:
    "Angles on a line and at a point, the triangle and quadrilateral sums, and interior and exterior angles of polygons.",
  level: "jss2",
  track: "core",
  chapter: 16,
  steps: [
    {
      section: "Angles on a line, at a point and vertically opposite",
      short: "Line and point",
      think: {
        q: "Angles on a straight line add up to:",
        options: ["180°", "90°", "360°", "100°"],
        answer: 0,
        after: "Turn the line below.",
      },
      visuals: ["crossing-lines"],
      why: [
        "A straight line is a half turn: 180°.",
        "Going all the way round a point is a full turn: 360°.",
        "Vertically opposite angles are equal.",
      ],
      formulas: ["a + b = 180^\\circ", "a + b + c + d = 360^\\circ"],
      watch: "Write the reason beside each angle you find.",
    },
    {
      section: "Angle sum of a triangle",
      short: "Triangle",
      think: {
        q: "Two angles of a triangle are 50° and 60°. The third is:",
        options: ["70°", "110°", "250°", "90°"],
        answer: 0,
        after: "Change the triangle below.",
      },
      visuals: ["triangle-sum"],
      why: [
        "Draw a line through the top corner parallel to the base.",
        "Alternate angles copy the two base angles up there.",
        "All three now sit on a straight line: 180°.",
      ],
      formulas: ["a + b + c = 180^\\circ", "\\text{exterior angle} = \\text{sum of two opposite interior angles}"],
      watch: "Subtract from 180°, not 360°.",
    },
    {
      section: "Angle sum of a quadrilateral",
      short: "Quadrilateral",
      think: {
        q: "A diagonal cuts a quadrilateral into how many triangles?",
        options: ["2", "3", "4", "1"],
        answer: 0,
        after: "Pick 4 sides below.",
      },
      visuals: ["polygon-angles"],
      why: [
        "One diagonal splits any quadrilateral into 2 triangles.",
        "Each triangle gives 180°.",
        "So the four angles add up to 360°.",
      ],
      formulas: ["a + b + c + d = 360^\\circ"],
      watch: "In a parallelogram, angles next to each other add to 180°.",
    },
    {
      section: "Interior and exterior angles of polygons",
      short: "Polygons",
      think: {
        q: "Walk round any polygon. When you get back, you have turned:",
        options: ["360°", "180°", "540°", "It depends"],
        answer: 0,
        after: "Change the number of sides below.",
      },
      visuals: ["polygon-angles"],
      why: [
        "From one corner, an n-sided polygon splits into (n − 2) triangles.",
        "So the interior angles add up to (n − 2) × 180°.",
        "The exterior angles (the turns) always add up to 360°.",
      ],
      formulas: [
        "\\text{interior sum} = (n - 2) \\times 180^\\circ",
        "\\text{regular: exterior} = \\dfrac{360^\\circ}{n}",
      ],
      watch: "Interior + exterior at one corner = 180°.",
    },
  ],
};

export const JSS2_ELEVATION_LESSON: Lesson = {
  id: "jss2-elevation",
  title: "Angles of elevation and depression",
  chapterLabel: "JSS 2 · Chapter 17",
  intro: "Look up at a tree and down from a cliff to see where each angle is measured from.",
  blurb:
    "Horizontal and vertical, angles of elevation and depression, why they are equal, and scale drawings for heights.",
  level: "jss2",
  track: "core",
  chapter: 17,
  steps: [
    {
      section: "Horizontal and vertical planes",
      short: "Level and upright",
      think: {
        q: "The surface of still water in a bowl is:",
        options: ["Horizontal", "Vertical", "Slanting", "Curved"],
        answer: 0,
        after: "Look at the level line and the upright line below.",
      },
      visuals: ["elevation"],
      why: [
        "Horizontal means level, like the ground or a table top.",
        "Vertical means straight up, like a hanging plumb line.",
        "Horizontal and vertical meet at 90°.",
      ],
      formulas: ["\\text{horizontal} \\perp \\text{vertical}"],
      watch: "A sloping road is neither horizontal nor vertical.",
    },
    {
      section: "Angles of elevation and depression",
      short: "Up and down",
      think: {
        q: "You look UP at the top of a tree. The angle is measured from:",
        options: ["The horizontal", "The vertical", "The tree", "The sky"],
        answer: 0,
        after: "Switch between looking up and looking down below.",
      },
      visuals: ["elevation"],
      why: [
        "Elevation: the angle you raise your eyes above the horizontal.",
        "Depression: the angle you lower your eyes below the horizontal.",
        "Both are measured from the horizontal, never from the vertical.",
      ],
      formulas: ["\\text{elevation: up from level}", "\\text{depression: down from level}"],
      watch: "For depression, draw the horizontal at the observer's eye at the top, not on the ground.",
    },
    {
      section: "Relationship between elevation and depression",
      short: "They match",
      think: {
        q: "From a cliff top the angle of depression of a boat is 30°. From the boat, the angle of elevation of the cliff top is:",
        options: ["30°", "60°", "90°", "150°"],
        answer: 0,
        after: "Look at the two horizontal lines below.",
      },
      visuals: ["elevation"],
      why: [
        "The horizontal at the top and the ground are parallel.",
        "The line of sight cuts both of them.",
        "So the two angles are alternate angles, and equal.",
      ],
      formulas: ["\\text{depression from A} = \\text{elevation from B}"],
      watch: "Mark the equal angles on your sketch before calculating.",
    },
    {
      section: "Heights and distances by scale drawing",
      short: "Scale drawing",
      think: {
        q: "You stand 40 m from a tower and the elevation is 35°. To find its height by drawing you need:",
        options: ["A scale and a protractor", "Only a ruler", "A compass only", "A calculator only"],
        answer: 0,
        after: "Change the angle below and see the height change.",
      },
      visuals: ["elevation", "scale-drawing"],
      why: [
        "Choose a scale, e.g. 1 cm : 10 m, and draw the ground distance.",
        "Use a protractor to draw the angle; draw the upright line.",
        "Measure the height on the drawing and multiply by the scale.",
      ],
      formulas: ["\\text{real height} = \\text{drawn height} \\times \\text{scale}"],
      watch: "Add the observer's eye height if the question gives it.",
    },
  ],
};

export const JSS2_BEARINGS_LESSON: Lesson = {
  id: "jss2-bearings",
  title: "Bearings and distances",
  chapterLabel: "JSS 2 · Chapter 18",
  intro: "Turn a compass needle and walk a journey leg by leg to see how bearings point the way.",
  blurb: "Cardinal points, three-figure bearings, drawing journeys to scale and simple surveying.",
  level: "jss2",
  track: "core",
  chapter: 18,
  steps: [
    {
      section: "Cardinal points",
      short: "N, E, S, W",
      think: {
        q: "Face North and turn clockwise through a right angle. You now face:",
        options: ["East", "West", "South", "North-west"],
        answer: 0,
        after: "Turn the needle below.",
      },
      visuals: ["compass"],
      why: [
        "The four cardinal points are North, East, South and West.",
        "Between them: NE, SE, SW, NW, each 45° from its neighbours.",
        "Clockwise from North: N, E, S, W.",
      ],
      formulas: ["N = 000^\\circ,\\ E = 090^\\circ", "S = 180^\\circ,\\ W = 270^\\circ"],
      watch: "On a map, North is up unless the map says otherwise.",
    },
    {
      section: "Bearings (three-figure bearings)",
      short: "Three figures",
      think: {
        q: "The bearing of East written with three figures is:",
        options: ["090°", "90°", "009°", "900°"],
        answer: 0,
        after: "Turn the needle below and read the bearing.",
      },
      visuals: ["compass"],
      why: [
        "A bearing is the angle turned clockwise from North.",
        "It always has three figures: 045°, not 45°.",
        "N 30° E as a compass bearing is 030° as a three-figure bearing.",
      ],
      formulas: ["\\text{bearing: clockwise from N}, 000^\\circ \\text{ to } 360^\\circ"],
      watch: "Measure from the North line at the point you are going FROM.",
    },
    {
      section: "Bearings and distances by scale drawing",
      short: "Journeys",
      think: {
        q: "A boat sails 5 km on 090°, then 5 km on 180°. It finishes:",
        options: ["South-east of the start", "North of the start", "Back at the start", "West of the start"],
        answer: 0,
        after: "Walk the journey below.",
      },
      visuals: ["journey"],
      why: [
        "Draw a North line at each stop.",
        "Measure the bearing with a protractor and draw the leg to scale.",
        "Measure the distance and bearing from start to end at the finish.",
      ],
      formulas: ["\\text{back bearing} = \\text{bearing} \\pm 180^\\circ"],
      watch: "Draw a new North line at every point, parallel to the first.",
    },
    {
      section: "Surveying",
      short: "Surveying",
      think: {
        q: "A surveyor maps a field by measuring:",
        options: ["Distances and bearings", "Only colours", "Only heights", "Only time"],
        answer: 0,
        after: "Walk the route below and see the shape it makes.",
      },
      visuals: ["journey"],
      why: [
        "Walk round the field, measuring each side and its bearing.",
        "Draw the sides to scale, one after another.",
        "The scale drawing shows the field's true shape and size.",
      ],
      formulas: ["\\text{real} = \\text{drawing} \\times \\text{scale}"],
      watch: "If your drawing doesn't close up, one bearing or length was drawn wrongly.",
    },
  ],
};

export const JSS2_PYTHAGORAS_LESSON: Lesson = {
  id: "jss2-pythagoras",
  title: "The Pythagoras' rule",
  chapterLabel: "JSS 2 · Chapter 19",
  intro: "Build squares on the sides of a right-angled triangle and see the two small ones fill the big one.",
  blurb: "The hypotenuse, the Pythagoras' rule, Pythagorean triples and ladders against walls.",
  level: "jss2",
  track: "core",
  chapter: 19,
  steps: [
    {
      section: "The right-angled triangle: hypotenuse and other sides",
      short: "Hypotenuse",
      think: {
        q: "The longest side of a right-angled triangle is:",
        options: ["Opposite the right angle", "Next to the right angle", "The base", "Any side"],
        answer: 0,
        after: "Change the triangle below and find the hypotenuse.",
      },
      visuals: ["pythagoras-squares"],
      why: [
        "The side opposite the right angle is the hypotenuse.",
        "It is always the longest side.",
        "The other two sides meet at the right angle.",
      ],
      formulas: ["\\text{hypotenuse} = \\text{side opposite } 90^\\circ"],
      watch: "The hypotenuse is not always at the bottom or on the left. Find the right angle first.",
    },
    {
      section: "The Pythagoras' rule",
      short: "The rule",
      think: {
        q: "Squares are drawn on sides 3 and 4 of a right-angled triangle. Their areas add up to:",
        options: ["25", "12", "7", "49"],
        answer: 0,
        after: "Compare the squares below.",
      },
      visuals: ["pythagoras-squares"],
      why: [
        "Build a square on each side.",
        "The two smaller squares together match the square on the hypotenuse.",
        "So hypotenuse² = sum of the squares of the other two sides.",
      ],
      formulas: ["c^2 = a^2 + b^2", "a^2 = c^2 - b^2"],
      watch: "To find a shorter side, SUBTRACT from the hypotenuse squared.",
    },
    {
      section: "Pythagorean triples",
      short: "Triples",
      think: {
        q: "Which set makes a right-angled triangle?",
        options: ["5, 12, 13", "4, 5, 6", "2, 3, 4", "6, 7, 8"],
        answer: 0,
        after: "Try 6 and 8 below.",
      },
      visuals: ["pythagoras-squares"],
      why: [
        "A Pythagorean triple is three whole numbers with a² + b² = c².",
        "3, 4, 5 and 5, 12, 13 are the best known.",
        "Multiply a triple by any number and it still works: 6, 8, 10.",
      ],
      formulas: ["3^2 + 4^2 = 5^2", "5^2 + 12^2 = 13^2"],
      watch: "Test with the largest number as c.",
    },
    {
      section: "Pythagoras' rule in real life",
      short: "Ladders",
      think: {
        q: "A 5 m ladder has its foot 3 m from a wall. How high up the wall does it reach?",
        options: ["4 m", "2 m", "8 m", "5.8 m"],
        answer: 0,
        after: "Slide the ladder below.",
      },
      visuals: ["ladder"],
      why: [
        "The wall and the ground meet at a right angle.",
        "The ladder is the hypotenuse.",
        "Use the rule to find the missing side.",
      ],
      formulas: ["h = \\sqrt{l^2 - d^2}"],
      watch: "Draw a sketch and mark the right angle before using the rule.",
    },
  ],
};

export const JSS2_CONSTRUCTIONS_LESSON: Lesson = {
  id: "jss2-constructions",
  title: "Geometrical constructions",
  chapterLabel: "JSS 2 · Chapter 20",
  intro: "Step through bisecting angles and building triangles with ruler and compasses.",
  blurb: "Bisecting and copying angles, and constructing triangles from SSS, SAS and ASA.",
  level: "jss2",
  track: "core",
  chapter: 20,
  steps: [
    {
      section: "Bisecting and copying angles",
      short: "Bisect angles",
      think: {
        q: "Bisecting a 60° angle gives:",
        options: ["30°", "120°", "45°", "15°"],
        answer: 0,
        after: "Step through the constructions below. The 135° one bisects a right angle and adds it on.",
      },
      visuals: ["construct-angles"],
      why: [
        "Arc from the vertex cuts both arms.",
        "Equal arcs from those two points cross inside the angle.",
        "Join the vertex to the crossing: it splits the angle in half.",
        "Bisect the 90° on the far side of a perpendicular and you get 90° + 45° = 135°.",
      ],
      formulas: ["60^\\circ \\to 30^\\circ", "90^\\circ \\to 45^\\circ", "135^\\circ = 90^\\circ + 45^\\circ"],
      watch: "Keep the compass width the same for the two crossing arcs.",
    },
    {
      section: "Constructing triangles (SSS, SAS, ASA)",
      short: "Triangles",
      think: {
        q: "To construct a triangle with sides 5, 6 and 7 cm you need:",
        options: ["Ruler and compasses", "Protractor only", "Set square only", "Nothing"],
        answer: 0,
        after: "Step through the construction below.",
      },
      visuals: ["construct-triangle"],
      why: [
        "SSS: draw one side, then arcs of the other two lengths from its ends.",
        "SAS: draw a side, construct the angle, measure the second side.",
        "ASA: draw a side and construct an angle at each end.",
      ],
      formulas: ["\\text{SSS},\\ \\text{SAS},\\ \\text{ASA}"],
      watch: "Draw a rough sketch first and label it, so you build the right side first.",
    },
    {
      section: "Constructing common triangles",
      short: "Special triangles",
      think: {
        q: "An equilateral triangle needs which angle at each end of the base?",
        options: ["60°", "90°", "45°", "30°"],
        answer: 0,
        after: "Step through 60° below.",
      },
      visuals: ["construct-angles", "construct-triangle"],
      why: [
        "Equilateral: arcs of the base length from both ends.",
        "Isosceles: equal arcs from both ends of the base.",
        "Right-angled: construct 90° at one end of the base.",
      ],
      formulas: ["\\text{equilateral: } 60^\\circ, 60^\\circ, 60^\\circ"],
      watch: "Leave every arc showing.",
    },
  ],
};

export const JSS2_LESSONS: readonly Lesson[] = [
  JSS2_GRAPHS_LESSON,
  JSS2_PLANE_SHAPES_LESSON,
  JSS2_SCALE_LESSON,
  JSS2_POLYGON_ANGLES_LESSON,
  JSS2_ELEVATION_LESSON,
  JSS2_BEARINGS_LESSON,
  JSS2_PYTHAGORAS_LESSON,
  JSS2_CONSTRUCTIONS_LESSON,
];
