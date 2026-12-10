// src/lib/lessons/jss3-shapes.ts
// "See it first" lessons for New Concept Mathematics JSS 3, Chapters 12–17
// (similar figures, areas and volumes of similar shapes, tangent, sine and
// cosine, areas of plane shapes, constructions). One step per textbook section.
import type { Lesson } from "./types";

export const JSS3_SIMILAR_LESSON: Lesson = {
  id: "jss3-similar-figures",
  title: "Similar figures",
  chapterLabel: "JSS 3 · Chapter 12",
  intro: "Enlarge a triangle from a point and watch the lengths stretch while the angles stay put.",
  blurb: "What makes shapes similar, similar triangles, and enlargement with a centre and a scale factor.",
  level: "jss3",
  track: "core",
  chapter: 12,
  steps: [
    {
      section: "Similar figures",
      short: "Same shape",
      think: {
        q: "A photo is printed twice as big. The angles in it are:",
        options: ["The same", "Twice as big", "Half as big", "Different"],
        answer: 0,
        after: "Change the scale factor below.",
      },
      visuals: ["enlarge"],
      why: [
        "Similar shapes have the same shape but may differ in size.",
        "Matching angles are equal.",
        "Matching sides are all in the same ratio.",
      ],
      formulas: ["\\dfrac{A'B'}{AB} = \\dfrac{B'C'}{BC} = \\dfrac{C'A'}{CA} = k"],
      watch: "All rectangles are NOT similar: a long thin one and a square have different side ratios.",
    },
    {
      section: "Similar triangles",
      short: "Triangles",
      think: {
        q: "Two triangles have the same three angles. They are:",
        options: ["Similar", "Always equal", "Never similar", "Right-angled"],
        answer: 0,
        after: "Enlarge the triangle and check its angles.",
      },
      visuals: ["enlarge", "midpoint"],
      why: [
        "For triangles, equal angles are enough to make them similar.",
        "Then matching sides are in proportion.",
        "Set up a ratio of matching sides to find a missing length.",
      ],
      formulas: ["\\dfrac{x}{6} = \\dfrac{4}{3} \\Rightarrow x = 8"],
      watch: "Match sides that face equal angles, not sides that just look alike.",
    },
    {
      section: "Enlargement and scale factors",
      short: "Enlargement",
      think: {
        q: "An enlargement with scale factor ½ makes a shape:",
        options: ["Half as long each way", "Twice as long", "Upside down", "The same size"],
        answer: 0,
        after: "Slide k below 1 below.",
      },
      visuals: ["enlarge"],
      why: [
        "Draw lines from the centre O through each corner.",
        "Measure OA, multiply by k, and mark A′ on the same line.",
        "k > 1 makes it bigger, k < 1 smaller.",
      ],
      formulas: ["OA' = k \\times OA", "k = \\dfrac{\\text{image length}}{\\text{object length}}"],
      watch: "Measure from the centre O, not from the shape.",
    },
  ],
};

export const JSS3_SIMILAR_AREA_LESSON: Lesson = {
  id: "jss3-similar-areas-volumes",
  title: "Areas and volumes of similar shapes",
  chapterLabel: "JSS 3 · Chapter 13",
  intro: "Double the lengths and count how many small squares and cubes fit inside.",
  blurb: "Why areas grow by k² and volumes by k³ when every length grows by k.",
  level: "jss3",
  track: "core",
  chapter: 13,
  steps: [
    {
      section: "Areas of similar shapes",
      short: "Area ratio",
      think: {
        q: "A square's sides are doubled. Its area becomes:",
        options: ["4 times as big", "2 times as big", "8 times as big", "The same"],
        answer: 0,
        after: "Change k below and count the squares.",
      },
      visuals: ["scale-grow"],
      why: [
        "Area uses two lengths multiplied together.",
        "Each length is multiplied by k.",
        "So the area is multiplied by k × k = k².",
      ],
      formulas: ["\\dfrac{A_2}{A_1} = \\left(\\dfrac{l_2}{l_1}\\right)^2"],
      watch: "Square the length ratio. Don't use it straight.",
    },
    {
      section: "Volumes of similar solids",
      short: "Volume ratio",
      think: {
        q: "A cube's edges are doubled. Its volume becomes:",
        options: ["8 times as big", "2 times as big", "4 times as big", "6 times as big"],
        answer: 0,
        after: "Pick Volume below and change k.",
      },
      visuals: ["scale-grow"],
      why: [
        "Volume uses three lengths multiplied together.",
        "Each is multiplied by k.",
        "So the volume is multiplied by k³.",
      ],
      formulas: ["\\dfrac{V_2}{V_1} = \\left(\\dfrac{l_2}{l_1}\\right)^3"],
      watch: "Given a volume ratio, take the cube root to get the length ratio.",
    },
  ],
};

