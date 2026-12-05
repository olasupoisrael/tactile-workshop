// src/lib/class-practice/further.ts
// SSS 1–3 Further Mathematics practice, term by term. Topics follow the
// chapter order of "New Further Mathematics Project" Books 1–3 (Tuttuh-Adegun
// & Adegoke, Bounty Press): SSS 1 = Book 1, SSS 2 = Book 2, SSS 3 = Book 3.
// The books are not split by term, so each book's chapters are split into
// three blocks in order (see FMP_SCHEME). Quick tricks draw on methods common
// to FMP, "Additional Mathematics for West Africa", "Hidden Facts" and IIT
// trigonometry texts, written in our own words. Every question is a
// SabiMaths original; nothing is copied from those books.
import { build, type ClassLevel, type ClassQuestion, type Term } from "./types";

export type FmpTermBlock = {
  level: ClassLevel;
  term: Term;
  book: 1 | 2 | 3;
  /** Chapter numbers and titles, in book order. */
  chapters: readonly { n: number; title: string }[];
};

const ch = (n: number, title: string) => ({ n, title });

export const FMP_SCHEME: readonly FmpTermBlock[] = [
  {
    level: "ss1",
    term: 1,
    book: 1,
    chapters: [
      ch(1, "Sets"),
      ch(2, "Binary operations"),
      ch(3, "Indices and logarithms"),
      ch(4, "Surds"),
      ch(5, "Sequences and series"),
      ch(6, "Inequalities"),
      ch(7, "Mapping and functions"),
    ],
  },
  {
    level: "ss1",
    term: 2,
    book: 1,
    chapters: [
      ch(8, "Logic"),
      ch(9, "Calculating and processing devices I"),
      ch(10, "Trigonometric ratios of the general angle"),
      ch(11, "Calculating and processing devices II"),
      ch(12, "The straight line"),
      ch(13, "Calculating and processing devices III"),
      ch(14, "Vectors I"),
    ],
  },
  {
    level: "ss1",
    term: 3,
    book: 1,
    chapters: [
      ch(15, "Relative velocity"),
      ch(16, "Vectors II"),
      ch(17, "Graphical representation of data"),
      ch(18, "Measures of central tendency"),
      ch(19, "Measures of dispersion"),
      ch(20, "Operations research"),
    ],
  },
  {
    level: "ss2",
    term: 1,
    book: 2,
    chapters: [
      ch(1, "Algebraic equations"),
      ch(2, "Polynomials"),
      ch(3, "Propositional logic"),
      ch(4, "Predicate logic"),
      ch(5, "Permutation and combination"),
      ch(6, "The binomial theorem"),
    ],
  },
  {
    level: "ss2",
    term: 2,
    book: 2,
    chapters: [
      ch(7, "Trigonometric functions"),
      ch(8, "Trigonometric ratios of compound angles"),
      ch(9, "Differential calculus"),
      ch(10, "Application of differential calculus"),
      ch(11, "The circle"),
      ch(12, "Probability"),
    ],
  },
  {
    level: "ss2",
    term: 3,
    book: 2,
    chapters: [
      ch(13, "Vectors III"),
      ch(14, "Equations of motion"),
      ch(15, "Newton's laws and their consequences"),
      ch(16, "Projectiles"),
      ch(17, "Operations research II"),
    ],
  },
  {
    level: "ss3",
    term: 1,
    book: 3,
    chapters: [
      ch(1, "Inequalities in one and two variables"),
      ch(2, "Matrices"),
      ch(3, "Determinants"),
      ch(4, "Linear transformation"),
      ch(5, "Partial fractions"),
      ch(6, "Integration"),
    ],
  },
  {
    level: "ss3",
    term: 2,
    book: 3,
    chapters: [
      ch(7, "Application of integration"),
      ch(8, "Conic sections"),
      ch(9, "Correlation and regression"),
      ch(10, "Probability distributions"),
      ch(11, "Variance"),
    ],
  },
  {
    level: "ss3",
    term: 3,
    book: 3,
    chapters: [
      ch(12, "Composition and resolution of coplanar forces"),
      ch(13, "Equilibrium"),
      ch(14, "Friction"),
      ch(15, "Mathematical modelling"),
      ch(16, "Game theory"),
    ],
  },
];

/** The FMP block for a class and term, or undefined outside SSS. */
export function getFmpBlock(level: ClassLevel, term: Term): FmpTermBlock | undefined {
  return FMP_SCHEME.find((b) => b.level === level && b.term === term);
}

