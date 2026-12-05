// src/lib/class-practice/further.ts
// SSS 1–3 Further Mathematics practice, term by term. Topic order follows
// Nigerian school schemes of work built on "Further Mathematics Project" 1–3
// (Tuttuh-Adegun et al.). Every question is a SabiMaths original.
import { build, type ClassQuestion } from "./types";

export const FURTHER_QUESTIONS: readonly ClassQuestion[] = [
  // ================= SSS 1 Further Maths =================
  ...build("ss1", 1, [
    { t: "Indices and indicial equations", w: "market", q: "Solve 3²ˣ = 27ˣ⁻¹.", o: ["x = 3", "x = 1", "x = −3", "x = 2"], s: ["Write both sides as powers of 3: 3²ˣ = 3³⁽ˣ⁻¹⁾.", "2x = 3x − 3, so x = 3."] },
    { t: "Logarithms", w: "market", q: "Evaluate log₂ 32.", o: ["5", "16", "4", "6"], s: ["32 = 2⁵.", "So log₂ 32 = 5."] },
    { t: "Sets", w: "solar-lab", q: "How many subsets does {a, b, c, d} have?", o: ["16", "8", "4", "15"], s: ["A set with n elements has 2ⁿ subsets (including ∅ and itself).", "2⁴ = 16."] },
    { t: "Binary operations", w: "solar-lab", q: "a ∘ b = a + b + 2ab. Find 1 ∘ 2.", o: ["7", "5", "3", "9"], s: ["Replace a with 1 and b with 2.", "1 + 2 + 2 × 1 × 2 = 7."] },
    { t: "Binary operations", w: "solar-lab", q: "a * b = a + b − 3 on the real numbers. Find the identity element.", o: ["3", "0", "−3", "1"], s: ["The identity e satisfies a * e = a.", "a + e − 3 = a, so e = 3."] },
    { t: "Surds", w: "market", q: "Rationalise 1 ÷ (√3 + √2).", o: ["√3 − √2", "√3 + √2", "(√3 − √2) ÷ 5", "1"], s: ["Multiply top and bottom by √3 − √2.", "Bottom: 3 − 2 = 1, so the answer is √3 − √2."] },
    { t: "Measures of central tendency", w: "clinic", q: "Find the median of 7, 3, 9, 3, 5, 8.", o: ["6", "5", "3", "35/6"], s: ["In order: 3, 3, 5, 7, 8, 9.", "Median = (5 + 7) ÷ 2 = 6."] },
  ], "further"),
  ...build("ss1", 2, [
    { t: "Sequences and series", w: "football", q: "The 3rd term of a G.P. is 12 and the 6th term is 96. Find the first term.", o: ["3", "2", "6", "1.5"], s: ["ar⁵ ÷ ar² = r³ = 96 ÷ 12 = 8, so r = 2.", "ar² = 12 gives 4a = 12, so a = 3."] },
    { t: "Inequalities", w: "football", q: "Which region is described by y > x + 1?", o: ["Above the line y = x + 1", "Below the line y = x + 1", "On the line y = x + 1", "Left of the y-axis"], s: ["Test (0, 5): 5 > 1 ✓, and (0, 5) is above the line.", "So y > x + 1 is the region above the line (line drawn broken)."] },
    { t: "Functions", w: "football", q: "f(x) = (x + 5) ÷ 2. Find f⁻¹(x).", o: ["2x − 5", "2x + 5", "(x − 5) ÷ 2", "x ÷ 2 − 5"], s: ["y = (x + 5) ÷ 2, so 2y = x + 5 and x = 2y − 5.", "f⁻¹(x) = 2x − 5."] },
    { t: "Functions", w: "football", q: "Is f(x) = x² (on all real numbers) one-to-one?", o: ["No, because f(2) = f(−2)", "Yes, every x has one image", "Yes, because it is a curve", "No, because f(0) = 0"], s: ["One-to-one means different inputs give different outputs.", "f(2) = 4 = f(−2), so it is not one-to-one."] },
    { t: "Functions", w: "football", q: "f(x) = x + 1 and g(x) = 2x. Find g(f(x)).", o: ["2x + 2", "2x + 1", "2x² + 2x", "x + 2"], s: ["Put f(x) into g: g(x + 1) = 2(x + 1).", "= 2x + 2."] },
    { t: "Trigonometry: special angles", w: "workshop", q: "What is tan 60°?", o: ["√3", "1/√3", "1", "√3/2"], s: ["tan 60° = sin 60° ÷ cos 60° = (√3/2) ÷ (1/2).", "= √3."] },
    { t: "Logical reasoning", w: "solar-lab", q: "What is the contrapositive of p ⇒ q?", o: ["~q ⇒ ~p", "q ⇒ p", "~p ⇒ ~q", "p ∧ ~q"], s: ["Contrapositive: negate both parts and swap them.", "~q ⇒ ~p (it is equivalent to p ⇒ q)."] },
  ], "further"),
  ...build("ss1", 3, [
    { t: "The straight line", w: "motor-park", q: "Find the gradient of the line through (−1, 4) and (3, −4).", o: ["−2", "2", "−1/2", "0"], s: ["m = (−4 − 4) ÷ (3 − (−1)).", "= −8 ÷ 4 = −2."] },
    { t: "The straight line", w: "motor-park", q: "Find the perpendicular distance from (0, 0) to the line 3x + 4y − 10 = 0.", o: ["2", "10", "5", "10/7"], s: ["d = |ax₀ + by₀ + c| ÷ √(a² + b²).", "= |−10| ÷ 5 = 2."] },
    { t: "Vectors in two dimensions", w: "motor-park", q: "A is (1, 2) and B is (4, 6). Find the vector AB.", o: ["3i + 4j", "5i + 8j", "−3i − 4j", "4i + 3j"], s: ["AB = B − A = (4 − 1)i + (6 − 2)j.", "= 3i + 4j."] },
    { t: "Vectors in two dimensions", w: "motor-park", q: "Find the magnitude of 5i + 12j.", o: ["13", "17", "7", "169"], s: ["√(5² + 12²) = √169.", "= 13."] },
    { t: "Measures of dispersion", w: "clinic", q: "Find the mean deviation of 1, 3, 5.", o: ["4/3", "2", "3", "8/3"], s: ["Mean = 3. Absolute deviations: 2, 0, 2.", "Mean deviation = 4 ÷ 3 = 4/3."] },
    { t: "Measures of dispersion", w: "clinic", q: "What is the standard deviation of 3, 3, 3, 3?", o: ["0", "3", "1", "9"], s: ["Every value equals the mean, so every deviation is 0.", "Standard deviation = 0."] },
  ], "further"),

  // ================= SSS 2 Further Maths =================
  ...build("ss2", 1, [
    { t: "Quadratic equations", w: "football", q: "Find the quadratic equation whose roots are 2 and −3.", o: ["x² + x − 6 = 0", "x² − x − 6 = 0", "x² + x + 6 = 0", "x² − 5x + 6 = 0"], s: ["x² − (sum)x + (product) = 0.", "Sum = −1, product = −6: x² + x − 6 = 0."] },
    { t: "Quadratic equations", w: "football", q: "α and β are roots with α + β = 4 and αβ = 1. Find α² + β².", o: ["14", "16", "15", "18"], s: ["α² + β² = (α + β)² − 2αβ.", "= 16 − 2 = 14."] },
    { t: "Polynomials", w: "football", q: "(x − 2) is a factor of x³ − 3x² + kx − 2. Find k.", o: ["3", "−3", "2", "5"], s: ["Factor theorem: f(2) = 0.", "8 − 12 + 2k − 2 = 0, so 2k = 6 and k = 3."] },
    { t: "Polynomials", w: "football", q: "Find the remainder when 2x³ + x − 5 is divided by x + 1.", o: ["−8", "−2", "2", "8"], s: ["For a divisor (x + 1), substitute x = −1.", "2(−1) + (−1) − 5 = −8."] },
    { t: "Logical reasoning", w: "solar-lab", q: "When is the statement p ⇒ q false?", o: ["When p is true and q is false", "When p is false and q is true", "When both are false", "When both are true"], s: ["An implication only fails when a true premise leads to a false conclusion."] },
    { t: "Trigonometric functions", w: "workshop", q: "What is the period of y = sin 2x?", o: ["180°", "360°", "720°", "90°"], s: ["sin x repeats every 360°.", "sin 2x repeats twice as fast: every 180°."] },
  ], "further"),
  ...build("ss2", 2, [
    { t: "The circle", w: "motor-park", q: "Find the centre and radius of x² + y² − 4x + 6y − 3 = 0.", o: ["Centre (2, −3), radius 4", "Centre (−2, 3), radius 4", "Centre (2, −3), radius 3", "Centre (4, −6), radius 16"], s: ["Complete the squares: (x − 2)² + (y + 3)² = 3 + 4 + 9 = 16.", "Centre (2, −3), radius 4."] },
    { t: "Permutation", w: "clinic", q: "Evaluate ⁶P₂.", o: ["30", "15", "12", "36"], s: ["ⁿPᵣ = n! ÷ (n − r)!.", "6 × 5 = 30."] },
    { t: "Combination", w: "clinic", q: "Evaluate ⁷C₃.", o: ["35", "210", "21", "42"], s: ["ⁿCᵣ = n! ÷ [r!(n − r)!].", "(7 × 6 × 5) ÷ (3 × 2 × 1) = 35."] },
    { t: "Binomial expansion", w: "football", q: "Find the coefficient of x³ in (1 + x)⁵.", o: ["10", "5", "15", "20"], s: ["The coefficient is ⁵C₃.", "⁵C₃ = 10."] },
    { t: "Work, power and energy", w: "motor-park", q: "Find the work done in lifting a 5 kg load through 4 m. (g = 10 m/s²)", o: ["200 J", "20 J", "50 J", "9 J"], s: ["Work = force × distance = mg × h.", "5 × 10 × 4 = 200 J."] },
    { t: "Work, power and energy", w: "motor-park", q: "A pump does 600 J of work in 20 s. Find its power.", o: ["30 W", "12,000 W", "580 W", "3 W"], s: ["Power = work ÷ time.", "600 ÷ 20 = 30 W."] },
    { t: "Projectiles", w: "motor-park", q: "A ball is projected at 20 m/s at 30° above the horizontal. Find its time of flight. (g = 10 m/s²)", o: ["2 s", "4 s", "1 s", "3.46 s"], s: ["T = 2u sin θ ÷ g.", "2 × 20 × 0.5 ÷ 10 = 2 s."] },
  ], "further"),
  ...build("ss2", 3, [
    { t: "Dynamics", w: "motor-park", q: "A 3 kg body accelerates at 4 m/s². Find the resultant force on it.", o: ["12 N", "7 N", "0.75 N", "1.33 N"], s: ["F = ma.", "3 × 4 = 12 N."] },
    { t: "Differentiation", w: "football", q: "Differentiate (3x + 1)⁴.", o: ["12(3x + 1)³", "4(3x + 1)³", "3(3x + 1)³", "12(3x + 1)⁴"], s: ["Chain rule: bring down the power, reduce it by one, multiply by the inside's derivative.", "4(3x + 1)³ × 3 = 12(3x + 1)³."] },
    { t: "Differentiation", w: "football", q: "Differentiate x sin x.", o: ["sin x + x cos x", "cos x", "x cos x", "sin x − x cos x"], s: ["Product rule: u′v + uv′ with u = x, v = sin x.", "1 × sin x + x × cos x."] },
    { t: "Differentiation of transcendental functions", w: "football", q: "Differentiate sin 3x.", o: ["3 cos 3x", "cos 3x", "−3 cos 3x", "3 sin 3x"], s: ["d(sin u)/dx = cos u × du/dx.", "cos 3x × 3 = 3 cos 3x."] },
    { t: "Application of differentiation", w: "football", q: "s = t³ − 2t metres. Find the velocity at t = 2 s.", o: ["10 m/s", "4 m/s", "12 m/s", "8 m/s"], s: ["v = ds/dt = 3t² − 2.", "At t = 2: 12 − 2 = 10 m/s."] },
    { t: "Application of differentiation", w: "football", q: "Find the maximum value of y = 4x − x².", o: ["4", "2", "0", "8"], s: ["dy/dx = 4 − 2x = 0 gives x = 2.", "y = 8 − 4 = 4."] },
  ], "further"),

  // ================= SSS 3 Further Maths =================
  ...build("ss3", 1, [
    { t: "Inequalities", w: "football", q: "Solve (x − 1)(x − 4) > 0.", o: ["x < 1 or x > 4", "1 < x < 4", "x > 4 only", "x < 1 only"], s: ["The product is positive when both factors have the same sign.", "That happens outside the roots: x < 1 or x > 4."] },
    { t: "Matrices and determinants", w: "solar-lab", q: "A has rows (1, 2) and (0, 1); B is the column (3, 4). Find AB.", o: ["column (11, 4)", "column (3, 8)", "column (7, 4)", "column (11, 3)"], s: ["Row 1: 1 × 3 + 2 × 4 = 11.", "Row 2: 0 × 3 + 1 × 4 = 4."] },
    { t: "Partial fractions", w: "football", q: "Express 1 ÷ [x(x + 1)] in partial fractions.", o: ["1/x − 1/(x + 1)", "1/x + 1/(x + 1)", "1/(x + 1) − 1/x", "2/x − 1/(x + 1)"], s: ["1 = A(x + 1) + Bx.", "x = 0: A = 1. x = −1: B = −1."] },
    { t: "Probability distribution", w: "clinic", q: "X is binomial with n = 10 and p = 0.3. Find the mean of X.", o: ["3", "0.3", "7", "2.1"], s: ["Mean of a binomial distribution = np.", "10 × 0.3 = 3."] },
    { t: "Variance", w: "clinic", q: "X is binomial with n = 10 and p = 0.3. Find the variance of X.", o: ["2.1", "3", "0.21", "7"], s: ["Variance = np(1 − p).", "10 × 0.3 × 0.7 = 2.1."] },
    { t: "Correlation", w: "clinic", q: "A correlation coefficient of −1 means:", o: ["perfect negative correlation", "no correlation", "perfect positive correlation", "a weak negative link"], s: ["−1 means the points lie exactly on a line sloping downwards."] },
  ], "further"),
  ...build("ss3", 2, [
    { t: "Integration", w: "football", q: "Evaluate the integral of 2x dx from x = 1 to x = 2.", o: ["3", "4", "2", "1"], s: ["∫2x dx = x².", "2² − 1² = 3."] },
    { t: "Integration", w: "football", q: "Find the area under y = x² from x = 0 to x = 3.", o: ["9", "27", "3", "6"], s: ["∫x² dx = x³/3.", "27/3 − 0 = 9."] },
    { t: "Integration", w: "football", q: "Find ∫ sin x dx.", o: ["−cos x + c", "cos x + c", "−sin x + c", "sin x cos x + c"], s: ["d(cos x)/dx = −sin x.", "So ∫ sin x dx = −cos x + c."] },
    { t: "Conic sections", w: "motor-park", q: "Find the focus of the parabola y² = 8x.", o: ["(2, 0)", "(8, 0)", "(0, 2)", "(4, 0)"], s: ["Compare with y² = 4ax: 4a = 8, so a = 2.", "Focus = (a, 0) = (2, 0)."] },
    { t: "Statics", w: "motor-park", q: "A light rod is pivoted at its centre. A 30 N weight hangs 1.5 m from the pivot. What force 2 m from the pivot on the other side balances it?", o: ["22.5 N", "40 N", "30 N", "15 N"], s: ["Moments balance: 30 × 1.5 = F × 2.", "45 = 2F, so F = 22.5 N."] },
    { t: "Statics", w: "motor-park", q: "Three forces act on a particle in equilibrium. Their resultant is:", o: ["zero", "equal to the largest force", "the sum of their magnitudes", "at right angles to each force"], s: ["Equilibrium means no resultant force, so the particle does not accelerate."] },
  ], "further"),
  ...build("ss3", 3, [
    { t: "Revision: sequences", w: "football", q: "Find the sum to infinity of 9 − 3 + 1 − …", o: ["27/4", "27/2", "6", "9/4"], s: ["a = 9, r = −1/3.", "S∞ = 9 ÷ (1 + 1/3) = 9 ÷ 4/3 = 27/4."] },
    { t: "Revision: momentum", w: "motor-park", q: "A 0.5 kg ball hits a wall at 10 m/s and bounces back at 6 m/s. Find the size of the change in momentum.", o: ["8 kg m/s", "2 kg m/s", "16 kg m/s", "3 kg m/s"], s: ["Take towards the wall as positive: before +5, after −3 kg m/s.", "Change = 5 − (−3) = 8 kg m/s. Direction matters."] },
    { t: "Revision: vectors", w: "motor-park", q: "Find the angle between i and i + j.", o: ["45°", "90°", "30°", "60°"], s: ["cos θ = (i · (i + j)) ÷ (|i||i + j|) = 1 ÷ √2.", "θ = 45°."] },
    { t: "Revision: calculus", w: "football", q: "Find the area enclosed by y = 2x, the x-axis and x = 3.", o: ["9", "6", "18", "3"], s: ["∫₀³ 2x dx = [x²]₀³.", "= 9. (It is also a triangle: 1/2 × 3 × 6 = 9.)"] },
    { t: "Revision: probability", w: "clinic", q: "Two cards are drawn without replacement from 3 red and 2 black. Find P(both red).", o: ["3/10", "9/25", "3/5", "1/5"], s: ["First red: 3/5. Second red, with one red gone: 2/4.", "3/5 × 2/4 = 6/20 = 3/10."] },
  ], "further"),
];