export const JSS3_TANGENT_LESSON: Lesson = {
  id: "jss3-tangent",
  title: "Tangent of an acute angle",
  chapterLabel: "JSS 3 · Chapter 14",
  intro: "Change the angle of a right-angled triangle and watch opposite ÷ adjacent change with it.",
  blurb: "What tan means, reading it from tables, finding sides with it, and heights from angles of elevation.",
  level: "jss3",
  track: "core",
  chapter: 14,
  steps: [
    {
      section: "Finding the tangent of an angle",
      short: "What tan is",
      think: {
        q: "In a right-angled triangle, tan of an angle compares:",
        options: ["Opposite and adjacent", "Opposite and hypotenuse", "Adjacent and hypotenuse", "All three sides"],
        answer: 0,
        after: "Change the angle below and watch the ratio.",
      },
      visuals: ["trig-ratios"],
      why: [
        "Opposite is the side facing the angle; adjacent is next to it (not the hypotenuse).",
        "tan = opposite ÷ adjacent.",
        "For a fixed angle the ratio is the same however big the triangle.",
      ],
      formulas: ["\\tan\\theta = \\dfrac{\\text{opp}}{\\text{adj}}"],
      watch: "Label opp and adj from the angle you are using; they swap for the other angle.",
    },
    {
      section: "Tangent by measurement and from tables",
      short: "Tables",
      think: {
        q: "tan 45° is:",
        options: ["1", "0", "0.5", "45"],
        answer: 0,
        after: "Set the angle to 45° below.",
      },
      visuals: ["trig-ratios", "special-triangles"],
      why: [
        "Draw the angle, measure opp and adj, divide: that is tan by measurement.",
        "Tables list tan for every angle to 4 figures.",
        "tan grows as the angle grows; at 45° opp = adj, so tan = 1.",
      ],
      formulas: ["\\tan 45^\\circ = 1"],
      watch: "Read the minutes columns in the table carefully, e.g. 32.5° is 32° 30′.",
    },
    {
      section: "Using tangent to find sides",
      short: "Find a side",
      think: {
        q: "tan 30° ≈ 0.58 and adj = 10. Opposite ≈",
        options: ["5.8", "17.2", "0.058", "10.58"],
        answer: 0,
        after: "Slide the ladder below.",
      },
      visuals: ["ladder", "find-angle"],
      why: [
        "Write tan θ = opp ÷ adj with the numbers you know.",
        "Multiply or divide to get the unknown side.",
        "To find an angle, divide first, then look up the angle in the table.",
      ],
      formulas: ["\\text{opp} = \\text{adj} \\times \\tan\\theta", "\\text{adj} = \\dfrac{\\text{opp}}{\\tan\\theta}"],
      watch: "If the unknown is on the bottom, divide by tan θ.",
    },
    {
      section: "Practical problems: heights and distances",
      short: "Heights",
      think: {
        q: "You stand 20 m from a tree; the elevation of its top is 45°. The tree is about:",
        options: ["20 m tall", "10 m tall", "45 m tall", "40 m tall"],
        answer: 0,
        after: "Change the angle below.",
      },
      visuals: ["elevation"],
      why: [
        "The ground distance is adjacent; the height is opposite.",
        "height = distance × tan(elevation).",
        "Add the eye height if the observer's height is given.",
      ],
      formulas: ["h = d \\tan\\theta"],
      watch: "Draw the sketch first and mark the right angle at the foot of the tree.",
    },
  ],
};

