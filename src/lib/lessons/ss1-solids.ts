// src/lib/lessons/ss1-solids.ts
// "See it first" lesson for New Concept Mathematics SS 1, Chapter 18: surface
// area and volume of solid shapes. One step per textbook section, in book order.
//
// How each step teaches (SabiMaths wording throughout; no book text is copied):
// - Think first: a quick guess before any formula (problems before
//   explanations, as Art of Problem Solving books do).
// - See it: a picture the learner moves (fold, unroll, stack, pour, slice).
// - Why it works: a short argument in a few lines, so the formula is
//   discovered rather than memorised (the spirit of Lockhart's Measurement;
//   the coin and slice arguments go back to Archimedes and Cavalieri).
// - The formula, written the way the class textbook writes it.
// - Try one: a fresh question with a labelled diagram, hints one at a time,
//   then the full board working.
// - Watch out: the slip WAEC examiners keep reporting for this kind of question.

export type LessonVisual =
  | "box-net"
  | "cylinder-unroll"
  | "cone-unroll"
  | "coin-stack"
  | "cylinder-play"
  | "pour"
  | "cube-split"
  | "archimedes"
  | "frustum"
  | "composite";

export type LessonStep = {
  /** Must match the syllabus section title, so "Try one" draws from that section. */
  section: string;
  short: string;
  think: { q: string; options: readonly string[]; answer: number; after: string };
  visuals: readonly LessonVisual[];
  why: readonly string[];
  /** KaTeX, one short line each so they fit a phone. */
  formulas: readonly string[];
  /** What the letters stand for. */
  key?: string;
  watch: string;
};

export type Lesson = {
  id: string;
  title: string;
  chapterLabel: string;
  intro: string;
  steps: readonly LessonStep[];
};

