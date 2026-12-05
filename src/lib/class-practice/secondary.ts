// src/lib/class-practice/secondary.ts
// JSS 1 – SSS 3 practice, term by term. SabiMaths originals.
import { build, type ClassQuestion } from "./types";

export const SECONDARY_QUESTIONS: readonly ClassQuestion[] = [
  // ================= JSS 1 =================
  ...build("jss1", 1, [
    { t: "Whole numbers", w: "solar-lab", q: "Write 7,040,008 in words.", o: ["Seven million, forty thousand and eight", "Seven million, four hundred thousand and eight", "Seventy million, forty thousand and eight", "Seven million, forty thousand and eighty"], s: ["Groups of three: 7 | 040 | 008.", "7 million, 40 thousand and 8."] },
    { t: "H.C.F.", w: "solar-lab", q: "Find the H.C.F. of 36 and 48.", o: ["12", "6", "144", "4"], s: ["36 = 2² × 3² and 48 = 2⁴ × 3.", "Take the lowest power of each common prime: 2² × 3 = 12."] },
    { t: "L.C.M.", w: "solar-lab", q: "Find the L.C.M. of 12 and 18.", o: ["36", "6", "216", "72"], s: ["12 = 2² × 3 and 18 = 2 × 3².", "Take the highest power of each prime: 2² × 3² = 36."] },
    { t: "Ordering fractions", w: "market", q: "Arrange 2/3, 3/5 and 7/10 from smallest to largest.", o: ["3/5, 2/3, 7/10", "2/3, 3/5, 7/10", "7/10, 2/3, 3/5", "3/5, 7/10, 2/3"], s: ["Use a common denominator of 30: 20/30, 18/30, 21/30.", "Smallest to largest: 3/5, 2/3, 7/10."] },
    { t: "Multiplying fractions", w: "market", q: "Simplify 2½ × 1⅗.", o: ["4", "2 3/10", "3 1/10", "5"], s: ["Change to improper fractions: 5/2 × 8/5.", "= 40/10 = 4."] },
    { t: "Estimation", w: "market", q: "Estimate 398 + 512 to the nearest hundred.", o: ["900", "910", "800", "1,000"], s: ["398 ≈ 400 and 512 ≈ 500.", "400 + 500 = 900."] },
  ]),
  ...build("jss1", 2, [
    { t: "Significant figures", w: "solar-lab", q: "Round 0.04768 to 3 significant figures.", o: ["0.0477", "0.048", "0.0476", "0.477"], s: ["The first significant figure is 4 (leading zeros don't count).", "4, 7, 6 | 8: the 8 rounds the 6 up.", "0.0477."] },
    { t: "Number bases", w: "solar-lab", q: "Convert 23 to base two.", o: ["10111", "11011", "10101", "11101"], s: ["23 = 16 + 4 + 2 + 1.", "16s: 1, 8s: 0, 4s: 1, 2s: 1, 1s: 1, giving 10111₂."] },
    { t: "Number bases", w: "solar-lab", q: "Convert 1101₂ to base ten.", o: ["13", "11", "1101", "14"], s: ["1 × 8 + 1 × 4 + 0 × 2 + 1 × 1.", "= 13."] },
    { t: "Directed numbers", w: "football", q: "Evaluate −8 + 15 − 4.", o: ["3", "−27", "11", "−3"], s: ["−8 + 15 = 7.", "7 − 4 = 3."] },
    { t: "Algebraic processes", w: "football", q: "Simplify 3a + 5b − a + 2b.", o: ["2a + 7b", "4a + 7b", "2a + 3b", "9ab"], s: ["Collect like terms: 3a − a = 2a; 5b + 2b = 7b.", "= 2a + 7b."] },
    { t: "Substitution", w: "football", q: "If x = 3, find the value of 4x − 5.", o: ["7", "38", "12", "2"], s: ["4 × 3 = 12.", "12 − 5 = 7."] },
  ]),
  ...build("jss1", 3, [
    { t: "Simple equations", w: "football", q: "Solve x + 9 = 23.", o: ["14", "32", "2", "15"], s: ["Subtract 9 from both sides.", "x = 14."] },
    { t: "Simple equations", w: "football", q: "Solve 4x − 3 = 17.", o: ["5", "3.5", "20", "4"], s: ["Add 3: 4x = 20.", "Divide by 4: x = 5."] },
    { t: "Three-dimensional shapes", w: "workshop", q: "How many faces does a cube have?", o: ["6", "8", "12", "4"], s: ["Top, bottom, front, back, left and right.", "6 faces."] },
    { t: "Angles", w: "tailor", q: "Angles at a point add up to:", o: ["360°", "180°", "90°", "270°"], s: ["Angles at a point make a full turn.", "A full turn is 360°."] },
    { t: "Angles", w: "tailor", q: "Two angles are complementary. One is 35°. Find the other.", o: ["55°", "145°", "325°", "65°"], s: ["Complementary angles add up to 90°.", "90° − 35° = 55°."] },
    { t: "Statistics", w: "clinic", q: "Find the mean of 12, 15, 9, 20 and 14.", o: ["14", "70", "15", "12"], s: ["Sum = 12 + 15 + 9 + 20 + 14 = 70.", "Mean = 70 ÷ 5 = 14."] },
  ]),

  // ================= JSS 2 =================
  ...build("jss2", 1, [
    { t: "Standard form", w: "solar-lab", q: "Express 0.000356 in standard form.", o: ["3.56 × 10⁻⁴", "3.56 × 10⁴", "35.6 × 10⁻⁵", "3.56 × 10⁻³"], s: ["Move the point 4 places right to get 3.56.", "So 0.000356 = 3.56 × 10⁻⁴."] },
    { t: "Directed numbers", w: "football", q: "(−6) × (−4) = ?", o: ["24", "−24", "−10", "10"], s: ["A negative times a negative is positive.", "6 × 4 = 24."] },
    { t: "Directed numbers", w: "football", q: "(−24) ÷ 6 = ?", o: ["−4", "4", "−18", "−30"], s: ["A negative divided by a positive is negative.", "24 ÷ 6 = 4, so the answer is −4."] },
    { t: "Percentages", w: "market", q: "Express 7/20 as a percentage.", o: ["35%", "7%", "20%", "28%"], s: ["7/20 × 100%.", "= 35%."] },
    { t: "Expansion", w: "football", q: "Expand 3(2x − 5).", o: ["6x − 15", "6x − 5", "5x − 15", "6x + 15"], s: ["Multiply each term inside by 3.", "3 × 2x = 6x and 3 × (−5) = −15."] },
    { t: "Factorisation", w: "football", q: "Factorise 6x + 9.", o: ["3(2x + 3)", "6(x + 9)", "3(2x + 9)", "9(6x + 1)"], s: ["The H.C.F. of 6x and 9 is 3.", "6x + 9 = 3(2x + 3)."] },
  ]),
  ...build("jss2", 2, [
    { t: "Simple equations", w: "football", q: "Solve 2(x + 3) = 14.", o: ["4", "5.5", "7", "8.5"], s: ["Expand: 2x + 6 = 14.", "2x = 8, so x = 4."] },
    { t: "Equations with fractions", w: "football", q: "Solve x/3 + 2 = 6.", o: ["12", "4", "24", "6"], s: ["Subtract 2: x/3 = 4.", "Multiply by 3: x = 12."] },
    { t: "Linear inequalities", w: "football", q: "Solve 3x − 2 < 10.", o: ["x < 4", "x > 4", "x < 8/3", "x < 12"], s: ["Add 2: 3x < 12.", "Divide by 3: x < 4."] },
    { t: "Linear graphs", w: "motor-park", q: "Which point lies on the line y = 2x + 1?", o: ["(2, 5)", "(5, 2)", "(1, 2)", "(0, 2)"], s: ["Substitute x = 2: y = 2 × 2 + 1 = 5.", "So (2, 5) is on the line."] },
    { t: "Transformations", w: "motor-park", q: "Find the image of (3, −2) after a reflection in the x-axis.", o: ["(3, 2)", "(−3, −2)", "(−3, 2)", "(−2, 3)"], s: ["Reflecting in the x-axis keeps x and changes the sign of y.", "(3, −2) → (3, 2)."] },
    { t: "Change of subject", w: "football", q: "Make x the subject of y = x + 7.", o: ["x = y − 7", "x = y + 7", "x = 7 − y", "x = 7y"], s: ["Subtract 7 from both sides.", "x = y − 7."] },
  ]),
  ...build("jss2", 3, [
    { t: "Polygons", w: "tailor", q: "Find each exterior angle of a regular hexagon.", o: ["60°", "120°", "30°", "720°"], s: ["Exterior angles of any polygon add up to 360°.", "360° ÷ 6 = 60°."] },
    { t: "Pythagoras", w: "workshop", q: "A 10 m ladder reaches 8 m up a wall. How far is its foot from the wall?", o: ["6 m", "2 m", "12.8 m", "18 m"], s: ["10² = 8² + d², so d² = 100 − 64 = 36.", "d = 6 m."] },
    { t: "Area of a trapezium", w: "workshop", q: "A trapezium has parallel sides 6 cm and 10 cm, 5 cm apart. Find its area.", o: ["40 cm²", "80 cm²", "300 cm²", "21 cm²"], s: ["Area = 1/2 × (sum of parallel sides) × height.", "1/2 × 16 × 5 = 40 cm²."] },
    { t: "Volume of a cylinder", w: "workshop", q: "Find the volume of a cylinder of radius 7 cm and height 10 cm. (Take π = 22/7)", o: ["1,540 cm³", "440 cm³", "154 cm³", "3,080 cm³"], s: ["V = πr²h.", "22/7 × 7 × 7 × 10 = 1,540 cm³."] },
    { t: "Median", w: "clinic", q: "Find the median of 4, 9, 2, 7, 5.", o: ["5", "7", "27/5", "2"], s: ["Arrange in order: 2, 4, 5, 7, 9.", "The middle value is 5."] },
    { t: "Probability", w: "clinic", q: "A bag has 4 red, 5 green and 1 blue bead. One bead is picked at random. Find the probability it is green.", o: ["1/2", "1/5", "5/9", "1/10"], s: ["There are 10 beads and 5 are green.", "P = 5/10 = 1/2."] },
  ]),

  // ================= JSS 3 =================
  ...build("jss3", 1, [
    { t: "Binary addition", w: "solar-lab", q: "Add 1011₂ + 110₂.", o: ["10001₂", "1111₂", "10101₂", "11001₂"], s: ["1011₂ = 11 and 110₂ = 6; 11 + 6 = 17.", "17 = 16 + 1 = 10001₂."] },
    { t: "Binary multiplication", w: "solar-lab", q: "Multiply 101₂ × 11₂.", o: ["1111₂", "1101₂", "111₂", "10111₂"], s: ["101₂ = 5 and 11₂ = 3; 5 × 3 = 15.", "15 = 8 + 4 + 2 + 1 = 1111₂."] },
    { t: "Rational and irrational numbers", w: "solar-lab", q: "Which of these is irrational?", o: ["√2", "√9", "0.25", "3/4"], s: ["√9 = 3, 0.25 = 1/4 and 3/4 are all fractions of whole numbers.", "√2 cannot be written as a fraction, so it is irrational."] },
    { t: "Direct variation", w: "football", q: "y varies directly as x, and y = 12 when x = 4. Find y when x = 7.", o: ["21", "15", "28", "48"], s: ["y = kx: 12 = 4k, so k = 3.", "y = 3 × 7 = 21."] },
    { t: "Factorisation", w: "football", q: "Factorise x² + 5x + 6.", o: ["(x + 2)(x + 3)", "(x + 1)(x + 6)", "(x − 2)(x − 3)", "(x + 5)(x + 1)"], s: ["Find two numbers that multiply to 6 and add to 5: 2 and 3.", "(x + 2)(x + 3)."] },
    { t: "Equations with fractions", w: "football", q: "Solve (x − 1)/2 = (x + 2)/5.", o: ["3", "1", "−3", "7/3"], s: ["Cross multiply: 5(x − 1) = 2(x + 2).", "5x − 5 = 2x + 4, so 3x = 9.", "x = 3."] },
    { t: "Change of subject", w: "football", q: "Make r the subject of A = πr².", o: ["r = √(A/π)", "r = A/π", "r = √(Aπ)", "r = A²/π"], s: ["Divide by π: r² = A/π.", "Take the square root: r = √(A/π)."] },
  ]),
  ...build("jss3", 2, [
    { t: "Simultaneous equations", w: "football", q: "Solve x + y = 7 and x − y = 1.", o: ["x = 4, y = 3", "x = 3, y = 4", "x = 5, y = 2", "x = 6, y = 1"], s: ["Add the equations: 2x = 8, so x = 4.", "4 + y = 7, so y = 3."] },
    { t: "Simultaneous equations", w: "football", q: "Solve 3x + 2y = 12 and x + 2y = 8.", o: ["x = 2, y = 3", "x = 3, y = 2", "x = 4, y = 0", "x = 2, y = 5"], s: ["Subtract the second from the first: 2x = 4, so x = 2.", "2 + 2y = 8, so y = 3."] },
    { t: "Similar shapes", w: "workshop", q: "Two similar triangles have corresponding sides 3 cm and 6 cm. What is the ratio of their areas?", o: ["1 : 4", "1 : 2", "1 : 8", "3 : 6"], s: ["Ratio of sides = 1 : 2.", "Ratio of areas = square of the ratio of sides = 1 : 4."] },
    { t: "Area of a parallelogram", w: "workshop", q: "Find the area of a parallelogram with base 9 cm and height 4 cm.", o: ["36 cm²", "18 cm²", "26 cm²", "13 cm²"], s: ["Area = base × height.", "9 × 4 = 36 cm²."] },
    { t: "Trigonometry", w: "workshop", q: "In a right-angled triangle, the side opposite angle θ is 3 cm and the hypotenuse is 5 cm. Find sin θ.", o: ["3/5", "4/5", "3/4", "5/3"], s: ["sin θ = opposite ÷ hypotenuse.", "= 3/5."] },
    { t: "Angles of elevation", w: "workshop", q: "From a point 30 m from the foot of a tree, the angle of elevation of its top is 45°. Find the height of the tree.", o: ["30 m", "15 m", "21.2 m", "42.4 m"], s: ["tan 45° = height ÷ 30.", "tan 45° = 1, so height = 30 m."] },
  ]),
  ...build("jss3", 3, [
    { t: "Construction", w: "tailor", q: "Which angle do you get by bisecting a constructed 60° angle?", o: ["30°", "120°", "45°", "15°"], s: ["Bisect means cut into two equal parts.", "60° ÷ 2 = 30°."] },
    { t: "Mean", w: "clinic", q: "Find the mean of 3, 7, 8, 10 and 12.", o: ["8", "40", "10", "7"], s: ["Sum = 40.", "Mean = 40 ÷ 5 = 8."] },
    { t: "Median from a table", w: "clinic", q: "Scores 1, 2, 3, 4 have frequencies 2, 5, 8, 5. Find the median score.", o: ["3", "2.5", "8", "2"], s: ["Total = 20, so the median is the average of the 10th and 11th scores.", "Running totals: 2, 7, 15, 20. The 10th and 11th are both 3.", "Median = 3."] },
    { t: "Pie charts", w: "clinic", q: "In a survey of 90 students, 30 like football. What angle represents football on a pie chart?", o: ["120°", "30°", "90°", "60°"], s: ["Fraction = 30/90 = 1/3.", "1/3 × 360° = 120°."] },
    { t: "Range", w: "clinic", q: "Find the range of 12, 7, 19, 4, 15.", o: ["15", "19", "11.4", "8"], s: ["Range = highest − lowest.", "19 − 4 = 15."] },
  ]),

  // ================= SSS 1 =================
  ...build("ss1", 1, [
    { t: "Number bases", w: "solar-lab", q: "Convert 234₅ to base ten.", o: ["69", "234", "59", "79"], s: ["2 × 25 + 3 × 5 + 4 × 1.", "= 50 + 15 + 4 = 69."] },
    { t: "Number bases", w: "solar-lab", q: "Convert 45 to base eight.", o: ["55₈", "54₈", "45₈", "65₈"], s: ["45 ÷ 8 = 5 remainder 5.", "45 = 55₈."] },
    { t: "Modular arithmetic", w: "solar-lab", q: "Today is Monday. What day will it be 30 days from today?", o: ["Wednesday", "Tuesday", "Monday", "Thursday"], s: ["30 = 4 × 7 + 2, so 30 ≡ 2 (mod 7).", "2 days after Monday is Wednesday."] },
    { t: "Modular arithmetic", w: "solar-lab", q: "Find 17 (mod 5).", o: ["2", "3", "12", "0"], s: ["17 = 3 × 5 + 2.", "17 ≡ 2 (mod 5)."] },
    { t: "Indices", w: "market", q: "Evaluate 16^(3/4).", o: ["8", "12", "4", "64"], s: ["Fourth root first: ⁴√16 = 2.", "Then cube: 2³ = 8."] },
    { t: "Logarithms", w: "market", q: "Given log₁₀ 2 = 0.3010 and log₁₀ 3 = 0.4771, find log₁₀ 6.", o: ["0.7781", "0.1436", "0.1761", "1.4362"], s: ["6 = 2 × 3, so log 6 = log 2 + log 3.", "0.3010 + 0.4771 = 0.7781."] },
    { t: "Sets", w: "solar-lab", q: "n(A) = 12, n(B) = 9 and n(A ∩ B) = 4. Find n(A ∪ B).", o: ["17", "21", "25", "13"], s: ["n(A ∪ B) = n(A) + n(B) − n(A ∩ B).", "12 + 9 − 4 = 17."] },
  ]),
  ...build("ss1", 2, [
    { t: "Quadratic equations", w: "football", q: "Solve x² − 7x + 12 = 0.", o: ["x = 3 or x = 4", "x = −3 or x = −4", "x = 2 or x = 6", "x = 1 or x = 12"], s: ["Two numbers that multiply to 12 and add to −7: −3 and −4.", "(x − 3)(x − 4) = 0, so x = 3 or 4."] },
    { t: "Quadratic equations", w: "football", q: "Solve x² + 4x − 1 = 0.", o: ["x = −2 ± √5", "x = 2 ± √5", "x = −2 ± √3", "x = −4 ± √5"], s: ["Complete the square: (x + 2)² − 4 − 1 = 0.", "(x + 2)² = 5, so x + 2 = ±√5.", "x = −2 ± √5."] },
    { t: "Simultaneous equations", w: "football", q: "Solve 2x + 3y = 13 and x − y = −1.", o: ["x = 2, y = 3", "x = 3, y = 2", "x = −2, y = 3", "x = 5, y = 1"], s: ["From the second: x = y − 1.", "2(y − 1) + 3y = 13, so 5y = 15 and y = 3.", "x = 2."] },
    { t: "Length of an arc", w: "workshop", q: "Find the length of an arc of radius 21 cm that subtends 60° at the centre. (Take π = 22/7)", o: ["22 cm", "44 cm", "11 cm", "231 cm"], s: ["Arc = θ/360 × 2πr.", "60/360 × 2 × 22/7 × 21 = 1/6 × 132.", "= 22 cm."] },
    { t: "Area of a sector", w: "workshop", q: "Find the area of a sector of radius 7 cm and angle 72°. (Take π = 22/7)", o: ["30.8 cm²", "154 cm²", "8.8 cm²", "61.6 cm²"], s: ["Area = θ/360 × πr².", "72/360 × 154 = 1/5 × 154.", "= 30.8 cm²."] },
    { t: "Inverse variation", w: "football", q: "y varies inversely as x, and y = 4 when x = 6. Find y when x = 8.", o: ["3", "5.33", "6", "2"], s: ["y = k/x: k = 4 × 6 = 24.", "y = 24 ÷ 8 = 3."] },
  ]),
  ...build("ss1", 3, [
    { t: "Geometric theorems", w: "tailor", q: "An exterior angle of a triangle is equal to:", o: ["the sum of the two interior opposite angles", "the adjacent interior angle", "180°", "twice the opposite angle"], s: ["Exterior angle + adjacent angle = 180°, and the three interior angles also make 180°.", "So the exterior angle equals the sum of the two opposite interior angles."] },
    { t: "Trigonometric ratios", w: "workshop", q: "tan θ = 3/4 and θ is acute. Find sin θ.", o: ["3/5", "4/5", "3/4", "5/3"], s: ["Opposite 3, adjacent 4, so hypotenuse = 5.", "sin θ = 3/5."] },
    { t: "Special angles", w: "workshop", q: "Evaluate sin 60° × cos 30°.", o: ["3/4", "1/4", "√3/2", "1"], s: ["sin 60° = cos 30° = √3/2.", "√3/2 × √3/2 = 3/4."] },
    { t: "Median", w: "clinic", q: "Find the median of 6, 2, 9, 4, 7, 3.", o: ["5", "4", "5.5", "6"], s: ["In order: 2, 3, 4, 6, 7, 9.", "Even count: average the two middle values, (4 + 6) ÷ 2 = 5."] },
    { t: "Mean of grouped data", w: "clinic", q: "Class mid-values 15, 25 and 35 have frequencies 2, 5 and 3. Find the mean.", o: ["26", "25", "75", "28"], s: ["Σfx = 30 + 125 + 105 = 260.", "Σf = 10, so mean = 26."] },
    { t: "Variance", w: "clinic", q: "Find the variance of 2, 4, 6, 8.", o: ["5", "√5", "20", "2.5"], s: ["Mean = 5. Squared deviations: 9, 1, 1, 9. Sum = 20.", "Variance = 20 ÷ 4 = 5."] },
  ]),

  // ================= SSS 2 =================
  ...build("ss2", 1, [
    { t: "Approximation", w: "solar-lab", q: "Round 0.0006725 to 3 significant figures.", o: ["0.000673", "0.00067", "0.000672", "0.673"], s: ["Significant figures start at the 6: 6, 7, 2 | 5.", "The 5 rounds the 2 up: 0.000673."] },
    { t: "Arithmetic progression", w: "football", q: "Find the 10th term of the A.P. 5, 8, 11, …", o: ["32", "35", "30", "50"], s: ["a = 5, d = 3.", "T₁₀ = 5 + 9 × 3 = 32."] },
    { t: "Geometric progression", w: "football", q: "Find the sum of the first 8 terms of the G.P. 1, 2, 4, …", o: ["255", "128", "256", "127"], s: ["Sₙ = a(rⁿ − 1) ÷ (r − 1) with a = 1, r = 2.", "S₈ = 2⁸ − 1 = 255."] },
    { t: "Sum to infinity", w: "football", q: "Find the sum to infinity of 8 + 4 + 2 + …", o: ["16", "14", "∞", "32"], s: ["a = 8, r = 1/2.", "S∞ = a ÷ (1 − r) = 8 ÷ 1/2 = 16."] },
    { t: "Linear and quadratic equations", w: "football", q: "Solve y = x + 1 and y = x² − 1 simultaneously.", o: ["(2, 3) and (−1, 0)", "(−2, −1) and (1, 2)", "(2, 3) only", "(3, 4) and (0, 1)"], s: ["x² − 1 = x + 1, so x² − x − 2 = 0.", "(x − 2)(x + 1) = 0: x = 2 or −1.", "y = 3 or 0."] },
    { t: "Roots of quadratics", w: "football", q: "For 2x² − 6x + 3 = 0, find the sum and product of the roots.", o: ["Sum 3, product 3/2", "Sum −3, product 3/2", "Sum 6, product 3", "Sum 3, product −3/2"], s: ["Sum = −b/a = 6/2 = 3.", "Product = c/a = 3/2."] },
  ]),
  ...build("ss2", 2, [
    { t: "Gradient of a curve", w: "football", q: "Using a tangent, the gradient of y = x² at x = 3 is:", o: ["6", "9", "3", "2"], s: ["For y = x², the tangent gradient at any point is 2x.", "At x = 3: 2 × 3 = 6."] },
    { t: "Linear inequalities in two variables", w: "football", q: "Which point satisfies all of x + y ≤ 5, y ≤ 2x, x ≥ 0 and y ≥ 0?", o: ["(1, 2)", "(0, 3)", "(4, 2)", "(2, 5)"], s: ["(1, 2): 1 + 2 = 3 ≤ 5 and 2 ≤ 2 ✓.", "(0, 3) breaks y ≤ 2x; (4, 2) and (2, 5) break x + y ≤ 5."] },
    { t: "Algebraic fractions", w: "football", q: "Simplify (x² − 4) ÷ (x + 2).", o: ["x − 2", "x + 2", "x − 4", "x² − 2"], s: ["x² − 4 = (x − 2)(x + 2).", "Cancel (x + 2): x − 2."] },
    { t: "Algebraic fractions", w: "football", q: "For what value of x is (x + 1) ÷ (x − 3) undefined?", o: ["3", "−1", "0", "−3"], s: ["A fraction is undefined when its denominator is 0.", "x − 3 = 0 gives x = 3."] },
    { t: "Logic", w: "solar-lab", q: "p is 'It is hot' and q is 'I am tired'. What does p ∧ q mean?", o: ["It is hot and I am tired.", "It is hot or I am tired.", "If it is hot, I am tired.", "It is not hot and I am tired."], s: ["∧ means 'and'.", "p ∧ q: It is hot and I am tired."] },
    { t: "Algebraic fractions", w: "football", q: "Simplify 2/x + 3/(2x).", o: ["7/(2x)", "5/(3x)", "5/(2x)", "7/x"], s: ["L.C.M. of x and 2x is 2x.", "4/(2x) + 3/(2x) = 7/(2x)."] },
  ]),
  ...build("ss2", 3, [
    { t: "Circle theorems", w: "tailor", q: "The angle in a semicircle is:", o: ["90°", "180°", "60°", "45°"], s: ["An angle subtended by a diameter at the circumference is a right angle."] },
    { t: "Sine rule", w: "workshop", q: "In triangle ABC, a = 10 cm, A = 30° and B = 45°. Find b, to 2 d.p.", o: ["14.14 cm", "7.07 cm", "5.00 cm", "20.00 cm"], s: ["a/sin A = b/sin B.", "b = 10 × sin 45° ÷ sin 30° = 10 × 0.7071 ÷ 0.5.", "b = 14.14 cm."] },
    { t: "Bearings", w: "motor-park", q: "A ship sails 5 km on a bearing of 090° and then 12 km on a bearing of 180°. How far is it from its start?", o: ["13 km", "17 km", "7 km", "√119 km"], s: ["090° is due east and 180° is due south: the paths meet at 90°.", "Distance² = 5² + 12² = 169.", "Distance = 13 km."] },
    { t: "Cumulative frequency", w: "clinic", q: "On an ogive for 40 students, which position do you read for the median?", o: ["The 20th", "The 40th", "The 10th", "The 30th"], s: ["For a cumulative frequency curve, the median is at n/2.", "40 ÷ 2 = 20th."] },
    { t: "Quartiles", w: "clinic", q: "Q₁ = 32 and Q₃ = 58. Find the semi-interquartile range.", o: ["13", "26", "45", "90"], s: ["Interquartile range = 58 − 32 = 26.", "Semi-interquartile range = 26 ÷ 2 = 13."] },
    { t: "Circle theorems", w: "tailor", q: "Two tangents are drawn to a circle from the same outside point. Their lengths from that point to the circle are:", o: ["equal", "at right angles", "in the ratio 1 : 2", "always equal to the radius"], s: ["Tangents from an external point to a circle are equal in length."] },
  ]),

  // ================= SSS 3 =================
  ...build("ss3", 1, [
    { t: "Surds", w: "market", q: "Simplify √50 − √18.", o: ["2√2", "√32", "4√2", "8√2"], s: ["√50 = 5√2 and √18 = 3√2.", "5√2 − 3√2 = 2√2."] },
    { t: "Surds", w: "market", q: "Expand (2 + √3)(2 − √3).", o: ["1", "7", "4 − √3", "1 − 2√3"], s: ["Difference of two squares: 2² − (√3)².", "4 − 3 = 1."] },
    { t: "Matrices", w: "solar-lab", q: "A has rows (1, 2) and (3, 4). Find 2A.", o: ["rows (2, 4) and (6, 8)", "rows (2, 2) and (3, 4)", "rows (1, 4) and (9, 16)", "rows (3, 4) and (5, 6)"], s: ["Multiply every entry by 2."] },
    { t: "Determinants", w: "solar-lab", q: "Find the determinant of the matrix with rows (5, 2) and (3, 4).", o: ["14", "26", "−14", "20"], s: ["det = ad − bc.", "5 × 4 − 2 × 3 = 20 − 6 = 14."] },
    { t: "Logarithms", w: "market", q: "Solve log₁₀ x + log₁₀ 4 = log₁₀ 20.", o: ["5", "16", "80", "24"], s: ["log (4x) = log 20.", "4x = 20, so x = 5."] },
    { t: "Surface area of a cone", w: "workshop", q: "A cone has base radius 3 cm and slant height 5 cm. Find its total surface area in terms of π.", o: ["24π cm²", "15π cm²", "9π cm²", "39π cm²"], s: ["Curved surface = πrl = 15π.", "Base = πr² = 9π.", "Total = 24π cm²."] },
  ]),
  ...build("ss3", 2, [
    { t: "Longitude and latitude", w: "motor-park", q: "Two towns on the equator differ by 90° of longitude. Find the distance between them along the equator. (R = 6400 km, π = 22/7)", o: ["10,057 km", "20,114 km", "5,029 km", "40,229 km"], s: ["Distance = θ/360 × 2πR.", "90/360 × 2 × 22/7 × 6400 ≈ 10,057 km."] },
    { t: "Coordinate geometry", w: "motor-park", q: "Find the midpoint of (2, −4) and (6, 8).", o: ["(4, 2)", "(8, 4)", "(2, 6)", "(4, 6)"], s: ["Midpoint = ((x₁ + x₂)/2, (y₁ + y₂)/2).", "= (8/2, 4/2) = (4, 2)."] },
    { t: "Coordinate geometry", w: "motor-park", q: "Find the distance between (1, 2) and (4, 6).", o: ["5", "7", "25", "√7"], s: ["d = √[(4 − 1)² + (6 − 2)²].", "= √(9 + 16) = 5."] },
    { t: "Differentiation", w: "football", q: "Find dy/dx if y = 4x³ − 5x.", o: ["12x² − 5", "12x³ − 5", "4x² − 5", "x⁴ − 5"], s: ["d(4x³)/dx = 12x².", "d(5x)/dx = 5.", "dy/dx = 12x² − 5."] },
    { t: "Differentiation", w: "football", q: "Find the gradient of y = x² − 3x at x = 2.", o: ["1", "−2", "−1", "4"], s: ["dy/dx = 2x − 3.", "At x = 2: 4 − 3 = 1."] },
    { t: "Equation of a line", w: "motor-park", q: "Find the equation of the line with gradient 2 that cuts the y-axis at (0, −3).", o: ["y = 2x − 3", "y = −3x + 2", "y = 2x + 3", "y = 3x − 2"], s: ["y = mx + c with m = 2 and c = −3.", "y = 2x − 3."] },
  ]),
  ...build("ss3", 3, [
    { t: "Probability", w: "clinic", q: "A and B are independent with P(A) = 0.3 and P(B) = 0.5. Find P(A and B).", o: ["0.15", "0.8", "0.2", "0.65"], s: ["For independent events, multiply.", "0.3 × 0.5 = 0.15."] },
    { t: "Probability", w: "clinic", q: "Two fair dice are thrown. Find the probability that the total is 7.", o: ["1/6", "7/36", "1/12", "1/36"], s: ["Pairs giving 7: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1): 6 ways.", "6/36 = 1/6."] },
    { t: "Standard deviation", w: "clinic", q: "Find the standard deviation of 2, 4, 4, 4, 5, 5, 7, 9.", o: ["2", "4", "5", "16"], s: ["Mean = 40 ÷ 8 = 5.", "Squared deviations: 9, 1, 1, 1, 0, 0, 4, 16. Sum = 32.", "Variance = 32 ÷ 8 = 4, so SD = 2."] },
    { t: "Compound interest", w: "market", q: "₦100,000 is saved at 5% compound interest per annum. Find the amount after 2 years.", o: ["₦110,250", "₦110,000", "₦10,250", "₦105,000"], s: ["Year 1: 100,000 × 1.05 = 105,000.", "Year 2: 105,000 × 1.05 = ₦110,250."] },
    { t: "Hire purchase", w: "market", q: "A TV is bought on hire purchase: ₦20,000 deposit and 6 monthly payments of ₦15,000. Find the hire purchase price.", o: ["₦110,000", "₦90,000", "₦35,000", "₦120,000"], s: ["Instalments: 6 × 15,000 = ₦90,000.", "Total = 20,000 + 90,000 = ₦110,000."] },
    { t: "Mean", w: "clinic", q: "The mean of 4, x, 7 and 9 is 6. Find x.", o: ["4", "6", "24", "2"], s: ["Total = 4 × 6 = 24.", "4 + x + 7 + 9 = 24, so x = 4."] },
  ]),
];