export const JSS3_SINE_COSINE_LESSON: Lesson = {
  id: "jss3-sine-cosine",
  title: "Sine and cosine of an acute angle",
  chapterLabel: "JSS 3 · Chapter 15",
  intro: "Change the angle of a right-angled triangle and watch sin and cos come from the hypotenuse.",
  blurb: "Sine and cosine, reading them from tables, solving right-angled triangles and word problems.",
  level: "jss3",
  track: "core",
  chapter: 15,
  steps: [
    {
      section: "Sine and cosine of an angle",
      short: "sin and cos",
      think: {
        q: "sin θ compares the opposite side with:",
        options: ["The hypotenuse", "The adjacent", "The angle", "The area"],
        answer: 0,
        after: "Change the angle below.",
      },
      visuals: ["trig-ratios"],
      why: [
        "sin = opposite ÷ hypotenuse.",
        "cos = adjacent ÷ hypotenuse.",
        "Both are between 0 and 1 for acute angles, because the hypotenuse is the longest side.",
      ],
      formulas: [
        "\\sin\\theta = \\dfrac{\\text{opp}}{\\text{hyp}}",
        "\\cos\\theta = \\dfrac{\\text{adj}}{\\text{hyp}}",
      ],
      key: "SOH CAH TOA",
      watch: "sin θ can never be more than 1. If you get more, a side is in the wrong place.",
    },
    {
      section: "Sine and cosine tables",
      short: "Tables",
      think: {
        q: "As the angle grows from 0° to 90°, sin:",
        options: ["Grows from 0 to 1", "Falls from 1 to 0", "Stays the same", "Grows past 1"],
        answer: 0,
        after: "Compare sin 30° and cos 60° below.",
      },
      visuals: ["special-triangles", "complementary"],
      why: [
        "Tables list sin and cos to 4 figures.",
        "sin grows with the angle; cos falls.",
        "sin θ = cos(90° − θ): the two acute angles swap opp and adj.",
      ],
      formulas: ["\\sin\\theta = \\cos(90^\\circ - \\theta)"],
      watch: "In the cosine table the differences column is SUBTRACTED.",
    },
    {
      section: "Solving right-angled triangles",
      short: "Solve",
      think: {
        q: "You know the hypotenuse and an angle. To find the opposite side use:",
        options: ["sin", "cos", "tan", "Pythagoras only"],
        answer: 0,
        after: "Try each ratio below.",
      },
      visuals: ["find-angle", "trig-ratios"],
      why: [
        "Label the sides opp, adj, hyp from the angle.",
        "Pick the ratio that uses the two sides you care about.",
        "Use Pythagoras for the third side or 180° for the third angle.",
      ],
      formulas: ["\\text{opp} = \\text{hyp} \\times \\sin\\theta", "\\text{adj} = \\text{hyp} \\times \\cos\\theta"],
      watch: "Check your answer: the hypotenuse must be the longest side.",
    },
    {
      section: "Word problems on sine and cosine",
      short: "Word problems",
      think: {
        q: "A 10 m ladder leans at 60° to the ground. Its foot is how far from the wall?",
        options: ["5 m", "8.7 m", "10 m", "17.3 m"],
        answer: 0,
        after: "Slide the ladder below.",
      },
      visuals: ["ladder"],
      why: [
        "Draw a sketch and find the right angle.",
        "The ladder, rope or slope is usually the hypotenuse.",
        "Choose sin or cos from which side you need.",
      ],
      formulas: ["\\text{foot} = l\\cos\\theta", "\\text{height} = l\\sin\\theta"],
      watch: "Give the units and round as the question asks.",
    },
  ],
};

export const JSS3_AREAS_LESSON: Lesson = {
  id: "jss3-areas",
  title: "Areas of plane shapes",
  chapterLabel: "JSS 3 · Chapter 16",
  intro: "Cut shapes into rectangles, open a triangle at its angle, and cut a hole out of a circle.",
  blurb: "Area formulas by cutting, the ½ab sin C formula, rings and sectors, and areas in real life.",
  level: "jss3",
  track: "core",
  chapter: 16,
  steps: [
    {
      section: "Areas of plane shapes (revision)",
      short: "Revision",
      think: {
        q: "A triangle is what part of a parallelogram with the same base and height?",
        options: ["Half", "A quarter", "The same", "Double"],
        answer: 0,
        after: "Cut and move the pieces below.",
      },
      visuals: ["area-shapes"],
      why: [
        "Rectangle: l × b. Parallelogram: base × height.",
        "Triangle: half a parallelogram. Trapezium: ½(a + b) × h.",
        "Circle: πr².",
      ],
      formulas: ["A = \\tfrac12 bh", "A = \\tfrac12(a + b)h", "A = \\pi r^2"],
      watch: "Always use the perpendicular height.",
    },
    {
      section: "Area of a triangle using ½ab sin C",
      short: "½ab sin C",
      think: {
        q: "Two sides of a triangle stay 6 and 8. Opening the angle between them to 90° makes the area:",
        options: ["The largest it can be", "Zero", "The smallest", "No change"],
        answer: 0,
        after: "Open the angle below.",
      },
      visuals: ["area-sine"],
      why: [
        "The height on side a is b sin C.",
        "So area = ½ × a × (b sin C).",
        "Use it when you know two sides and the angle between them.",
      ],
      formulas: ["A = \\tfrac12 ab\\sin C"],
      watch: "C must be the angle BETWEEN sides a and b.",
    },
    {
      section: "Concentric circles (rings) and sectors",
      short: "Rings",
      think: {
        q: "A washer is a big circle with a small circle cut out. Its area is:",
        options: ["πR² − πr²", "π(R − r)²", "2π(R − r)", "πR² + πr²"],
        answer: 0,
        after: "Change the two radii below.",
      },
      visuals: ["ring-area", "sector-area"],
      why: [
        "Concentric circles share a centre.",
        "Ring = big circle − small circle.",
        "A sector is the fraction θ/360 of the whole circle.",
      ],
      formulas: ["A = \\pi(R^2 - r^2)", "A_{\\text{sector}} = \\dfrac{\\theta}{360} \\pi r^2"],
      watch: "π(R − r)² is wrong: square each radius first, then subtract.",
    },
    {
      section: "Areas in real life",
      short: "Real life",
      think: {
        q: "A room 5 m by 4 m is tiled with 0.5 m square tiles. How many tiles?",
        options: ["80", "20", "40", "10"],
        answer: 0,
        after: "Use the cut-and-move picture below to plan the shapes.",
      },
      visuals: ["area-shapes", "perimeter-walk"],
      why: [
        "Split the floor, wall or field into shapes you know.",
        "Add the areas; subtract doors, windows or holes.",
        "Divide by the area of one tile, or multiply by the cost per m².",
      ],
      formulas: ["\\text{cost} = \\text{area} \\times \\text{rate}"],
      watch: "Change cm to m (or m to cm) BEFORE you multiply.",
    },
  ],
};