export const SS1_SOLIDS_LESSON: Lesson = {
  id: "ss1-solids",
  title: "Surface area and volume of solid shapes",
  chapterLabel: "SSS 1 · Chapter 18",
  intro: "Don't just learn the formulas: watch where each one comes from. Move every picture yourself, then try a question.",
  steps: [
    {
      section: "Surface area of cubes, cuboids and prisms",
      short: "Boxes and prisms",
      think: {
        q: "A closed box (cuboid) has how many faces, and how many different sizes of face?",
        options: ["6 faces, 3 sizes", "6 faces, 6 sizes", "4 faces, 2 sizes", "8 faces, 4 sizes"],
        answer: 0,
        after: "Open the box below and look at the colours.",
      },
      visuals: ["box-net"],
      why: [
        "Surface area is the area of the net: all the faces laid flat.",
        "Opposite faces of a cuboid are equal, so there are three pairs.",
        "A prism is the same idea: two equal ends, plus rectangles round the side. Those side rectangles join into one long strip: perimeter of the end × length.",
      ],
      formulas: ["\\text{Cuboid: } S = 2(lb + bh + lh)", "\\text{Cube: } S = 6a^2", "\\text{Prism: } S = 2A + pL"],
      key: "A = area of one end, p = perimeter of that end, L = length of the prism.",
      watch: "\"Open\" box (no lid): five faces, not six. Read the question before you double.",
    },
    {
      section: "Surface area of cylinders and cones",
      short: "Tins and cones",
      think: {
        q: "Peel the paper label off a tin of tomatoes and lay it flat. What shape is it?",
        options: ["A rectangle", "A circle", "A triangle", "A trapezium"],
        answer: 0,
        after: "Peel it below. Then open a party hat the same way.",
      },
      visuals: ["cylinder-unroll", "cone-unroll"],
      why: [
        "Tin: the label is a rectangle, h tall and as wide as the distance round the tin, 2πr. So the curved surface is 2πrh.",
        "Cone: opened out it is a slice of a circle of radius l (the slant height). The slice's edge is 2πr, which is r/l of the full edge 2πl, so its area is r/l of πl², which is πrl.",
        "Add the flat circles only if the solid is closed.",
      ],
      formulas: [
        "\\text{Cylinder, curved: } 2\\pi rh",
        "\\text{Cylinder, closed: } 2\\pi r(h + r)",
        "\\text{Cone, curved: } \\pi rl",
        "\\text{Cone, closed: } \\pi r(l + r)",
        "l = \\sqrt{r^2 + h^2}",
      ],
      key: "r = radius, h = vertical height, l = slant height.",
      watch: "The cone's curved surface uses the slant height l, not the vertical height h. Find l with Pythagoras first.",
    },
    {
      section: "Volume of prisms and cylinders",
      short: "Volume by stacking",
      think: {
        q: "You make a tin twice as wide (double the radius) but keep its height. How many times more does it hold?",
        options: ["4 times", "2 times", "8 times", "3 times"],
        answer: 0,
        after: "Stack the coins, then try the sliders to check.",
      },
      visuals: ["coin-stack", "cylinder-play"],
      why: [
        "Slice the solid into thin coins. Each coin holds (face area) × (thickness).",
        "All the coins together: face area × total height.",
        "So any prism or cylinder: volume = area of cross-section × height. For a cylinder the face is πr².",
      ],
      formulas: ["V = A \\times h", "\\text{Cylinder: } V = \\pi r^2 h"],
      key: "A = area of the cross-section (the coin face), h = height or length.",
      watch: "Radius, not diameter. If the question gives the diameter, halve it before you square it.",
    },
    {
      section: "Volume of pyramids and cones",
      short: "The one-third rule",
      think: {
        q: "A cone and a cylinder have the same base and the same height. How many cones of water fill the cylinder?",
        options: ["3", "2", "4", "π"],
        answer: 0,
        after: "Pour and count below.",
      },
      visuals: ["pour", "cube-split"],
      why: [
        "Three cones of water fill the cylinder with the same base and height.",
        "Three equal pyramids fit together into a cube.",
        "So a pointed solid holds one third of the straight solid on the same base.",
      ],
      formulas: ["\\text{Pyramid: } V = \\tfrac{1}{3}Ah", "\\text{Cone: } V = \\tfrac{1}{3}\\pi r^2 h"],
      key: "A = base area, h = vertical height.",
      watch: "Use the vertical height (straight up from the base to the tip), not the slant height, for volume.",
    },
    {
      section: "Spheres and hemispheres",
      short: "Spheres",
      think: {
        q: "A ball fits exactly inside a tin: it touches the top, the bottom and the sides. How much of the tin does the ball fill?",
        options: ["Two thirds", "One half", "Three quarters", "All of it"],
        answer: 0,
        after: "Archimedes found this. Slide the cut to see his reason.",
      },
      visuals: ["archimedes"],
      why: [
        "Put a hemisphere beside a cylinder (same radius r, height r) with a cone scooped out.",
        "Cut both at the same height y: the disc and the ring have the same area, π(r² − y²).",
        "Equal slices at every height give equal volumes: hemisphere = πr³ − ⅓πr³ = ⅔πr³.",
      ],
      formulas: [
        "\\text{Sphere: } V = \\tfrac{4}{3}\\pi r^3",
        "\\text{Sphere: } S = 4\\pi r^2",
        "\\text{Hemisphere: } V = \\tfrac{2}{3}\\pi r^3",
        "\\text{Hemisphere: } S = 3\\pi r^2",
      ],
      key: "The hemisphere's 3πr² is the curved 2πr² plus the flat circle πr².",
      watch: "A solid hemisphere's total surface is 3πr²: the curved 2πr² plus the flat circle πr².",
    },
    {
      section: "Frustum of a cone and of a pyramid",
      short: "Frustums (buckets)",
      think: {
        q: "A bucket is a cone with its tip cut off. Which is the best way to find how much it holds?",
        options: ["Big cone − small cone", "Average the two radii", "Cylinder − cone", "Cone + cylinder"],
        answer: 0,
        after: "Move the cut and watch the small cone come off.",
      },
      visuals: ["frustum"],
      why: [
        "Complete the bucket back into a full cone. The bucket is that cone minus the small cone on top.",
        "The two cones are the same shape (similar), so their radii and heights are in the same ratio.",
        "Working it through gives one formula that needs only R, r and h.",
      ],
      formulas: ["\\text{Cone: } V = \\tfrac{1}{3}\\pi h(R^2 + Rr + r^2)", "\\text{Pyramid: } V = \\tfrac{1}{3}h(A + \\sqrt{Aa} + a)"],
      key: "R, r = radii of the two ends; A, a = areas of the two ends; h = height of the frustum.",
      watch: "h is the height of the bucket itself, not of the full cone.",
    },
    {
      section: "Composite solids",
      short: "Solids joined together",
      think: {
        q: "A pencil is a cylinder with a cone on top. For its surface area, do you count the circle where the two parts join?",
        options: ["No, it is inside", "Yes, always", "Only for the cone", "Only for the cylinder"],
        answer: 0,
        after: "Pull the parts apart to see the hidden circles.",
      },
      visuals: ["composite"],
      why: [
        "Volume: work out each part and add.",
        "Surface: only the outside skin counts. The joining circles are covered.",
        "Sketch the parts with their own r and h before you start.",
      ],
      formulas: ["V = V_1 + V_2 + \\dots", "S = \\text{outside surfaces only}"],
      watch: "Don't add the full surface of every part: the faces where they join are hidden.",
    },
  ],
};
