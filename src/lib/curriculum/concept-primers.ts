// src/lib/curriculum/concept-primers.ts
// Interactive Concept Guides ("Learn Before You Test"): visual intuition, KaTeX formula,
// step-by-step worked example, and #1 exam watch-out across all 8 worlds & 4 NERDC bands.

import type { Language } from "@/lib/language-prefs";
import type { GeneratedProblem } from "./types";

export type ConceptPrimer = {
  readonly topicId: string;
  readonly title: Record<Language, string>;
  readonly bigIdea: Record<Language, string>;
  readonly formulaLatex: string;
  readonly workedExample: {
    readonly prompt: string;
    readonly steps: readonly string[];
  };
  readonly watchOut: Record<Language, string>;
  readonly examBadge: string;
};

const TOPIC_PRIMERS: Record<string, ConceptPrimer> = {
  "mp-fare-tray": {
    topicId: "mp-fare-tray",
    title: { en: "Repeated Addition for Bus Fares", pcm: "Count Bus Fare Join Together" },
    bigIdea: {
      en: "When every passenger pays the same fare, total fare is seats multiplied by one fare.",
      pcm: "When everybody pay same fare, total money na number of seats times one fare.",
    },
    formulaLatex: "\\text{Total Fare} = \\text{Seats} \\times \\text{Fare per Seat}",
    workedExample: {
      prompt: "3 seats at ₦150 each.",
      steps: [
        "1 seat = ₦150",
        "3 seats = ₦150 + ₦150 + ₦150 = ₦450",
        "Build ₦450 with two ₦200 notes and one ₦50 note.",
      ],
    },
    watchOut: {
      en: "Always check your tray total before tapping Check Answer.",
      pcm: "Count all notes inside tray before you tap Check Am.",
    },
    examBadge: "NERDC Primary 1-3 · Money",
  },
  "mp-speed-kmh": {
    topicId: "mp-speed-kmh",
    title: { en: "Speed, Distance & Time Triangle", pcm: "Speed, Road km & Time Rule" },
    bigIdea: {
      en: "Speed tells you how many kilometres a bus travels in 1 full hour.",
      pcm: "Speed show how many km bus waka inside 1 hour.",
    },
    formulaLatex: "\\text{Speed} = \\frac{\\text{Distance}}{\\text{Time}}, \\quad \\text{Distance} = \\text{Speed} \\times \\text{Time}",
    workedExample: {
      prompt: "A bus covers 120 km in 2 hours. Find average speed.",
      steps: [
        "Distance = 120 km, Time = 2 hours",
        "Speed = 120 ÷ 2 = 60 km/h",
      ],
    },
    watchOut: {
      en: "Never divide time by distance — distance always stays on top.",
      pcm: "Distance always dey on top when you dey find speed.",
    },
    examBadge: "Common Entrance · Rates",
  },
  "mp-bearing-bus": {
    topicId: "mp-bearing-bus",
    title: { en: "3-Figure Bearings & Back Bearings", pcm: "3-Digit Compass Bearing" },
    bigIdea: {
      en: "Bearings always start at North (000°) and turn clockwise. Return bearing flips by 180°.",
      pcm: "Bearing start from North (000°) turn clockwise. Return road add or minus 180°.",
    },
    formulaLatex: "\\text{Back Bearing} = \\begin{cases} \\theta + 180^\\circ & \\text{if } \\theta < 180^\\circ \\\\ \\theta - 180^\\circ & \\text{if } \\theta \\ge 180^\\circ \\end{cases}",
    workedExample: {
      prompt: "Yaba to Oshodi has bearing 065°. Find the return bearing.",
      steps: [
        "065° is less than 180°, so add 180°.",
        "065° + 180° = 245°.",
      ],
    },
    watchOut: {
      en: "Always write 3 digits — write 045°, never just 45°.",
      pcm: "Bearing always get 3 digits like 045°, no drop the first zero.",
    },
    examBadge: "BECE JSS · Bearings",
  },
  "mp-coord-grad": {
    topicId: "mp-coord-grad",
    title: { en: "Gradient of a Straight Line", pcm: "Slope (Gradient m) of Line" },
    bigIdea: {
      en: "Gradient m measures steepness: vertical rise divided by horizontal run between two points.",
      pcm: "Gradient m show how steep line be: change in y divide by change in x.",
    },
    formulaLatex: "m = \\frac{y_2 - y_1}{x_2 - x_1}",
    workedExample: {
      prompt: "Find gradient through A(2, 3) and B(6, 11).",
      steps: [
        "Rise = y₂ − y₁ = 11 − 3 = 8",
        "Run = x₂ − x₁ = 6 − 2 = 4",
        "m = 8 / 4 = 2",
      ],
    },
    watchOut: {
      en: "Subtract in the same order top and bottom — don't swap (y₂ − y₁) with (x₁ − x₂).",
      pcm: "Use same order up and down so plus/minus sign no scatter.",
    },
    examBadge: "WAEC Core · Coordinate Geometry",
  },
  "mp-kinematics-suvat": {
    topicId: "mp-kinematics-suvat",
    title: { en: "SUVAT Uniform Acceleration Equations", pcm: "SUVAT Motion Formulas" },
    bigIdea: {
      en: "List the 3 known values from (s, u, v, a, t) and pick the SUVAT formula missing the unused letter.",
      pcm: "Write out u, v, a, t, s wey question give you first, then pick the matching formula.",
    },
    formulaLatex: "v = u + at, \\quad s = ut + \\tfrac{1}{2}at^2, \\quad v^2 = u^2 + 2as",
    workedExample: {
      prompt: "u = 4 m/s, a = 3 m/s², t = 6 s. Find v and s.",
      steps: [
        "v = u + at = 4 + (3)(6) = 22 m/s",
        "s = ut + ½at² = 24 + ½(3)(36) = 24 + 54 = 78 m",
      ],
    },
    watchOut: {
      en: "Deceleration / braking means acceleration a is negative.",
      pcm: "When vehicle dey brake or slow down, acceleration a na minus.",
    },
    examBadge: "WAEC Further Maths · Kinematics",
  },
  "mp-vector-dot": {
    topicId: "mp-vector-dot",
    title: { en: "2D Vectors & Dot Product", pcm: "Vectors & Dot Product a·b" },
    bigIdea: {
      en: "Dot product multiplies matching x and y components and adds them. Perpendicular vectors always have a·b = 0.",
      pcm: "Dot product multiply x with x, y with y, then add. If two vector meet at 90°, a·b = 0.",
    },
    formulaLatex: "\\mathbf{a} \\cdot \\mathbf{b} = a_x b_x + a_y b_y = |\\mathbf{a}||\\mathbf{b}|\\cos\\theta",
    workedExample: {
      prompt: "Find k if a = (3, 2) and b = (4, k) are perpendicular.",
      steps: [
        "Set a·b = 0 → (3)(4) + (2)(k) = 0",
        "12 + 2k = 0 → 2k = −12 → k = −6",
      ],
    },
    watchOut: {
      en: "Watch negative signs when solving a·b = 0.",
      pcm: "Check minus sign well when number cross '='.",
    },
    examBadge: "WAEC Further Maths · Vectors",
  },
  "mk-tray-frac": {
    topicId: "mk-tray-frac",
    title: { en: "Fractions of a Set", pcm: "Share Tray by Fraction" },
    bigIdea: {
      en: "The bottom number splits the tray into equal groups; the top number tells how many groups to pick.",
      pcm: "Bottom number divide the tray equal; top number tell how many parts to take.",
    },
    formulaLatex: "\\frac{a}{b} \\text{ of } N = (N \\div b) \\times a",
    workedExample: {
      prompt: "Find 3/4 of 12 puff-puff.",
      steps: [
        "Divide 12 into 4 equal groups: 12 ÷ 4 = 3 per group.",
        "Take 3 groups: 3 × 3 = 9 pieces.",
      ],
    },
    watchOut: {
      en: "Don't just tap the top number — find the fraction of the full tray count.",
      pcm: "No just tap top number — share full tray by bottom number first.",
    },
    examBadge: "NERDC Primary 1-3 · Fractions",
  },
  "mk-profit-pct": {
    topicId: "mk-profit-pct",
    title: { en: "Percentage Profit & Loss", pcm: "Market Gain & Loss %" },
    bigIdea: {
      en: "Profit % and Loss % are ALWAYS calculated as a fraction of the Cost Price (what you paid).",
      pcm: "Gain % or loss % always divide by Cost Price (how much you buy am).",
    },
    formulaLatex: "\\%\\text{Profit} = \\frac{\\text{Selling Price} - \\text{Cost Price}}{\\text{Cost Price}} \\times 100\\%",
    workedExample: {
      prompt: "Bought for ₦400, sold for ₦500. Find % profit.",
      steps: [
        "Profit = ₦500 − ₦400 = ₦100",
        "% Profit = (100 / 400) × 100% = 25%",
      ],
    },
    watchOut: {
      en: "Never divide by Selling Price — Cost Price always goes in the denominator.",
      pcm: "Cost Price always dey for bottom, no use Selling Price.",
    },
    examBadge: "Common Entrance / BECE · Commercial Maths",
  },
  "mk-vat-reverse": {
    topicId: "mk-vat-reverse",
    title: { en: "Nigerian 7.5% VAT Forward & Reverse", pcm: "7.5% VAT Price Calculation" },
    bigIdea: {
      en: "Adding 7.5% VAT multiplies the base price by 1.075. To find the pre-VAT price, divide by 1.075.",
      pcm: "To add 7.5% VAT, multiply by 1.075. To comot VAT find original price, divide by 1.075.",
    },
    formulaLatex: "\\text{Final} = 1.075 \\times \\text{Base}, \\quad \\text{Base} = \\frac{\\text{Final}}{1.075}",
    workedExample: {
      prompt: "Receipt with 7.5% VAT is ₦2,150. Find original base price.",
      steps: [
        "107.5% of Base = ₦2,150",
        "Base = 2150 ÷ 1.075 = ₦2,000",
      ],
    },
    watchOut: {
      en: "Do NOT subtract 7.5% of the VAT-inclusive total — divide by 1.075 instead.",
      pcm: "No just minus 7.5% from final bill — divide final bill by 1.075.",
    },
    examBadge: "WAEC Core · Commercial Arithmetic",
  },
  "mk-indices-log": {
    topicId: "mk-indices-log",
    title: { en: "Laws of Indices & Logarithms", pcm: "Indices & Log Rules" },
    bigIdea: {
      en: "A logarithm asks: what power must the base be raised to? log_b(x) = y means b^y = x.",
      pcm: "Log just dey ask which power give you the number: log_b(x) = y mean b^y = x.",
    },
    formulaLatex: "\\log_b(xy) = \\log_b x + \\log_b y, \\quad \\log_b(x^n) = n\\log_b x",
    workedExample: {
      prompt: "Evaluate log₂(8) + log₂(4).",
      steps: [
        "2³ = 8 → log₂(8) = 3; 2² = 4 → log₂(4) = 2",
        "Sum = 3 + 2 = 5 (also log₂(32) = 5).",
      ],
    },
    watchOut: {
      en: "Adding logs multiplies inside values — log(a) + log(b) ≠ log(a + b).",
      pcm: "Plus outside log mean multiply inside, no add inside.",
    },
    examBadge: "WAEC Core & Further · Indices & Logs",
  },
  "mk-surds-rational": {
    topicId: "mk-surds-rational",
    title: { en: "Simplifying Surds & Conjugates", pcm: "Surds & Conjugate Rule" },
    bigIdea: {
      en: "Pull out the largest perfect square factor (4, 9, 16, 25...), and multiply by the conjugate to remove a root from the denominator.",
      pcm: "Break number into square number (4, 9, 16, 25...). Use opposite sign conjugate to clear root from bottom.",
    },
    formulaLatex: "\\sqrt{a \\cdot b} = \\sqrt{a}\\sqrt{b}, \\quad (a + \\sqrt{b})(a - \\sqrt{b}) = a^2 - b",
    workedExample: {
      prompt: "Simplify √72.",
      steps: [
        "72 = 36 × 2 (36 is the largest square factor)",
        "√72 = √36 × √2 = 6√2",
      ],
    },
    watchOut: {
      en: "You can only add like surds: 3√2 + 5√2 = 8√2, never √2 + √3 = √5.",
      pcm: "Only same root fit add together: 3√2 + 5√2 = 8√2.",
    },
    examBadge: "WAEC Further Maths · Surds",
  },
  "fb-simultaneous": {
    topicId: "fb-simultaneous",
    title: { en: "Simultaneous Linear Equations", pcm: "Solve x and y Together" },
    bigIdea: {
      en: "Add or subtract the two equations to eliminate one letter, solve for the remaining letter, then substitute back.",
      pcm: "Add or minus the two line to comot one letter first, then put answer back find second letter.",
    },
    formulaLatex: "(x + y = S) \\;\\&\\; (x - y = D) \\implies x = \\frac{S+D}{2}, \\; y = \\frac{S-D}{2}",
    workedExample: {
      prompt: "x + y = 14 and x − y = 4. Find x and y.",
      steps: [
        "Add both equations: 2x = 18 → x = 9",
        "Substitute into x + y = 14 → y = 14 − 9 = 5",
      ],
    },
    watchOut: {
      en: "Always plug both x and y back into the second equation to double-check.",
      pcm: "Put your x and y back inside second line to confirm.",
    },
    examBadge: "BECE / WAEC · Algebra",
  },
  "fb-quad-root": {
    topicId: "fb-quad-root",
    title: { en: "Solving Quadratic Equations", pcm: "Factorise Quadratic Equation" },
    bigIdea: {
      en: "Find two numbers that multiply to c and add to b, write (x + p)(x + q) = 0, then flip signs for the roots.",
      pcm: "Find two numbers wey multiply give c and add give b, then flip sign find x.",
    },
    formulaLatex: "ax^2 + bx + c = 0 \\implies x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}",
    workedExample: {
      prompt: "Solve x² − 5x + 6 = 0.",
      steps: [
        "Find two numbers multiplying to +6 and adding to −5: (−2) and (−3).",
        "(x − 2)(x − 3) = 0 → x = 2 or x = 3.",
      ],
    },
    watchOut: {
      en: "If (x − 3) = 0, the root is x = +3, not −3!",
      pcm: "When (x − 3) = 0, answer na +3, no forget to flip sign.",
    },
    examBadge: "WAEC Core · Quadratics",
  },
  "fb-calc-diff": {
    topicId: "fb-calc-diff",
    title: { en: "Differentiation & Turning Points", pcm: "Differentiate dy/dx Rule" },
    bigIdea: {
      en: "Bring the power down in front and subtract 1 from the power. At a turning point, gradient dy/dx = 0.",
      pcm: "Bring power come front multiply, then minus 1 from power. For turning point, set dy/dx = 0.",
    },
    formulaLatex: "\\frac{d}{dx}(ax^n) = anx^{n-1}, \\quad \\text{Turning point: } \\frac{dy}{dx} = 0",
    workedExample: {
      prompt: "Find turning point x-value of y = x² − 6x + 5.",
      steps: [
        "dy/dx = 2x − 6",
        "Set 2x − 6 = 0 → x = 3",
      ],
    },
    watchOut: {
      en: "The derivative of any plain constant (like +5) is always 0.",
      pcm: "Any plain number without x turn 0 when you differentiate.",
    },
    examBadge: "WAEC Further Maths · Calculus",
  },
  "fb-calc-int": {
    topicId: "fb-calc-int",
    title: { en: "Definite Integrals & Area Under Curve", pcm: "Integrate & Area Rule" },
    bigIdea: {
      en: "Integration reverses differentiation: add 1 to the power, divide by the new power, then evaluate F(b) − F(a).",
      pcm: "Add 1 to power, divide by new power, then put top limit minus bottom limit.",
    },
    formulaLatex: "\\int_a^b kx^n\\,dx = \\left[\\frac{kx^{n+1}}{n+1}\\right]_a^b = F(b) - F(a)",
    workedExample: {
      prompt: "Evaluate ∫₀³ 2x dx.",
      steps: [
        "Antiderivative: F(x) = 2x² / 2 = x²",
        "F(3) − F(0) = 3² − 0² = 9",
      ],
    },
    watchOut: {
      en: "Always evaluate upper limit minus lower limit: F(b) − F(a).",
      pcm: "Top number first minus bottom number: F(b) − F(a).",
    },
    examBadge: "WAEC Further Maths · Integration",
  },
  "ws-pythagoras": {
    topicId: "ws-pythagoras",
    title: { en: "Pythagoras' Theorem", pcm: "Right-Angle Triangle Rule" },
    bigIdea: {
      en: "In any right-angled triangle, the square on the longest side (hypotenuse c) equals the sum of the squares on the other two sides.",
      pcm: "For 90° triangle, longest side squared equal the other two sides squared added together.",
    },
    formulaLatex: "a^2 + b^2 = c^2 \\implies c = \\sqrt{a^2 + b^2}",
    workedExample: {
      prompt: "Base = 6 m, height = 8 m. Find slant ladder c.",
      steps: [
        "c² = 6² + 8² = 36 + 64 = 100",
        "c = √100 = 10 m",
      ],
    },
    watchOut: {
      en: "Don't forget to take the square root at the end! And subtract (c² − a²) when finding a shorter side.",
      pcm: "No forget square root at the end. Subtract if you dey find shorter side.",
    },
    examBadge: "BECE / WAEC · Geometry",
  },
  "ws-circle-thm": {
    topicId: "ws-circle-thm",
    title: { en: "Core WAEC Circle Theorems", pcm: "WAEC Circle Angle Rules" },
    bigIdea: {
      en: "Angle at centre is twice angle at circumference; angle in a semicircle is 90°; opposite angles of a cyclic quad sum to 180°.",
      pcm: "Centre angle na 2× edge angle; diameter angle na 90°; opposite cyclic quad angles add to 180°.",
    },
    formulaLatex: "\\angle_{\\text{centre}} = 2\\angle_{\\text{circumference}}, \\quad \\angle A + \\angle C = 180^\\circ",
    workedExample: {
      prompt: "Angle at the circumference is 38°. Find the centre angle on the same arc.",
      steps: [
        "Centre angle = 2 × circumference angle",
        "2 × 38° = 76°",
      ],
    },
    watchOut: {
      en: "Make sure both angles stand on the exact same arc before doubling or halving.",
      pcm: "Confirm say both angles face same arc before you double or divide by 2.",
    },
    examBadge: "WAEC Core · Circle Geometry",
  },
  "ws-trig-elev": {
    topicId: "ws-trig-elev",
    title: { en: "SOHCAHTOA & Angles of Elevation", pcm: "SOH-CAH-TOA Trig Ratio" },
    bigIdea: {
      en: "Label Opposite, Adjacent, and Hypotenuse relative to the given angle, then match SOH, CAH, or TOA.",
      pcm: "Mark Opposite, Adjacent, and Hypotenuse from the angle first, then pick sin, cos, or tan.",
    },
    formulaLatex: "\\sin\\theta = \\frac{O}{H}, \\quad \\cos\\theta = \\frac{A}{H}, \\quad \\tan\\theta = \\frac{O}{A}",
    workedExample: {
      prompt: "Adjacent = 20 m, angle = 45° (tan 45° = 1). Find mast height.",
      steps: [
        "tan 45° = height / 20",
        "height = 20 × 1 = 20 m",
      ],
    },
    watchOut: {
      en: "Angle of elevation is always measured UP from the horizontal ground line.",
      pcm: "Elevation angle always measure from flat ground going up.",
    },
    examBadge: "WAEC Core · Trigonometry",
  },
  "ws-statics-force": {
    topicId: "ws-statics-force",
    title: { en: "Equilibrium & Newton's Second Law", pcm: "Forces Balance & F = ma" },
    bigIdea: {
      en: "In equilibrium (a = 0), forces left equal forces right. When accelerating, net force equals mass × acceleration.",
      pcm: "When object balance (a = 0), left force equal right force. If e dey move faster, Net Force = m × a.",
    },
    formulaLatex: "\\sum F = 0 \\;(\\text{equilibrium}), \\quad F_{\\text{net}} = ma, \\quad F_x = T\\cos\\theta",
    workedExample: {
      prompt: "Cable pulls at 60° (cos 60° = 0.5) balancing 25 N friction.",
      steps: [
        "Horizontal balance: T cos 60° = 25 → 0.5T = 25",
        "T = 25 ÷ 0.5 = 50 N",
      ],
    },
    watchOut: {
      en: "Horizontal component uses cos θ when θ is measured from the horizontal.",
      pcm: "Flat ground component use cos θ when angle dey touch ground line.",
    },
    examBadge: "WAEC Further Maths · Mechanics",
  },
  "sl-binary-switch": {
    topicId: "sl-binary-switch",
    title: { en: "Base-2 (Binary) Place Values", pcm: "Base-2 Binary Switches" },
    bigIdea: {
      en: "Each binary switch doubles in value from right to left: 1, 2, 4, 8, 16. Add only the switches turned ON (1).",
      pcm: "Binary switch double from right to left: 1, 2, 4, 8, 16. Add only the switches wey ON.",
    },
    formulaLatex: "(b_3 b_2 b_1 b_0)_2 = 8b_3 + 4b_2 + 2b_1 + 1b_0",
    workedExample: {
      prompt: "Convert 11 into 4-bit binary.",
      steps: [
        "11 = 8 + 2 + 1 (skip 4)",
        "Switches: 1 0 1 1₂",
      ],
    },
    watchOut: {
      en: "Start from the largest switch that fits without going over your target.",
      pcm: "Pick the biggest switch wey no pass target first, then fill balance.",
    },
    examBadge: "BECE JSS · Number Bases",
  },
  "sl-venn-sets": {
    topicId: "sl-venn-sets",
    title: { en: "Two-Set Venn Inclusion-Exclusion", pcm: "Venn Diagram Overlap Rule" },
    bigIdea: {
      en: "People in both sets get counted twice if you simply add n(A) + n(B) — always subtract the overlap once.",
      pcm: "People inside both circle count two times if you add A + B, so minus the middle once.",
    },
    formulaLatex: "n(A \\cup B) = n(A) + n(B) - n(A \\cap B)",
    workedExample: {
      prompt: "n(A) = 22, n(B) = 18, n(A ∩ B) = 7. Find n(A ∪ B).",
      steps: [
        "n(A ∪ B) = 22 + 18 − 7 = 33",
      ],
    },
    watchOut: {
      en: "'A only' means n(A) − n(A ∩ B), NOT all of n(A).",
      pcm: "'A only' mean full A minus the middle overlap.",
    },
    examBadge: "WAEC Core · Sets & Venn",
  },
  "sl-matrix-det": {
    topicId: "sl-matrix-det",
    title: { en: "2×2 Matrix Determinant & Inverse", pcm: "2×2 Matrix Determinant" },
    bigIdea: {
      en: "Multiply the main diagonal (a·d) and subtract the reverse diagonal (b·c). A matrix has an inverse only if det ≠ 0.",
      pcm: "Multiply top-left × bottom-right (ad), then minus top-right × bottom-left (bc).",
    },
    formulaLatex: "\\det\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix} = ad - bc",
    workedExample: {
      prompt: "Find det of [[4, 3], [2, 5]].",
      steps: [
        "ad = 4 × 5 = 20",
        "bc = 3 × 2 = 6",
        "det = 20 − 6 = 14",
      ],
    },
    watchOut: {
      en: "Subtracting a negative product turns into addition: ad − (−bc) = ad + bc.",
      pcm: "Minus negative number turn plus: watch minus signs well.",
    },
    examBadge: "WAEC Core & Further · Matrices",
  },
  "sl-perm-comb": {
    topicId: "sl-perm-comb",
    title: { en: "Permutations (ⁿPᵣ) vs Combinations (ⁿCᵣ)", pcm: "Order Matters vs Group Pick" },
    bigIdea: {
      en: "Use ⁿPᵣ when order matters (President, Secretary, PIN code). Use ⁿCᵣ when order does NOT matter (picking a team/committee).",
      pcm: "Use ⁿPᵣ when position order matter. Use ⁿCᵣ when na just group selection.",
    },
    formulaLatex: "^nP_r = \\frac{n!}{(n-r)!}, \\quad ^nC_r = \\frac{n!}{r!(n-r)!}",
    workedExample: {
      prompt: "Choose 2 captains from 5 players (order doesn't matter).",
      steps: [
        "⁵C₂ = (5 × 4) / (2 × 1) = 10 teams.",
      ],
    },
    watchOut: {
      en: "Always ask first: 'Does swapping A and B create a different outcome?'",
      pcm: "Ask first: if A and B swap chair, e change anything? Yes = P, No = C.",
    },
    examBadge: "WAEC Further Maths · Combinatorics",
  },
  "tl-cone-vol": {
    topicId: "tl-cone-vol",
    title: { en: "Volume of a Cone", pcm: "Cone Volume Rule (⅓πr²h)" },
    bigIdea: {
      en: "A cone holds exactly one-third the volume of a cylinder with the same base radius and perpendicular height.",
      pcm: "Cone hold exact one-third of cylinder volume with same radius and height.",
    },
    formulaLatex: "V_{\\text{cone}} = \\frac{1}{3}\\pi r^2 h",
    workedExample: {
      prompt: "Find volume of cone with r = 7 cm, h = 6 cm (π = 22/7).",
      steps: [
        "Base area πr² = (22/7) × 7 × 7 = 154 cm²",
        "V = (1/3) × 154 × 6 = 308 cm³",
      ],
    },
    watchOut: {
      en: "Use perpendicular height h (not slant height l) when computing volume.",
      pcm: "Use straight-up height h for volume, no be slanted edge l.",
    },
    examBadge: "BECE & WAEC · 3D Mensuration",
  },
  "tl-sphere-hemi": {
    topicId: "tl-sphere-hemi",
    title: { en: "Sphere & Hemisphere Surface Area", pcm: "Sphere Surface Area" },
    bigIdea: {
      en: "A sphere's surface area equals exactly four flat circles of the same radius (4πr²); a curved hemisphere dome is half of that (2πr²).",
      pcm: "Full sphere surface na 4πr²; half dome curved skin na 2πr².",
    },
    formulaLatex: "A_{\\text{sphere}} = 4\\pi r^2, \\quad A_{\\text{hemi, curved}} = 2\\pi r^2",
    workedExample: {
      prompt: "Find curved surface area of a hemisphere of radius 7 cm.",
      steps: [
        "CSA = 2 × (22/7) × 7² = 2 × 154 = 308 cm²",
      ],
    },
    watchOut: {
      en: "A solid hemisphere's TOTAL surface area includes the flat circular base (3πr²), while curved area alone is 2πr².",
      pcm: "Watch the word: curved surface alone na 2πr², total with flat base na 3πr².",
    },
    examBadge: "WAEC Core · Mensuration",
  },
  "tl-frustum-cone": {
    topicId: "tl-frustum-cone",
    title: { en: "Cone & Frustum Curved Surface Area", pcm: "Cone & Frustum CSA" },
    bigIdea: {
      en: "Unrolling a cone's curved surface gives area πrl; slicing off the top forms a frustum whose curved surface area is π(R + r)l.",
      pcm: "Cone curved surface na πrl; cut-top frustum na π(R + r)l.",
    },
    formulaLatex: "A_{\\text{cone}} = \\pi r l, \\quad A_{\\text{frustum}} = \\pi (R + r) l",
    workedExample: {
      prompt: "Frustum with R = 14 cm, r = 7 cm, slant l = 10 cm.",
      steps: [
        "R + r = 21 cm",
        "CSA = (22/7) × 21 × 10 = 660 cm²",
      ],
    },
    watchOut: {
      en: "Always add R + r before multiplying by π and slant height l.",
      pcm: "Add both radii R + r first before multiplying.",
    },
    examBadge: "WAEC Core · 3D Mensuration",
  },
  "tl-earth-latlong": {
    topicId: "tl-earth-latlong",
    title: { en: "Earth Geometry: Latitude, Longitude & Time", pcm: "Longitude & Time Zones" },
    bigIdea: {
      en: "Earth rotates 360° in 24 hours, which is 15° every 1 hour. Opposite hemispheres (N/S or E/W) add angles; same hemisphere subtracts.",
      pcm: "Earth turn 15° every 1 hour. Opposite sides (N & S, E & W) add; same side subtract.",
    },
    formulaLatex: "\\Delta t = \\frac{\\Delta \\lambda}{15^\\circ}\\text{ hours}, \\quad \\theta_{\\text{opp}} = \\alpha + \\beta",
    workedExample: {
      prompt: "Time difference between 10°E and 55°E?",
      steps: [
        "Same side (both East) → Δλ = 55° − 10° = 45°",
        "Δt = 45° ÷ 15° = 3 hours",
      ],
    },
    watchOut: {
      en: "Check E/W and N/S letters carefully: 10°W to 20°E is 30° apart, not 10°.",
      pcm: "Check E and W letters well — opposite sides add together.",
    },
    examBadge: "WAEC & JAMB Core · Earth Geometry",
  },
  "tl-linear-prog": {
    topicId: "tl-linear-prog",
    title: { en: "Linear Programming Corner-Point Theorem", pcm: "Linear Programming Max Profit" },
    bigIdea: {
      en: "Any linear objective function P = ax + by attains its maximum or minimum at one of the corner vertices of the feasible polygon.",
      pcm: "Biggest profit or lowest cost always happen at one corner point of the shaded region.",
    },
    formulaLatex: "P(x, y) = ax + by \\;\\text{ evaluated at every feasible vertex }(x_i, y_i)",
    workedExample: {
      prompt: "Maximize P = 300x + 200y at (0,5), (4,3), (6,0).",
      steps: [
        "P(0,5) = 1000; P(4,3) = 1800; P(6,0) = 1800",
        "Maximum profit = ₦1800",
      ],
    },
    watchOut: {
      en: "Test EVERY listed vertex before choosing — the highest x alone is not always optimal.",
      pcm: "Test all corners before you pick the winner.",
    },
    examBadge: "WAEC Further Maths · Optimization",
  },
  "cl-inverse-var": {
    topicId: "cl-inverse-var",
    title: { en: "Inverse Variation", pcm: "Inverse Proportion Rule" },
    bigIdea: {
      en: "When two quantities vary inversely, doubling one halves the other so their product stays constant: x₁y₁ = x₂y₂ = k.",
      pcm: "When more workers join, time drop — keep product x₁ × y₁ = x₂ × y₂ constant.",
    },
    formulaLatex: "y = \\frac{k}{x} \\iff x_1 y_1 = x_2 y_2",
    workedExample: {
      prompt: "4 nurses take 9 hours. How long for 6 nurses?",
      steps: [
        "k = 4 × 9 = 36 nurse-hours",
        "Hours = 36 ÷ 6 = 6 hours",
      ],
    },
    watchOut: {
      en: "Do not cross-multiply like direct proportion — multiply across pairs instead.",
      pcm: "No use direct ratio; multiply pair first then divide.",
    },
    examBadge: "BECE & WAEC · Variation",
  },
  "cl-quartile-iqr": {
    topicId: "cl-quartile-iqr",
    title: { en: "Quartiles & Interquartile Range (IQR)", pcm: "Quartiles & IQR Spread" },
    bigIdea: {
      en: "Sort the data first. Q₁ marks 25%, median Q₂ marks 50%, and Q₃ marks 75%. IQR = Q₃ − Q₁ measures the middle 50% spread cleanly without outliers.",
      pcm: "Sort numbers small to big. IQR = Q₃ minus Q₁ measure middle half spread.",
    },
    formulaLatex: "\\text{IQR} = Q_3 - Q_1",
    workedExample: {
      prompt: "Sorted 7 values: 10, 12, 14, 17, 19, 22, 25.",
      steps: [
        "Q₁ (2nd) = 12, Q₃ (6th) = 22",
        "IQR = 22 − 12 = 10",
      ],
    },
    watchOut: {
      en: "Range is max − min, whereas Interquartile Range is Q₃ − Q₁.",
      pcm: "Range na biggest minus smallest; IQR na Q₃ minus Q₁.",
    },
    examBadge: "WAEC Core · Statistics",
  },
  "cl-std-dev": {
    topicId: "cl-std-dev",
    title: { en: "Variance & Standard Deviation (σ)", pcm: "Standard Deviation σ" },
    bigIdea: {
      en: "Subtract the mean from every score, square each difference, average the squares to get variance σ², then take the square root to get σ.",
      pcm: "Find (x − mean)², average them to get variance, then take square root for σ.",
    },
    formulaLatex: "\\sigma = \\sqrt{\\frac{\\sum (x_i - \\bar{x})^2}{n}}",
    workedExample: {
      prompt: "Find σ for 8, 8, 12, 12 (mean = 10).",
      steps: [
        "Squared diffs: 4, 4, 4, 4 → variance σ² = 16 ÷ 4 = 4",
        "σ = √4 = 2",
      ],
    },
    watchOut: {
      en: "The most common exam slip is stopping at variance σ² and forgetting the final square root.",
      pcm: "Remember take final square root to move from variance to σ.",
    },
    examBadge: "WAEC Core · Measures of Dispersion",
  },
  "cl-exp-decay": {
    topicId: "cl-exp-decay",
    title: { en: "Exponential Growth & Half-Life Decay", pcm: "Half-Life & Doubling Rule" },
    bigIdea: {
      en: "Count how many full periods k = t / T pass, then multiply by 2^k (growth) or divide by 2^k (half-life decay).",
      pcm: "Count how many full cycles k = t ÷ T happen, then times or divide by 2^k.",
    },
    formulaLatex: "N(t) = N_0 \\left(\\frac{1}{2}\\right)^{t/T}, \\quad N_{\\text{grow}}(t) = N_0 \\cdot 2^{t/T}",
    workedExample: {
      prompt: "160 mg drug has half-life 3 h. Amount after 9 h?",
      steps: [
        "k = 9 ÷ 3 = 3 half-lives",
        "N = 160 ÷ 2³ = 160 ÷ 8 = 20 mg",
      ],
    },
    watchOut: {
      en: "Halving 3 times divides by 2³ = 8, NOT by 3 × 2 = 6.",
      pcm: "Half 3 times mean divide by 2×2×2 = 8, no be 6.",
    },
    examBadge: "WAEC Further Maths · Exponential Models",
  },
  "cl-binomial-exp": {
    topicId: "cl-binomial-exp",
    title: { en: "Binomial Theorem & Partial Fractions", pcm: "Binomial Expansion & Partial Frac" },
    bigIdea: {
      en: "For (1 + kx)ⁿ, the xʳ term is ⁿCᵣ(kx)ʳ. For distinct linear factors P/((x−a)(x−b)), cover up (x−a) and set x = a to read A immediately.",
      pcm: "Inside (1 + kx)ⁿ, x² coefficient na ⁿC₂ × k². For partial fractions, set x = a to solve A fast.",
    },
    formulaLatex: "(1 + kx)^n = \\sum_{r=0}^{n} \\binom{n}{r} k^r x^r, \\quad A = \\left.\\frac{P}{x-b}\\right|_{x=a}",
    workedExample: {
      prompt: "Coefficient of x² in (1 + 2x)⁵.",
      steps: [
        "⁵C₂ = (5 × 4) ÷ 2 = 10",
        "10 × 2² = 10 × 4 = 40",
      ],
    },
    watchOut: {
      en: "Remember to raise k to the power r too: (kx)² = k²x², not kx².",
      pcm: "Square the number k too inside (kx)².",
    },
    examBadge: "WAEC Further Maths · Algebra",
  },
  "mp-quant-apt": {
    topicId: "mp-quant-apt",
    title: { en: "Age Word Problems & Quantitative Rules", pcm: "Age Sum/Gap & Number Rules" },
    bigIdea: {
      en: "When you know the sum S and difference D of two ages, the older age is (S + D) ÷ 2. For symbol rules (a # b), test your rule on BOTH given examples before solving.",
      pcm: "When you know sum S and gap D, older age na (S + D) ÷ 2. For number pattern, test your rule on both samples first.",
    },
    formulaLatex: "x + y = S, \\; x - y = D \\implies x = \\frac{S + D}{2}, \\quad y = \\frac{S - D}{2}",
    workedExample: {
      prompt: "Seyi is 6 years older than Tobi. Their ages sum to 24. Find Seyi's age.",
      steps: [
        "Add sum + gap: 24 + 6 = 30",
        "Divide by 2: 30 ÷ 2 = 15 years (Tobi is 9; 15 + 9 = 24).",
      ],
    },
    watchOut: {
      en: "Never divide the sum by 2 and add the full gap — add (S + D) first, then divide by 2.",
      pcm: "Add sum and gap first before you divide by 2.",
    },
    examBadge: "Common Entrance · SAT Foundations",
  },
  "mk-mixture-avg": {
    topicId: "mk-mixture-avg",
    title: { en: "Weighted Averages & Mixture Equations", pcm: "Weighted Mean & Mixture Balance" },
    bigIdea: {
      en: "Multiply each grade's quantity by its unit price to get total value, then divide by total mass.",
      pcm: "Multiply each kg by im unit price first, add dem together, then divide by total kg.",
    },
    formulaLatex: "\\bar{p} = \\frac{m_1 p_1 + m_2 p_2}{m_1 + m_2}",
    workedExample: {
      prompt: "Blend 2 kg rice at ₦1,000/kg with 3 kg at ₦1,500/kg.",
      steps: [
        "Total cost = 2(1000) + 3(1500) = ₦6,500",
        "Mixture price = ₦6,500 ÷ 5 kg = ₦1,300/kg",
      ],
    },
    watchOut: {
      en: "Unless masses are equal, the mixture price is NOT the simple midpoint (p₁ + p₂)/2.",
      pcm: "When kg no equal, answer go shift closer to the heavier side.",
    },
    examBadge: "WAEC · GMAT · Digital SAT",
  },
  "fb-func-comp": {
    topicId: "fb-func-comp",
    title: { en: "Composite fg(x) & Inverse Functions f⁻¹(x)", pcm: "Composite & Inverse Functions" },
    bigIdea: {
      en: "For fg(k), evaluate the inner function g(k) first and feed that output into f. For f⁻¹(y), set f(x) = y and reverse the operations.",
      pcm: "For fg(k), work from inside out: find g(k) first, then put am inside f. For f⁻¹(y), solve f(x) = y.",
    },
    formulaLatex: "fg(x) = f\\big(g(x)\\big), \\qquad f^{-1}(y) = x \\iff f(x) = y",
    workedExample: {
      prompt: "f(x) = 3x − 2, g(x) = x² + 1. Find fg(2).",
      steps: [
        "Inner first: g(2) = 2² + 1 = 5",
        "Outer next: f(5) = 3(5) − 2 = 13",
      ],
    },
    watchOut: {
      en: "fg(x) means apply g FIRST then f — order matters, and f⁻¹(x) is the inverse function, NOT 1/f(x).",
      pcm: "Do inner g(x) first, and remember f⁻¹(x) no mean 1 divide by f(x).",
    },
    examBadge: "WAEC · IGCSE 0580 · Digital SAT",
  },
  "fb-quad-nature": {
    topicId: "fb-quad-nature",
    title: { en: "Quadratic Discriminant & Symmetric Roots α, β", pcm: "Discriminant Δ & Roots α + β" },
    bigIdea: {
      en: "Equal real roots happen when Δ = b² − 4ac = 0. Without solving for α and β, read α + β = −b/a and αβ = c/a directly.",
      pcm: "Equal roots mean b² − 4ac = 0. Also α + β = −b/a and αβ = c/a straight from the equation.",
    },
    formulaLatex: "\\Delta = b^2 - 4ac = 0, \\quad \\alpha + \\beta = -\\frac{b}{a}, \\quad \\alpha^2 + \\beta^2 = (\\alpha + \\beta)^2 - 2\\alpha\\beta",
    workedExample: {
      prompt: "Roots of x² − 5x + 3 = 0 are α, β. Find α² + β².",
      steps: [
        "α + β = 5 and αβ = 3",
        "α² + β² = 5² − 2(3) = 25 − 6 = 19",
      ],
    },
    watchOut: {
      en: "Watch the sign on α + β = −b/a, and remember α² + β² subtracts 2αβ from (α + β)².",
      pcm: "Flip sign for α + β = −b/a, and minus 2αβ from (α + β)².",
    },
    examBadge: "WAEC Further · IGCSE 0606 · SAT",
  },
  "ws-cyclic-tangent": {
    topicId: "ws-cyclic-tangent",
    title: { en: "Cyclic Quadrilaterals & Alternate Segment Theorem", pcm: "Cyclic Quad & Tangent-Chord Rule" },
    bigIdea: {
      en: "Opposite angles of a cyclic quadrilateral add up to 180°. The angle between a tangent and a chord equals the angle subtended by that chord in the alternate segment.",
      pcm: "Opposite inside angles of cyclic quad add reach 180°. Tangent-chord angle equal the angle inside the opposite segment.",
    },
    formulaLatex: "\\angle A + \\angle C = 180^\\circ, \\qquad \\angle(\\text{tangent, chord}) = \\angle_{\\text{alternate segment}}",
    workedExample: {
      prompt: "In cyclic quad ABCD, ∠ABC = 74°. Find ∠ADC.",
      steps: [
        "Opposite angles sum to 180°",
        "∠ADC = 180° − 74° = 106°",
      ],
    },
    watchOut: {
      en: "All 4 vertices of a cyclic quadrilateral must touch the circumference — do not confuse centre O with a circumference vertex.",
      pcm: "Confirm say all 4 corners touch circle edge before using 180° rule.",
    },
    examBadge: "WAEC Core · Cambridge IGCSE 0580",
  },
  "sl-data-suff": {
    topicId: "sl-data-suff",
    title: { en: "GMAT Data Sufficiency Strategy", pcm: "Data Sufficiency Logic" },
    bigIdea: {
      en: "Test Statement (1) alone first, forgetting Statement (2). Then test Statement (2) alone, forgetting (1). Combine them ONLY if neither works alone!",
      pcm: "Check (1) alone first, then check (2) alone. Only join both together if neither one fit answer am alone!",
    },
    formulaLatex: "\\text{Sufficient} \\iff \\text{Fixes ONE unique answer (no } \\pm \\text{ ambiguity)}",
    workedExample: {
      prompt: "Find x. (1) 2x = 10. (2) x² = 25.",
      steps: [
        "(1) gives x = 5 uniquely → Sufficient.",
        "(2) gives x = 5 or x = −5 → Not sufficient alone.",
      ],
    },
    watchOut: {
      en: "Watch two famous traps: even powers (x² = 16 gives ±4) and scalar-multiple equations (2x + 2y = 20 repeats x + y = 10).",
      pcm: "Watch two traps: x² = 16 get +4 and −4, and doubled equation no add new info.",
    },
    examBadge: "GMAT Quantitative · WAEC Logic",
  },
  "cl-work-rate": {
    topicId: "cl-work-rate",
    title: { en: "Combined Work & Inlet/Drain Pipe Rates", pcm: "Combined Work & Tank Pipe Rate" },
    bigIdea: {
      en: "Add fractions of the job completed per hour (1/a + 1/b), then flip the fraction to get total time. Subtract when a drain works against a tap.",
      pcm: "Add how much work each person do in 1 hour (1/a + 1/b), then flip answer find time.",
    },
    formulaLatex: "\\frac{1}{t_{\\text{together}}} = \\frac{1}{a} + \\frac{1}{b} \\implies t = \\frac{ab}{a + b}",
    workedExample: {
      prompt: "Nurse A takes 3 h and Nurse B takes 6 h. Time working together?",
      steps: [
        "1/t = 1/3 + 1/6 = 3/6 = 1/2",
        "t = 2 hours",
      ],
    },
    watchOut: {
      en: "Two helpers working together ALWAYS finish in less time than the faster helper alone!",
      pcm: "Two people together must finish faster than the fastest person alone!",
    },
    examBadge: "WAEC · GMAT · Digital SAT · IGCSE",
  },
};