export const JSS3_CONSTRUCTIONS_LESSON: Lesson = {
  id: "jss3-constructions",
  title: "Geometrical constructions",
  chapterLabel: "JSS 3 · Chapter 17",
  intro: "Step through angle and quadrilateral constructions with ruler and compasses only.",
  blurb: "Revision of lines and angles, constructing quadrilaterals and regular polygons.",
  level: "jss3",
  track: "core",
  chapter: 17,
  steps: [
    {
      section: "Construction of lines and angles (revision)",
      short: "Lines and angles",
      think: {
        q: "Which angle CANNOT be made with ruler and compasses alone by bisecting 60° and 90°?",
        options: ["50°", "30°", "45°", "75°"],
        answer: 0,
        after: "Step through 60°, 90° and 135° below.",
      },
      visuals: ["construct-angles", "bisect-line"],
      why: [
        "60° from an equilateral triangle; 90° from a perpendicular.",
        "Bisect to get 30°, 45°, 15°, 22½°.",
        "Add angles to get 75° (45° + 30°) or 105°, 120°, 135°.",
      ],
      formulas: ["75^\\circ = 45^\\circ + 30^\\circ", "135^\\circ = 90^\\circ + 45^\\circ"],
      watch: "Show every arc; no protractor.",
    },
    {
      section: "Construction of quadrilaterals",
      short: "Quadrilaterals",
      think: {
        q: "To construct a parallelogram you can use the fact that its opposite sides are:",
        options: ["Equal and parallel", "Perpendicular", "Always 90° apart", "Different lengths"],
        answer: 0,
        after: "Step through the construction below.",
      },
      visuals: ["construct-quad"],
      why: [
        "Draw the base and construct the given angle.",
        "Mark the second side, then use arcs to place the fourth corner.",
        "The arcs use the properties: equal opposite sides, equal diagonals, etc.",
      ],
      formulas: ["\\text{parallelogram: } AB = DC,\\ AD = BC"],
      watch: "A rough labelled sketch first saves a wrong construction.",
    },
    {
      section: "Construction of polygons",
      short: "Polygons",
      think: {
        q: "Step the compass radius round a circle. How many steps go all the way round?",
        options: ["6", "4", "5", "8"],
        answer: 0,
        after: "Change the number of sides below.",
      },
      visuals: ["polygon-angles", "compass-circle"],
      why: [
        "A regular hexagon fits in a circle with side = radius: step it round 6 times.",
        "Each exterior angle of a regular n-gon is 360° ÷ n.",
        "Construct each interior angle in turn, keeping sides equal.",
      ],
      formulas: ["\\text{interior} = 180^\\circ - \\dfrac{360^\\circ}{n}"],
      watch: "Keep the compass width fixed when stepping round the circle.",
    },
  ],
};

export const JSS3_LESSONS: readonly Lesson[] = [
  JSS3_SIMILAR_LESSON,
  JSS3_SIMILAR_AREA_LESSON,
  JSS3_TANGENT_LESSON,
  JSS3_SINE_COSINE_LESSON,
  JSS3_AREAS_LESSON,
  JSS3_CONSTRUCTIONS_LESSON,
];