export const FURTHER_QUESTIONS: readonly ClassQuestion[] = [
  // ============ SSS 1 Further Maths: New Further Mathematics Project 1 ============
  ...build("ss1", 1, [
    { t: "Sets", w: "solar-lab", q: "How many subsets does {a, b, c, d} have?", o: ["16", "8", "4", "15"], s: ["A set with n elements has 2ⁿ subsets (including ∅ and itself).", "2⁴ = 16."], h: "Proper subsets leave out the set itself: 2ⁿ − 1." },
    { t: "Sets", w: "solar-lab", q: "n(A) = 12, n(B) = 9 and n(A ∩ B) = 4. Find n(A ∪ B).", o: ["17", "21", "25", "13"], s: ["n(A ∪ B) = n(A) + n(B) − n(A ∩ B).", "12 + 9 − 4 = 17."], h: "Subtract the overlap once, or you count those elements twice." },
    { t: "Binary operations", w: "solar-lab", q: "a ∘ b = a + b + 2ab. Find 1 ∘ 2.", o: ["7", "5", "3", "9"], s: ["Replace a with 1 and b with 2.", "1 + 2 + 2 × 1 × 2 = 7."] },
    { t: "Binary operations", w: "solar-lab", q: "a * b = a + b − 3 on the real numbers. Find the identity element.", o: ["3", "0", "−3", "1"], s: ["The identity e satisfies a * e = a.", "a + e − 3 = a, so e = 3."], h: "Find the identity first; you need it to find any inverse." },
    { t: "Binary operations", w: "solar-lab", q: "a * b = a + b − 3. Find the inverse of 5.", o: ["1", "−5", "3", "−2"], s: ["The identity is 3, so 5 * x = 3.", "5 + x − 3 = 3, so x = 1."] },
    { t: "Indices and logarithms", w: "market", q: "Solve 3²ˣ = 27ˣ⁻¹.", o: ["x = 3", "x = 1", "x = −3", "x = 2"], s: ["Write both sides as powers of 3: 3²ˣ = 3³⁽ˣ⁻¹⁾.", "2x = 3x − 3, so x = 3."], h: "Make the bases the same, then equate the powers." },
    { t: "Indices and logarithms", w: "market", q: "Evaluate log₂ 32.", o: ["5", "16", "4", "6"], s: ["32 = 2⁵.", "So log₂ 32 = 5."], h: "logₐ N = x means aˣ = N. Switch to index form when stuck." },
    { t: "Indices and logarithms", w: "market", q: "Simplify log₃ 18 − log₃ 2.", o: ["2", "log₃ 16", "9", "3"], s: ["log₃ 18 − log₃ 2 = log₃ (18 ÷ 2) = log₃ 9.", "9 = 3², so the answer is 2."] },
    { t: "Surds", w: "market", q: "Rationalise 1 ÷ (√3 + √2).", o: ["√3 − √2", "√3 + √2", "(√3 − √2) ÷ 5", "1"], s: ["Multiply top and bottom by √3 − √2.", "Bottom: 3 − 2 = 1, so the answer is √3 − √2."], h: "Multiply by the conjugate: the bottom becomes a difference of two squares." },
    { t: "Surds", w: "market", q: "Simplify √50 − √18.", o: ["2√2", "√32", "4√2", "8√2"], s: ["√50 = 5√2 and √18 = 3√2.", "5√2 − 3√2 = 2√2."], h: "Pull out the largest perfect square factor before adding or subtracting." },
    { t: "Sequences and series", w: "football", q: "The 3rd term of a G.P. is 12 and the 6th term is 96. Find the first term.", o: ["3", "2", "6", "1.5"], s: ["ar⁵ ÷ ar² = r³ = 96 ÷ 12 = 8, so r = 2.", "ar² = 12 gives 4a = 12, so a = 3."], h: "Divide one G.P. term by another to remove a and find r." },
    { t: "Sequences and series", w: "football", q: "Find the sum of the first 20 terms of the A.P. 2, 5, 8, …", o: ["610", "590", "620", "305"], s: ["Sₙ = n/2 [2a + (n − 1)d], with a = 2, d = 3.", "10 × (4 + 57) = 610."] },
    { t: "Inequalities", w: "football", q: "Solve 3 − 2x < 7.", o: ["x > −2", "x < −2", "x > 2", "x < 5"], s: ["Subtract 3: −2x < 4.", "Divide by −2 and reverse the sign: x > −2."], h: "Dividing or multiplying by a negative number flips the inequality sign." },
    { t: "Inequalities", w: "football", q: "Which region is described by y > x + 1?", o: ["Above the line y = x + 1", "Below the line y = x + 1", "On the line y = x + 1", "Left of the y-axis"], s: ["Test (0, 5): 5 > 1 ✓, and (0, 5) is above the line.", "So y > x + 1 is the region above the line (line drawn broken)."], h: "Test the origin (0, 0) unless the line passes through it." },
    { t: "Mapping and functions", w: "football", q: "f(x) = (x + 5) ÷ 2. Find f⁻¹(x).", o: ["2x − 5", "2x + 5", "(x − 5) ÷ 2", "x ÷ 2 − 5"], s: ["y = (x + 5) ÷ 2, so 2y = x + 5 and x = 2y − 5.", "f⁻¹(x) = 2x − 5."], h: "Write y = f(x), make x the subject, then swap the letters." },
    { t: "Mapping and functions", w: "football", q: "f(x) = x + 1 and g(x) = 2x. Find g(f(x)).", o: ["2x + 2", "2x + 1", "2x² + 2x", "x + 2"], s: ["Put f(x) into g: g(x + 1) = 2(x + 1).", "= 2x + 2."], h: "g∘f means do f first, then g." },
    { t: "Mapping and functions", w: "football", q: "Is f(x) = x² (on all real numbers) one-to-one?", o: ["No, because f(2) = f(−2)", "Yes, every x has one image", "Yes, because it is a curve", "No, because f(0) = 0"], s: ["One-to-one means different inputs give different outputs.", "f(2) = 4 = f(−2), so it is not one-to-one."] },
  ], "further"),
  ...build("ss1", 2, [
    { t: "Logic", w: "solar-lab", q: "What is the contrapositive of p ⇒ q?", o: ["~q ⇒ ~p", "q ⇒ p", "~p ⇒ ~q", "p ∧ ~q"], s: ["Contrapositive: negate both parts and swap them.", "~q ⇒ ~p (it is equivalent to p ⇒ q)."], h: "Converse swaps, inverse negates, contrapositive does both." },
    { t: "Logic", w: "solar-lab", q: "p is true and q is false. What is the truth value of p ∧ q?", o: ["False", "True", "Cannot tell", "Both"], s: ["p ∧ q is true only when both p and q are true.", "q is false, so p ∧ q is false."] },
    { t: "Calculating and processing devices I", w: "solar-lab", q: "A slide rule multiplies numbers by adding lengths. Which idea makes this work?", o: ["Logarithms", "Surds", "Vectors", "Binary numbers"], s: ["The scales are marked by logarithms.", "log (ab) = log a + log b, so adding lengths multiplies the numbers."] },
    { t: "Calculating and processing devices I", w: "solar-lab", q: "Napier's bones were made mainly to help with:", o: ["multiplication", "drawing graphs", "measuring angles", "storing data"], s: ["Each rod holds a column of multiples.", "Reading across the rods gives products, so they speed up multiplication."] },
    { t: "Trigonometric ratios of the general angle", w: "workshop", q: "Find the exact value of sin 210°.", o: ["−1/2", "1/2", "−√3/2", "√3/2"], s: ["210° is in the third quadrant, where sine is negative.", "Reference angle 210° − 180° = 30°, so sin 210° = −sin 30° = −1/2."], h: "CAST: All positive in Q1, Sine in Q2, Tan in Q3, Cos in Q4." },
    { t: "Trigonometric ratios of the general angle", w: "workshop", q: "What is tan 60°?", o: ["√3", "1/√3", "1", "√3/2"], s: ["tan 60° = sin 60° ÷ cos 60° = (√3/2) ÷ (1/2).", "= √3."] },
    { t: "Trigonometric ratios of the general angle", w: "workshop", q: "sin θ = 3/5 and θ is obtuse. Find cos θ.", o: ["−4/5", "4/5", "−3/4", "3/4"], s: ["cos²θ = 1 − sin²θ = 16/25, so cos θ = ±4/5.", "Obtuse angles are in Q2, where cosine is negative: −4/5."], h: "Get the size from a 3-4-5 triangle, then the sign from the quadrant." },
    { t: "Calculating and processing devices II", w: "solar-lab", q: "Convert 1011₂ to base ten.", o: ["11", "13", "1011", "9"], s: ["1×8 + 0×4 + 1×2 + 1×1.", "= 11."] },
    { t: "Calculating and processing devices II", w: "solar-lab", q: "Find 101₂ + 11₂, in base two.", o: ["1000₂", "112₂", "110₂", "1110₂"], s: ["5 + 3 = 8 in base ten.", "8 = 1000₂."], h: "In binary, 1 + 1 = 10: write 0 and carry 1." },
    { t: "The straight line", w: "motor-park", q: "Find the gradient of the line through (−1, 4) and (3, −4).", o: ["−2", "2", "−1/2", "0"], s: ["m = (−4 − 4) ÷ (3 − (−1)).", "= −8 ÷ 4 = −2."] },
    { t: "The straight line", w: "motor-park", q: "Find the perpendicular distance from (0, 0) to the line 3x + 4y − 10 = 0.", o: ["2", "10", "5", "10/7"], s: ["d = |ax₀ + by₀ + c| ÷ √(a² + b²).", "= |−10| ÷ 5 = 2."] },
    { t: "The straight line", w: "motor-park", q: "A line is perpendicular to y = 2x + 1. What is its gradient?", o: ["−1/2", "2", "1/2", "−2"], s: ["Perpendicular gradients multiply to −1.", "m × 2 = −1, so m = −1/2."], h: "Perpendicular: flip the gradient and change its sign." },
    { t: "Calculating and processing devices III", w: "solar-lab", q: "In a flowchart, which box shape shows a decision (a yes/no question)?", o: ["Diamond", "Rectangle", "Oval", "Parallelogram"], s: ["Ovals start and stop, rectangles process, parallelograms show input/output.", "A decision uses a diamond with two exits."] },
    { t: "Calculating and processing devices III", w: "solar-lab", q: "A flowchart sets x = 1, then keeps doing x = 2x while x < 10. What value of x is printed at the end?", o: ["16", "8", "10", "32"], s: ["x goes 1, 2, 4, 8, 16.", "At 16 the test x < 10 fails, so 16 is printed."], h: "Trace a loop in a table: write the value after every pass." },
    { t: "Vectors I", w: "motor-park", q: "A is (1, 2) and B is (4, 6). Find the vector AB.", o: ["3i + 4j", "5i + 8j", "−3i − 4j", "4i + 3j"], s: ["AB = B − A = (4 − 1)i + (6 − 2)j.", "= 3i + 4j."], h: "AB = position of B minus position of A (end minus start)." },
    { t: "Vectors I", w: "motor-park", q: "Find the unit vector in the direction of 3i + 4j.", o: ["(3i + 4j)/5", "(3i + 4j)/7", "3i + 4j", "(4i + 3j)/5"], s: ["|3i + 4j| = √(9 + 16) = 5.", "Unit vector = vector ÷ magnitude = (3i + 4j)/5."] },
  ], "further"),
  ...build("ss1", 3, [
    { t: "Relative velocity", w: "motor-park", q: "Car P moves east at 60 km/h and car Q moves north at 80 km/h. Find the speed of P relative to Q.", o: ["100 km/h", "140 km/h", "20 km/h", "70 km/h"], s: ["Velocity of P relative to Q = v_P − v_Q.", "The two are at right angles: √(60² + 80²) = 100 km/h."], h: "Relative velocity of A to B is v_A − v_B: add B's velocity reversed." },
    { t: "Relative velocity", w: "motor-park", q: "Two buses move in the same direction at 70 km/h and 50 km/h. What is the speed of the faster relative to the slower?", o: ["20 km/h", "120 km/h", "60 km/h", "35 km/h"], s: ["Same direction: subtract.", "70 − 50 = 20 km/h."] },
    { t: "Vectors II", w: "motor-park", q: "Find (2i + 3j) · (4i − j).", o: ["5", "11", "8i − 3j", "−5"], s: ["Multiply matching parts and add: 2 × 4 + 3 × (−1).", "8 − 3 = 5. A dot product is a number, not a vector."] },
    { t: "Vectors II", w: "motor-park", q: "3i + kj is perpendicular to 2i − 6j. Find k.", o: ["1", "−1", "3", "6"], s: ["Perpendicular vectors have dot product 0.", "6 − 6k = 0, so k = 1."], h: "Perpendicular ⇔ dot product = 0." },
    { t: "Vectors II", w: "motor-park", q: "Find the angle between i and i + j.", o: ["45°", "90°", "30°", "60°"], s: ["cos θ = (i · (i + j)) ÷ (|i||i + j|) = 1 ÷ √2.", "θ = 45°."] },
    { t: "Graphical representation of data", w: "clinic", q: "In a pie chart of 60 students, 15 walk to school. What angle shows walkers?", o: ["90°", "15°", "60°", "25°"], s: ["Angle = (15 ÷ 60) × 360°.", "= 90°."] },
    { t: "Graphical representation of data", w: "clinic", q: "On a histogram with unequal class widths, the height of each bar shows:", o: ["frequency density", "frequency", "class width", "cumulative frequency"], s: ["Area must be proportional to frequency.", "So height = frequency ÷ class width (frequency density)."], h: "Unequal widths: always divide frequency by width before drawing." },
    { t: "Measures of central tendency", w: "clinic", q: "Find the median of 7, 3, 9, 3, 5, 8.", o: ["6", "5", "3", "35/6"], s: ["In order: 3, 3, 5, 7, 8, 9.", "Median = (5 + 7) ÷ 2 = 6."], h: "Always arrange the data in order before picking the median." },
    { t: "Measures of central tendency", w: "clinic", q: "Using an assumed mean of 50, the deviations of five scores add up to 15. Find the true mean.", o: ["53", "65", "50", "47"], s: ["Mean = A + Σd ÷ n.", "50 + 15 ÷ 5 = 53."], h: "Assumed mean keeps numbers small: x̄ = A + Σfd ÷ Σf." },
    { t: "Measures of dispersion", w: "clinic", q: "Find the mean deviation of 1, 3, 5.", o: ["4/3", "2", "3", "8/3"], s: ["Mean = 3. Absolute deviations: 2, 0, 2.", "Mean deviation = 4 ÷ 3 = 4/3."] },
    { t: "Measures of dispersion", w: "clinic", q: "A set of marks has mean 40 and standard deviation 6. Find the coefficient of variation.", o: ["15%", "6.67%", "24%", "34%"], s: ["C.V. = (standard deviation ÷ mean) × 100%.", "(6 ÷ 40) × 100% = 15%."], h: "Use the coefficient of variation to compare spread when the means differ." },
    { t: "Measures of dispersion", w: "clinic", q: "What is the standard deviation of 3, 3, 3, 3?", o: ["0", "3", "1", "9"], s: ["Every value equals the mean, so every deviation is 0.", "Standard deviation = 0."] },
    { t: "Operations research", w: "market", q: "Maximise P = 3x + 2y subject to x + y ≤ 4, x ≤ 3, x ≥ 0, y ≥ 0.", o: ["11", "12", "9", "8"], s: ["Corners of the feasible region: (0, 0), (3, 0), (3, 1), (0, 4).", "P = 0, 9, 11, 8. The maximum is 11 at (3, 1)."], h: "The best value of a linear objective is always at a corner of the region." },
    { t: "Operations research", w: "market", q: "In linear programming, the region where every constraint is satisfied is called the:", o: ["feasible region", "objective function", "optimal point", "boundary line"], s: ["Each constraint shades part of the plane.", "The part satisfying all of them is the feasible region."] },
  ], "further"),

  // ============ SSS 2 Further Maths: New Further Mathematics Project 2 ============
  ...build("ss2", 1, [
    { t: "Algebraic equations", w: "football", q: "Find the quadratic equation whose roots are 2 and −3.", o: ["x² + x − 6 = 0", "x² − x − 6 = 0", "x² + x + 6 = 0", "x² − 5x + 6 = 0"], s: ["x² − (sum)x + (product) = 0.", "Sum = −1, product = −6: x² + x − 6 = 0."], h: "x² − (sum of roots)x + (product of roots) = 0." },
    { t: "Algebraic equations", w: "football", q: "α and β are roots with α + β = 4 and αβ = 1. Find α² + β².", o: ["14", "16", "15", "18"], s: ["α² + β² = (α + β)² − 2αβ.", "= 16 − 2 = 14."], h: "Rewrite any symmetric expression using α + β and αβ only." },
    { t: "Algebraic equations", w: "football", q: "Find the value of k for which x² + kx + 9 = 0 has equal roots (k > 0).", o: ["6", "3", "9", "18"], s: ["Equal roots: b² − 4ac = 0.", "k² − 36 = 0, so k = 6."], h: "b² − 4ac > 0: two real roots; = 0: equal roots; < 0: no real roots." },
    { t: "Polynomials", w: "football", q: "(x − 2) is a factor of x³ − 3x² + kx − 2. Find k.", o: ["3", "−3", "2", "5"], s: ["Factor theorem: f(2) = 0.", "8 − 12 + 2k − 2 = 0, so 2k = 6 and k = 3."], h: "For a factor (x − a), substitute x = a and set the result to 0." },
    { t: "Polynomials", w: "football", q: "Find the remainder when 2x³ + x − 5 is divided by x + 1.", o: ["−8", "−2", "2", "8"], s: ["For a divisor (x + 1), substitute x = −1.", "2(−1) + (−1) − 5 = −8."] },
    { t: "Propositional logic", w: "solar-lab", q: "When is the statement p ⇒ q false?", o: ["When p is true and q is false", "When p is false and q is true", "When both are false", "When both are true"], s: ["An implication only fails when a true premise leads to a false conclusion."] },
    { t: "Propositional logic", w: "solar-lab", q: "p ∨ ~p is always true. Such a statement is called a:", o: ["tautology", "contradiction", "converse", "premise"], s: ["Whatever p is, one of p and ~p is true.", "A statement true in every row of the truth table is a tautology."] },
    { t: "Predicate logic", w: "solar-lab", q: "What is the negation of “All the students passed”?", o: ["Some students did not pass.", "No student passed.", "All the students failed.", "Some students passed."], s: ["To deny “all passed”, you only need one who did not pass.", "~(∀x P(x)) is ∃x ~P(x): some did not pass."], h: "Negating swaps the quantifier: “all” becomes “some … not”." },
    { t: "Predicate logic", w: "solar-lab", q: "The symbol ∃ is read as:", o: ["there exists", "for all", "implies", "is an element of"], s: ["∀ means “for all” (universal quantifier).", "∃ means “there exists” (existential quantifier)."] },
    { t: "Permutation and combination", w: "clinic", q: "Evaluate ⁶P₂.", o: ["30", "15", "12", "36"], s: ["ⁿPᵣ = n! ÷ (n − r)!.", "6 × 5 = 30."] },
    { t: "Permutation and combination", w: "clinic", q: "In how many ways can 5 people sit round a circular table?", o: ["24", "120", "60", "5"], s: ["Fix one person to remove the rotations.", "Arrange the other 4: 4! = 24."], h: "Circular arrangements of n things: (n − 1)!." },
    { t: "Permutation and combination", w: "clinic", q: "How many different arrangements of the letters of LEVEL are there?", o: ["30", "120", "60", "20"], s: ["5 letters with L twice and E twice.", "5! ÷ (2! × 2!) = 120 ÷ 4 = 30."], h: "Divide by the factorial of each repeated letter's count." },
    { t: "Permutation and combination", w: "clinic", q: "Evaluate ⁷C₃.", o: ["35", "210", "21", "42"], s: ["ⁿCᵣ = n! ÷ [r!(n − r)!].", "(7 × 6 × 5) ÷ (3 × 2 × 1) = 35."], h: "Order matters → permutation; just choosing → combination." },
    { t: "The binomial theorem", w: "football", q: "Find the coefficient of x³ in (1 + x)⁵.", o: ["10", "5", "15", "20"], s: ["The coefficient is ⁵C₃.", "⁵C₃ = 10."] },
    { t: "The binomial theorem", w: "football", q: "Find the term independent of x in (x + 1/x)⁴.", o: ["6", "4", "1", "12"], s: ["General term ⁴Cᵣ x⁴⁻ʳ (1/x)ʳ = ⁴Cᵣ x⁴⁻²ʳ.", "4 − 2r = 0 gives r = 2: ⁴C₂ = 6."], h: "Write the general term, collect powers of x, and set the power you want." },
  ], "further"),
  ...build("ss2", 2, [
    { t: "Trigonometric functions", w: "workshop", q: "What is the period of y = sin 2x?", o: ["180°", "360°", "720°", "90°"], s: ["sin x repeats every 360°.", "sin 2x repeats twice as fast: every 180°."], h: "Period of sin kx or cos kx is 360° ÷ k." },
    { t: "Trigonometric functions", w: "workshop", q: "Convert 135° to radians.", o: ["3π/4", "2π/3", "5π/6", "3π/2"], s: ["Multiply by π/180.", "135 × π/180 = 3π/4."] },
    { t: "Trigonometric functions", w: "workshop", q: "Find the greatest value of 3 sin x + 4 cos x.", o: ["5", "7", "1", "12"], s: ["Write it as R sin(x + α) with R = √(3² + 4²).", "R = 5, and the sine part is at most 1, so the greatest value is 5."], h: "a sin x + b cos x always lies between −√(a² + b²) and +√(a² + b²)." },
    { t: "Trigonometric ratios of compound angles", w: "workshop", q: "Find the exact value of sin 75°.", o: ["(√6 + √2)/4", "(√6 − √2)/4", "(√3 + 1)/2", "√3/2"], s: ["sin 75° = sin(45° + 30°) = sin 45° cos 30° + cos 45° sin 30°.", "= (√2/2)(√3/2) + (√2/2)(1/2) = (√6 + √2)/4."], h: "Split awkward angles into 30°, 45°, 60° and use the compound angle formulas." },
    { t: "Trigonometric ratios of compound angles", w: "workshop", q: "Simplify 2 sin 15° cos 15°.", o: ["1/2", "√3/2", "1", "1/4"], s: ["2 sin A cos A = sin 2A.", "sin 30° = 1/2."], h: "Spot double-angle shapes: 2 sin A cos A, cos²A − sin²A." },
    { t: "Differential calculus", w: "football", q: "Differentiate (3x + 1)⁴.", o: ["12(3x + 1)³", "4(3x + 1)³", "3(3x + 1)³", "12(3x + 1)⁴"], s: ["Chain rule: bring down the power, reduce it by one, multiply by the inside's derivative.", "4(3x + 1)³ × 3 = 12(3x + 1)³."], h: "Chain rule: differentiate the outside, keep the inside, multiply by the inside's derivative." },
    { t: "Differential calculus", w: "football", q: "Differentiate x sin x.", o: ["sin x + x cos x", "cos x", "x cos x", "sin x − x cos x"], s: ["Product rule: u′v + uv′ with u = x, v = sin x.", "1 × sin x + x × cos x."] },
    { t: "Differential calculus", w: "football", q: "Differentiate sin 3x.", o: ["3 cos 3x", "cos 3x", "−3 cos 3x", "3 sin 3x"], s: ["d(sin u)/dx = cos u × du/dx.", "cos 3x × 3 = 3 cos 3x."] },
    { t: "Application of differential calculus", w: "football", q: "s = t³ − 2t metres. Find the velocity at t = 2 s.", o: ["10 m/s", "4 m/s", "12 m/s", "8 m/s"], s: ["v = ds/dt = 3t² − 2.", "At t = 2: 12 − 2 = 10 m/s."], h: "Displacement → velocity → acceleration: differentiate each time." },
    { t: "Application of differential calculus", w: "football", q: "Find the maximum value of y = 4x − x².", o: ["4", "2", "0", "8"], s: ["dy/dx = 4 − 2x = 0 gives x = 2.", "y = 8 − 4 = 4."], h: "Set dy/dx = 0; if d²y/dx² < 0 it is a maximum." },
    { t: "Application of differential calculus", w: "football", q: "Find the gradient of the tangent to y = x³ at x = 1.", o: ["3", "1", "6", "0"], s: ["dy/dx = 3x².", "At x = 1: 3."] },
    { t: "The circle", w: "motor-park", q: "Find the centre and radius of x² + y² − 4x + 6y − 3 = 0.", o: ["Centre (2, −3), radius 4", "Centre (−2, 3), radius 4", "Centre (2, −3), radius 3", "Centre (4, −6), radius 16"], s: ["Complete the squares: (x − 2)² + (y + 3)² = 3 + 4 + 9 = 16.", "Centre (2, −3), radius 4."], h: "For x² + y² + 2gx + 2fy + c = 0: centre (−g, −f), r = √(g² + f² − c)." },
    { t: "The circle", w: "motor-park", q: "Find the equation of the circle with centre (1, −2) and radius 3.", o: ["(x − 1)² + (y + 2)² = 9", "(x + 1)² + (y − 2)² = 9", "(x − 1)² + (y + 2)² = 3", "(x − 1)² + (y − 2)² = 9"], s: ["(x − a)² + (y − b)² = r² with (a, b) = (1, −2).", "(x − 1)² + (y + 2)² = 9."] },
    { t: "Probability", w: "clinic", q: "Two cards are drawn without replacement from 3 red and 2 black. Find P(both red).", o: ["3/10", "9/25", "3/5", "1/5"], s: ["First red: 3/5. Second red, with one red gone: 2/4.", "3/5 × 2/4 = 6/20 = 3/10."], h: "Without replacement, the second fraction has one fewer on top and bottom." },
    { t: "Probability", w: "clinic", q: "P(A) = 0.5, P(B) = 0.4 and P(A ∩ B) = 0.2. Find P(A | B).", o: ["0.5", "0.4", "0.2", "0.8"], s: ["P(A | B) = P(A ∩ B) ÷ P(B).", "0.2 ÷ 0.4 = 0.5."] },
  ], "further"),
  ...build("ss2", 3, [
    { t: "Vectors III", w: "motor-park", q: "Find i × j.", o: ["k", "−k", "0", "1"], s: ["i, j, k follow a cycle: i × j = k, j × k = i, k × i = j.", "So i × j = k."], h: "Going backwards round the i → j → k cycle gives a minus sign." },
    { t: "Vectors III", w: "motor-park", q: "Find the area of the parallelogram with sides 3i and 2j.", o: ["6", "5", "13", "√13"], s: ["Area = |a × b| = |3i × 2j| = |6k|.", "= 6 square units."] },
    { t: "Equations of motion", w: "motor-park", q: "A car starts from rest and accelerates at 2 m/s² for 5 s. Find its final speed.", o: ["10 m/s", "7 m/s", "25 m/s", "2.5 m/s"], s: ["v = u + at.", "0 + 2 × 5 = 10 m/s."], h: "List u, v, a, s, t; pick the equation without the one you don't know or need." },
    { t: "Equations of motion", w: "motor-park", q: "A body moving at 20 m/s brakes to rest with deceleration 4 m/s². How far does it travel while braking?", o: ["50 m", "100 m", "80 m", "5 m"], s: ["v² = u² + 2as: 0 = 400 − 8s.", "s = 50 m."] },
    { t: "Newton's laws and their consequences", w: "motor-park", q: "A 3 kg body accelerates at 4 m/s². Find the resultant force on it.", o: ["12 N", "7 N", "0.75 N", "1.33 N"], s: ["F = ma.", "3 × 4 = 12 N."] },
    { t: "Newton's laws and their consequences", w: "motor-park", q: "A 60 kg man stands in a lift accelerating upwards at 2 m/s². Find the reaction of the floor. (g = 10 m/s²)", o: ["720 N", "600 N", "480 N", "120 N"], s: ["Upwards: R − mg = ma.", "R = 60(10 + 2) = 720 N."], h: "Lift going up faster: R = m(g + a). Going down faster: R = m(g − a)." },
    { t: "Newton's laws and their consequences", w: "motor-park", q: "Masses of 3 kg and 2 kg hang over a smooth pulley. Find the acceleration. (g = 10 m/s²)", o: ["2 m/s²", "10 m/s²", "5 m/s²", "1 m/s²"], s: ["Net force = (3 − 2)g = 10 N; total mass 5 kg.", "a = 10 ÷ 5 = 2 m/s²."] },
    { t: "Newton's laws and their consequences", w: "motor-park", q: "A pump does 600 J of work in 20 s. Find its power.", o: ["30 W", "12,000 W", "580 W", "3 W"], s: ["Power = work ÷ time.", "600 ÷ 20 = 30 W."] },
    { t: "Projectiles", w: "motor-park", q: "A ball is projected at 20 m/s at 30° above the horizontal. Find its time of flight. (g = 10 m/s²)", o: ["2 s", "4 s", "1 s", "3.46 s"], s: ["T = 2u sin θ ÷ g.", "2 × 20 × 0.5 ÷ 10 = 2 s."], h: "Split u into u cos θ (steady, sideways) and u sin θ (slowed by g, upwards)." },
    { t: "Projectiles", w: "motor-park", q: "A stone is projected at 20 m/s at 45°. Find its horizontal range. (g = 10 m/s²)", o: ["40 m", "20 m", "80 m", "28.3 m"], s: ["R = u² sin 2θ ÷ g.", "400 × sin 90° ÷ 10 = 40 m."], h: "For a fixed speed, 45° gives the greatest range." },
    { t: "Projectiles", w: "motor-park", q: "A ball is projected at 20 m/s at 30°. Find its greatest height. (g = 10 m/s²)", o: ["5 m", "10 m", "20 m", "2.5 m"], s: ["H = u² sin²θ ÷ 2g.", "400 × 0.25 ÷ 20 = 5 m."] },
    { t: "Operations research II", w: "market", q: "A shop sells 1,000 bags of rice a year. Each order costs ₦20 and holding one bag for a year costs ₦1. Find the economic order quantity.", o: ["200 bags", "100 bags", "20 bags", "400 bags"], s: ["EOQ = √(2DS ÷ H) = √(2 × 1000 × 20 ÷ 1).", "√40,000 = 200 bags."], h: "EOQ balances ordering cost against holding cost: √(2 × demand × order cost ÷ holding cost)." },
    { t: "Operations research II", w: "market", q: "In a replacement model, a machine should be replaced when:", o: ["its average yearly cost starts to rise", "it is one year old", "its price falls", "it breaks down for the first time"], s: ["Running costs rise as a machine ages, while the purchase cost is spread over more years.", "The best time is when the average cost per year is lowest, just before it starts rising."] },
  ], "further"),

  // ============ SSS 3 Further Maths: New Further Mathematics Project 3 ============
  ...build("ss3", 1, [
    { t: "Inequalities in one and two variables", w: "football", q: "Solve (x − 1)(x − 4) > 0.", o: ["x < 1 or x > 4", "1 < x < 4", "x > 4 only", "x < 1 only"], s: ["The product is positive when both factors have the same sign.", "That happens outside the roots: x < 1 or x > 4."], h: "For (x − a)(x − b) with a < b: > 0 means outside a and b; < 0 means between." },
    { t: "Inequalities in one and two variables", w: "football", q: "Solve x² − 9 ≤ 0.", o: ["−3 ≤ x ≤ 3", "x ≤ 3", "x ≤ −3 or x ≥ 3", "x ≥ −3"], s: ["(x − 3)(x + 3) ≤ 0.", "Less than or equal to zero lies between the roots: −3 ≤ x ≤ 3."] },
    { t: "Matrices", w: "solar-lab", q: "A has rows (1, 2) and (0, 1); B is the column (3, 4). Find AB.", o: ["column (11, 4)", "column (3, 8)", "column (7, 4)", "column (11, 3)"], s: ["Row 1: 1 × 3 + 2 × 4 = 11.", "Row 2: 0 × 3 + 1 × 4 = 4."], h: "Row × column: multiply across the row and down the column, then add." },
    { t: "Matrices", w: "solar-lab", q: "A is a 2 × 3 matrix and B is a 3 × 4 matrix. What is the order of AB?", o: ["2 × 4", "3 × 3", "4 × 2", "AB does not exist"], s: ["The inner numbers (3 and 3) match, so AB exists.", "The outer numbers give the order: 2 × 4."] },
    { t: "Determinants", w: "solar-lab", q: "Find the determinant of the matrix with rows (2, 3) and (1, 4).", o: ["5", "11", "−5", "8"], s: ["det = ad − bc.", "2 × 4 − 3 × 1 = 5."] },
    { t: "Determinants", w: "solar-lab", q: "For what value of k has the matrix with rows (k, 2) and (3, 6) no inverse?", o: ["1", "0", "2", "−1"], s: ["No inverse when the determinant is 0.", "6k − 6 = 0, so k = 1."], h: "Singular matrix ⇔ determinant 0 ⇔ no inverse." },
    { t: "Determinants", w: "solar-lab", q: "Find the determinant of the 3 × 3 matrix with rows (1, 0, 0), (0, 2, 0) and (0, 0, 3).", o: ["6", "0", "1", "5"], s: ["For a diagonal (or triangular) matrix, multiply the diagonal.", "1 × 2 × 3 = 6."] },
    { t: "Linear transformation", w: "solar-lab", q: "Find the image of (2, 3) under a rotation of 90° anticlockwise about the origin.", o: ["(−3, 2)", "(3, −2)", "(−2, −3)", "(3, 2)"], s: ["The matrix is rows (0, −1) and (1, 0).", "(0 × 2 − 1 × 3, 1 × 2 + 0 × 3) = (−3, 2)."], h: "Find a transformation's matrix by seeing where it sends (1, 0) and (0, 1)." },
    { t: "Linear transformation", w: "solar-lab", q: "Which matrix reflects points in the x-axis?", o: ["rows (1, 0) and (0, −1)", "rows (−1, 0) and (0, 1)", "rows (0, 1) and (1, 0)", "rows (−1, 0) and (0, −1)"], s: ["Reflection in the x-axis keeps x and changes the sign of y.", "(1, 0) stays (1, 0); (0, 1) goes to (0, −1)."] },
    { t: "Linear transformation", w: "solar-lab", q: "A transformation has matrix with rows (3, 0) and (0, 3). A shape of area 5 is transformed. Find the new area.", o: ["45", "15", "30", "5"], s: ["Area scale factor = |determinant| = 9.", "5 × 9 = 45."] },
    { t: "Partial fractions", w: "football", q: "Express 1 ÷ [x(x + 1)] in partial fractions.", o: ["1/x − 1/(x + 1)", "1/x + 1/(x + 1)", "1/(x + 1) − 1/x", "2/x − 1/(x + 1)"], s: ["1 = A(x + 1) + Bx.", "x = 0: A = 1. x = −1: B = −1."], h: "Cover-up: hide one factor and put its root into what is left." },
    { t: "Partial fractions", w: "football", q: "(5x + 1) ÷ [(x − 1)(x + 2)] = A/(x − 1) + B/(x + 2). Find A.", o: ["2", "3", "1", "6"], s: ["Cover (x − 1) and put x = 1 into the rest: (5 + 1) ÷ (1 + 2).", "A = 6 ÷ 3 = 2."] },
    { t: "Integration", w: "football", q: "Evaluate the integral of 2x dx from x = 1 to x = 2.", o: ["3", "4", "2", "1"], s: ["∫2x dx = x².", "2² − 1² = 3."] },
    { t: "Integration", w: "football", q: "Find ∫ sin x dx.", o: ["−cos x + c", "cos x + c", "−sin x + c", "sin x cos x + c"], s: ["d(cos x)/dx = −sin x.", "So ∫ sin x dx = −cos x + c."], h: "Check any integral by differentiating your answer." },
    { t: "Integration", w: "football", q: "Find ∫ 2x/(x² + 1) dx.", o: ["ln(x² + 1) + c", "2 ln(x² + 1) + c", "x² ln x + c", "1/(x² + 1) + c"], s: ["The top, 2x, is the derivative of the bottom, x² + 1.", "∫ f′(x)/f(x) dx = ln|f(x)| + c."], h: "If the top is the derivative of the bottom, the answer is ln of the bottom." },
  ], "further"),
  ...build("ss3", 2, [
    { t: "Application of integration", w: "football", q: "Find the area under y = x² from x = 0 to x = 3.", o: ["9", "27", "3", "6"], s: ["∫x² dx = x³/3.", "27/3 − 0 = 9."] },
    { t: "Application of integration", w: "football", q: "The region under y = x from x = 0 to x = 3 is rotated about the x-axis. Find the volume.", o: ["9π", "3π", "27π", "9π/2"], s: ["V = π∫y² dx = π∫₀³ x² dx.", "= π × 27/3 = 9π."], h: "Volume about the x-axis: π∫y² dx. Square y before integrating." },
    { t: "Application of integration", w: "motor-park", q: "A particle's velocity is v = 3t² m/s. How far does it travel from t = 0 to t = 2?", o: ["8 m", "12 m", "6 m", "24 m"], s: ["Distance = ∫v dt = [t³] from 0 to 2.", "= 8 m."] },
    { t: "Conic sections", w: "motor-park", q: "Find the focus of the parabola y² = 8x.", o: ["(2, 0)", "(8, 0)", "(0, 2)", "(4, 0)"], s: ["Compare with y² = 4ax: 4a = 8, so a = 2.", "Focus = (a, 0) = (2, 0)."], h: "Match y² = 4ax: focus (a, 0), directrix x = −a." },
    { t: "Conic sections", w: "motor-park", q: "Find the foci of the ellipse x²/25 + y²/9 = 1.", o: ["(±4, 0)", "(±5, 0)", "(±3, 0)", "(0, ±4)"], s: ["a = 5, b = 3, and c² = a² − b² = 16.", "c = 4, so the foci are (±4, 0)."], h: "Ellipse: c² = a² − b². Hyperbola: c² = a² + b²." },
    { t: "Correlation and regression", w: "clinic", q: "For 5 pairs of ranks, Σd² = 4. Find Spearman's rank correlation coefficient.", o: ["0.8", "0.2", "0.96", "−0.8"], s: ["r = 1 − 6Σd² ÷ [n(n² − 1)].", "1 − 24 ÷ 120 = 0.8."], h: "Σd = 0 always: use it to check your rank differences." },
    { t: "Correlation and regression", w: "clinic", q: "A correlation coefficient of −1 means:", o: ["perfect negative correlation", "no correlation", "perfect positive correlation", "a weak negative link"], s: ["−1 means the points lie exactly on a line sloping downwards."] },
    { t: "Correlation and regression", w: "clinic", q: "The regression line of y on x always passes through:", o: ["(x̄, ȳ)", "the origin", "(0, ȳ)", "the first data point"], s: ["The least squares line is built around the means.", "So it passes through (x̄, ȳ)."] },
    { t: "Probability distributions", w: "clinic", q: "X is binomial with n = 10 and p = 0.3. Find the mean of X.", o: ["3", "0.3", "7", "2.1"], s: ["Mean of a binomial distribution = np.", "10 × 0.3 = 3."] },
    { t: "Probability distributions", w: "clinic", q: "Scores are normal with mean 50 and standard deviation 5. Find the z-score of 60.", o: ["2", "10", "0.5", "−2"], s: ["z = (x − μ) ÷ σ.", "(60 − 50) ÷ 5 = 2."], h: "Turn every normal question into z first, then use the table." },
    { t: "Probability distributions", w: "clinic", q: "A fair coin is tossed 3 times. Find P(exactly 2 heads).", o: ["3/8", "1/8", "1/2", "2/3"], s: ["P = ³C₂ (1/2)² (1/2).", "3 × 1/8 = 3/8."] },
    { t: "Variance", w: "clinic", q: "X is binomial with n = 10 and p = 0.3. Find the variance of X.", o: ["2.1", "3", "0.21", "7"], s: ["Variance = np(1 − p).", "10 × 0.3 × 0.7 = 2.1."] },
    { t: "Variance", w: "clinic", q: "Find the expected value of the score on one throw of a fair die.", o: ["3.5", "3", "21", "6"], s: ["E(X) = Σx P(x) = (1 + 2 + 3 + 4 + 5 + 6) ÷ 6.", "= 21 ÷ 6 = 3.5."] },
    { t: "Variance", w: "clinic", q: "E(X) = 2 and E(X²) = 7. Find Var(X).", o: ["3", "5", "9", "√3"], s: ["Var(X) = E(X²) − [E(X)]².", "7 − 4 = 3."], h: "Var(X) = E(X²) − [E(X)]²: “mean of squares minus square of mean”." },
  ], "further"),
  ...build("ss3", 3, [
    { t: "Composition and resolution of coplanar forces", w: "motor-park", q: "Forces of 3 N and 4 N act at right angles on a particle. Find their resultant.", o: ["5 N", "7 N", "1 N", "12 N"], s: ["Right angles: use Pythagoras.", "√(9 + 16) = 5 N."] },
    { t: "Composition and resolution of coplanar forces", w: "motor-park", q: "A force of 10 N acts at 60° to the horizontal. Find its horizontal component.", o: ["5 N", "8.66 N", "10 N", "6 N"], s: ["Horizontal part = F cos θ.", "10 × cos 60° = 5 N."], h: "The component next to the angle uses cos; the one opposite uses sin." },
    { t: "Composition and resolution of coplanar forces", w: "motor-park", q: "Find the resultant of (2i + 3j) N, (i − j) N and (−i + 2j) N.", o: ["(2i + 4j) N", "(4i + 6j) N", "(2i + 2j) N", "(i + 4j) N"], s: ["Add the i parts: 2 + 1 − 1 = 2.", "Add the j parts: 3 − 1 + 2 = 4."] },
    { t: "Equilibrium", w: "motor-park", q: "Three forces act on a particle in equilibrium. Their resultant is:", o: ["zero", "equal to the largest force", "the sum of their magnitudes", "at right angles to each force"], s: ["Equilibrium means no resultant force, so the particle does not accelerate."] },
    { t: "Equilibrium", w: "motor-park", q: "Forces of 6 N and 8 N at right angles are balanced by a third force. Find its size.", o: ["10 N", "14 N", "2 N", "48 N"], s: ["The third force cancels the resultant of the other two.", "√(36 + 64) = 10 N."], h: "Lami: for three forces in equilibrium, each force ÷ sine of the angle opposite it is the same." },
    { t: "Equilibrium", w: "motor-park", q: "A light rod is pivoted at its centre. A 30 N weight hangs 1.5 m from the pivot. What force 2 m from the pivot on the other side balances it?", o: ["22.5 N", "40 N", "30 N", "15 N"], s: ["Moments balance: 30 × 1.5 = F × 2.", "45 = 2F, so F = 22.5 N."] },
    { t: "Friction", w: "motor-park", q: "A 10 kg block rests on a rough horizontal floor with μ = 0.3. Find the limiting friction. (g = 10 m/s²)", o: ["30 N", "3 N", "100 N", "33 N"], s: ["F = μR and R = mg = 100 N.", "0.3 × 100 = 30 N."], h: "Find the normal reaction R first; friction is at most μR." },
    { t: "Friction", w: "motor-park", q: "A block is just about to slide down a rough plane inclined at 30°. Find μ.", o: ["1/√3", "√3", "1/2", "√3/2"], s: ["About to slip: μ = tan θ (the angle of friction).", "tan 30° = 1/√3."] },
    { t: "Mathematical modelling", w: "market", q: "A town's population is modelled by P = 500(1.1)ᵗ, t in years. Find P when t = 2.", o: ["605", "600", "550", "1,100"], s: ["P = 500 × 1.1².", "500 × 1.21 = 605."] },
    { t: "Mathematical modelling", w: "market", q: "After building a mathematical model, what should you do before trusting its predictions?", o: ["Test it against real data", "Make it longer", "Remove all assumptions", "Round all the numbers"], s: ["A model rests on assumptions.", "Checking its output against real data shows whether those assumptions hold."] },
    { t: "Game theory", w: "market", q: "A two-person zero-sum game has pay-off rows (3, 5) and (1, 2) for player A. Find the value of the game.", o: ["3", "5", "1", "2"], s: ["Row minima: 3 and 1, so maximin = 3.", "Column maxima: 3 and 5, so minimax = 3. They match: saddle point, value 3."], h: "Saddle point: when the maximin of rows equals the minimax of columns." },
    { t: "Game theory", w: "market", q: "In a zero-sum game, if player A gains ₦50, player B:", o: ["loses ₦50", "gains ₦50", "gains nothing", "loses ₦100"], s: ["Zero-sum means the gains and losses add to zero.", "So B loses exactly what A gains."] },
  ], "further"),
];