function defaultFormulaForProblem(problem: GeneratedProblem): string {
  const id = problem.topicId;
  if (id.includes("perim")) return "P = 2(l + w)";
  if (id.includes("area")) return "A = l \\times w";
  if (id.includes("vol") || id.includes("cyl")) return "V = \\text{Base Area} \\times h";
  if (id.includes("interest")) return "I = \\frac{P \\times R \\times T}{100}";
  if (id.includes("compound")) return "A = P\\left(1 + \\frac{r}{100}\\right)^n";
  if (id.includes("ratio")) return "\\text{Share} = \\frac{\\text{Part}}{\\text{Total Parts}} \\times \\text{Total}";
  if (id.includes("mean")) return "\\bar{x} = \\frac{\\sum x}{n}";
  if (id.includes("ap-")) return "T_n = a + (n - 1)d";
  if (id.includes("gp-")) return "T_n = ar^{n-1}, \\quad S_\\infty = \\frac{a}{1 - r}";
  if (id.includes("cosine")) return "a^2 = b^2 + c^2 - 2bc\\cos A";
  if (id.includes("sector")) return "L = \\frac{\\theta}{360^\\circ}(2\\pi r), \\quad A = \\frac{\\theta}{360^\\circ}(\\pi r^2)";
  if (id.includes("prob")) return "P(E) = \\frac{\\text{Favourable Outcomes}}{\\text{Total Outcomes}}";
  if (id.includes("std-form")) return "a \\times 10^n, \\quad 1 \\le a < 10";
  if (id.includes("dist")) return "d = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}";
  if (id.includes("midpoint")) return "M = \\left(\\frac{x_1+x_2}{2}, \\frac{y_1+y_2}{2}\\right), \\quad m_1 m_2 = -1";
  if (id.includes("balance") || id.includes("ineq")) return "\\text{Apply the same operation to both sides}";
  return "\\text{Read given values} \\longrightarrow \\text{Apply rule} \\longrightarrow \\text{Check units}";
}

/** Hand-written primer for a topic, if one exists. */
export function getTopicPrimer(topicId: string): ConceptPrimer | undefined {
  return TOPIC_PRIMERS[topicId];
}

export function getConceptPrimer(problem: GeneratedProblem): ConceptPrimer {
  const exact = TOPIC_PRIMERS[problem.topicId];
  if (exact) return exact;

  return {
    topicId: problem.topicId,
    title: problem.topicLabel,
    bigIdea: {
      en: `${problem.hint.en} Break the question into known numbers first, then apply one clean step at a time.`,
      pcm: `${problem.hint.pcm} Separate the numbers wey question give you first, then solve am step by step.`,
    },
    formulaLatex: defaultFormulaForProblem(problem),
    workedExample: {
      prompt: `How to tackle ${problem.topicLabel.en}:`,
      steps: [
        "1. Underline the given values and the exact unit asked for.",
        `2. Core idea: ${problem.hint.en}`,
        "3. Compute carefully, then verify the sign and units match the question.",
      ],
    },
    watchOut: problem.wrongReaction,
    examBadge: problem.nerdcTag,
  };
}
