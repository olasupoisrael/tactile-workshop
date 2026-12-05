// src/lib/class-practice/primary.ts
// Primary 1–6 practice, term by term. SabiMaths originals. Primary 1 follows
// the chapter order of Learn Africa's New Method Mathematics 1 teacher's guide;
// Primary 2–6 follow the NERDC scheme of work.
import { build, type ClassQuestion } from "./types";

export const PRIMARY_QUESTIONS: readonly ClassQuestion[] = [
  // ================= PRIMARY 1 (New Method Mathematics 1 chapter order) =================
  ...build("p1", 1, [
    { t: "Whole numbers 1–99", w: "solar-lab", q: "What number comes after 9?", o: ["10", "8", "11", "19"], s: ["Count on: 7, 8, 9, 10.", "The number after 9 is 10."] },
    { t: "Whole numbers 1–99", w: "solar-lab", q: "What number comes between 14 and 16?", o: ["15", "13", "17", "41"], s: ["Count: 14, 15, 16.", "15 is in the middle."] },
    { t: "Whole numbers 1–99", w: "solar-lab", q: "Which number is the biggest: 12, 21, 9 or 18?", o: ["21", "12", "9", "18"], s: ["Compare the tens first: 21 has 2 tens.", "21 is the biggest."] },
    { t: "Whole number 0 (zero)", w: "solar-lab", q: "A basket had 3 mangoes. All 3 were eaten. How many mangoes are left?", o: ["0", "3", "1", "6"], s: ["Nothing is left.", "We write nothing as 0 (zero)."] },
    { t: "Whole number 10 (tens and units)", w: "solar-lab", q: "How many tens are in 46?", o: ["4", "6", "46", "10"], s: ["46 = 4 tens and 6 units.", "So there are 4 tens."] },
    { t: "Fractions", w: "market", q: "Half of 8 oranges is how many oranges?", o: ["4", "2", "16", "6"], s: ["Half means 2 equal shares.", "8 shared into 2 equal groups is 4 each."] },
    { t: "Fractions", w: "market", q: "An orange is cut into 4 equal parts. What is one part called?", o: ["One quarter", "One half", "One whole", "Four"], s: ["4 equal parts: each part is one quarter (1/4)."] },
  ]),
  ...build("p1", 2, [
    { t: "Addition of whole numbers", w: "market", q: "4 + 3 = ?", o: ["7", "6", "8", "1"], s: ["Start at 4 and count on 3: 5, 6, 7.", "4 + 3 = 7."] },
    { t: "Addition of whole numbers", w: "market", q: "Ada has 5 sweets. Emeka gives her 4 more. How many sweets does she have now?", o: ["9", "1", "8", "10"], s: ["'Gives her more' means add.", "5 + 4 = 9 sweets."] },
    { t: "Subtraction of whole numbers", w: "market", q: "9 − 4 = ?", o: ["5", "13", "4", "6"], s: ["Start at 9 and count back 4: 8, 7, 6, 5.", "9 − 4 = 5."] },
    { t: "Subtraction of whole numbers", w: "market", q: "There are 10 birds on a tree. 3 fly away. How many are left?", o: ["7", "13", "3", "6"], s: ["'Fly away' means take away.", "10 − 3 = 7 birds."] },
    { t: "Open sentences", w: "football", q: "Find the missing number: 3 + □ = 8.", o: ["5", "11", "3", "8"], s: ["Count on from 3 to 8: 4, 5, 6, 7, 8. That is 5 steps.", "□ = 5."] },
    { t: "Open sentences", w: "football", q: "Find the missing number: □ − 2 = 6.", o: ["8", "4", "6", "2"], s: ["Which number, take away 2, leaves 6?", "6 + 2 = 8."] },
  ]),
  ...build("p1", 3, [
    { t: "Money", w: "market", q: "Mama gives you a ₦10 note and a ₦5 coin. How much money is that?", o: ["₦15", "₦5", "₦105", "₦50"], s: ["Add the money: ₦10 + ₦5.", "= ₦15."] },
    { t: "Length", w: "workshop", q: "Which is longer?", o: ["The classroom door", "A pencil", "They are the same", "You cannot tell"], s: ["A door is taller than you; a pencil fits in your hand.", "The door is longer."] },
    { t: "Time", w: "motor-park", q: "The long hand is on 12 and the short hand is on 7. What time is it?", o: ["7 o'clock", "12 o'clock", "Half past 7", "7 minutes"], s: ["The long hand on 12 means 'o'clock'.", "The short hand shows the hour: 7 o'clock."] },
    { t: "Weight", w: "market", q: "Which is heavier?", o: ["A bag of rice", "A feather", "A sheet of paper", "A leaf"], s: ["A bag of rice is hard to lift; the others are very light.", "The bag of rice is heaviest."] },
    { t: "Three-dimensional shapes", w: "workshop", q: "Which of these has the shape of a cuboid?", o: ["A matchbox", "A ball", "A tin of milk", "An ice-cream cone"], s: ["A cuboid is a box shape with 6 flat rectangular faces.", "A matchbox is a cuboid."] },
    { t: "Two-dimensional shapes", w: "tailor", q: "Which shape is round like a coin?", o: ["Circle", "Square", "Triangle", "Rectangle"], s: ["A circle has no corners and is round.", "A coin is a circle."] },
    { t: "Two-dimensional shapes", w: "tailor", q: "A shape has 4 equal sides and 4 square corners. What is it?", o: ["A square", "A rectangle", "A circle", "A triangle"], s: ["A rectangle has 2 long and 2 short sides.", "All 4 sides equal: a square."] },
    { t: "Data (pictograms)", w: "clinic", q: "A pictogram shows 6 pictures for rice and 4 pictures for beans. Each picture is 1 child. How many more children chose rice?", o: ["2", "10", "6", "4"], s: ["Rice: 6 children. Beans: 4 children.", "6 − 4 = 2 more."] },
  ]),

  // ================= PRIMARY 2 =================
  ...build("p2", 1, [
    { t: "Place value", w: "solar-lab", q: "Write 'four hundred and seven' in figures.", o: ["407", "470", "4007", "47"], s: ["4 hundreds, 0 tens, 7 units.", "= 407."] },
    { t: "Whole numbers 1–300", w: "solar-lab", q: "What is 10 more than 95?", o: ["105", "96", "85", "195"], s: ["95 + 10 = 105."] },
    { t: "Place value", w: "solar-lab", q: "What is the value of the 3 in 352?", o: ["300", "3", "30", "352"], s: ["352 = 3 hundreds, 5 tens, 2 units.", "The 3 stands for 300."] },
    { t: "Ordering of numbers", w: "solar-lab", q: "Which number is the smallest: 302, 230, 320 or 203?", o: ["203", "230", "302", "320"], s: ["Compare hundreds: 230 and 203 both have 2 hundreds.", "Compare tens: 203 has 0 tens, so it is smallest."] },
    { t: "Fractions (halves and quarters)", w: "market", q: "A cake is cut into 4 equal pieces. Bola eats 1 piece. What fraction of the cake did she eat?", o: ["1/4", "1/3", "4/1", "3/4"], s: ["There are 4 equal pieces and she ate 1.", "Fraction = 1/4."] },
  ]),
  ...build("p2", 2, [
    { t: "Addition of 2- and 3-digit numbers", w: "market", q: "36 + 27 = ?", o: ["63", "53", "513", "62"], s: ["Units: 6 + 7 = 13. Write 3, carry 1.", "Tens: 3 + 2 + 1 = 6.", "Answer: 63."] },
    { t: "Subtraction of 2- and 3-digit numbers", w: "market", q: "52 − 18 = ?", o: ["34", "46", "44", "36"], s: ["Units: 2 − 8 is not possible, so borrow 1 ten: 12 − 8 = 4.", "Tens: 4 − 1 = 3.", "Answer: 34."] },
    { t: "Multiplication", w: "market", q: "There are 3 baskets with 4 oranges in each. How many oranges are there?", o: ["12", "7", "34", "10"], s: ["3 groups of 4 = 4 + 4 + 4.", "= 12 oranges."] },
    { t: "Multiplication", w: "market", q: "5 × 2 = ?", o: ["10", "7", "52", "3"], s: ["5 × 2 means 5 + 5.", "= 10."] },
  ]),
  ...build("p2", 3, [
    { t: "Money", w: "market", q: "A biscuit costs ₦50. You pay with ₦100. How much change do you get?", o: ["₦50", "₦150", "₦100", "₦5"], s: ["Change = money paid − cost.", "₦100 − ₦50 = ₦50."] },
    { t: "Time", w: "motor-park", q: "How many days are in a week?", o: ["7", "5", "12", "30"], s: ["Sunday, Monday, Tuesday, Wednesday, Thursday, Friday, Saturday.", "7 days."] },
    { t: "Time", w: "motor-park", q: "The short hand is on 3 and the long hand is on 12. What time is it?", o: ["3 o'clock", "12 o'clock", "Half past 3", "Quarter past 12"], s: ["The long hand on 12 means 'o'clock'.", "The short hand shows the hour: 3 o'clock."] },
    { t: "Weight", w: "market", q: "Which is heavier?", o: ["A bag of rice", "A feather", "A sheet of paper", "A leaf"], s: ["A bag of rice is hard to lift; the others are very light.", "The bag of rice is heaviest."] },
    { t: "Two-dimensional shapes", w: "tailor", q: "How many corners does a square have?", o: ["4", "3", "0", "5"], s: ["A square has 4 sides and 4 corners."] },
  ]),

  ...build("p3", 1, [
    { t: "Counting and writing numbers", w: "solar-lab", q: "Write 6,085 in words.", o: ["Six thousand and eighty-five", "Six thousand, eight hundred and five", "Six hundred and eighty-five", "Sixty thousand and eighty-five"], s: ["6 thousands, 0 hundreds, 8 tens, 5 units.", "Six thousand and eighty-five."] },
    { t: "Place value", w: "solar-lab", q: "What is the place value of 6 in 4,629?", o: ["Hundreds", "Tens", "Thousands", "Units"], s: ["4,629 = 4 thousands, 6 hundreds, 2 tens, 9 units.", "6 is in the hundreds place."] },
    { t: "Fractions", w: "market", q: "Which fraction is equal to 1/2?", o: ["3/6", "2/3", "1/3", "2/5"], s: ["Multiply top and bottom of 1/2 by 3.", "1/2 = 3/6."] },
    { t: "Fractions", w: "market", q: "Which is bigger, 1/3 or 1/5?", o: ["1/3", "1/5", "They are equal", "You cannot tell"], s: ["Sharing among 3 people gives bigger pieces than sharing among 5.", "1/3 is bigger."] },
    { t: "Addition", w: "market", q: "Add 1,245 + 2,368.", o: ["3,613", "3,503", "3,513", "3,603"], s: ["Units 5 + 8 = 13: write 3 carry 1. Tens 4 + 6 + 1 = 11: write 1 carry 1.", "Hundreds 2 + 3 + 1 = 6. Thousands 1 + 2 = 3.", "Answer: 3,613."] },
    { t: "Subtraction", w: "market", q: "5,000 − 1,236 = ?", o: ["3,764", "4,236", "3,864", "4,764"], s: ["Borrow across the zeros: think of 5,000 as 4 thousands, 9 hundreds, 9 tens and 10 units.", "10 − 6 = 4, 9 − 3 = 6, 9 − 2 = 7, 4 − 1 = 3.", "Answer: 3,764."] },
  ]),
  ...build("p3", 2, [
    { t: "Multiplication", w: "market", q: "7 × 8 = ?", o: ["56", "54", "48", "63"], s: ["7 × 8 = 8 + 8 + 8 + 8 + 8 + 8 + 8.", "= 56."] },
    { t: "Multiplication", w: "market", q: "A crate holds 6 bottles. How many bottles are in 9 crates?", o: ["54", "15", "45", "63"], s: ["9 crates of 6 bottles = 9 × 6.", "= 54 bottles."] },
    { t: "Division", w: "market", q: "Share 12 sweets equally among 3 children. How many does each child get?", o: ["4", "3", "9", "15"], s: ["12 ÷ 3: give one each in turn until they run out.", "Each child gets 4."] },
    { t: "Division", w: "market", q: "63 ÷ 9 = ?", o: ["7", "6", "8", "9"], s: ["Which number times 9 gives 63?", "9 × 7 = 63, so 63 ÷ 9 = 7."] },
    { t: "Money", w: "market", q: "Nkechi buys bread for ₦350 and milk for ₦250. How much does she spend?", o: ["₦600", "₦100", "₦500", "₦650"], s: ["Add the costs: ₦350 + ₦250.", "= ₦600."] },
  ]),
  ...build("p3", 3, [
    { t: "Length", w: "workshop", q: "How many centimetres make 1 metre?", o: ["100", "10", "1,000", "12"], s: ["1 m = 100 cm."] },
    { t: "Perimeter", w: "workshop", q: "Find the perimeter of a square of side 5 cm.", o: ["20 cm", "25 cm", "10 cm", "15 cm"], s: ["A square has 4 equal sides.", "5 + 5 + 5 + 5 = 20 cm."] },
    { t: "Time", w: "motor-park", q: "School starts at 8:00 a.m. and break is at 10:30 a.m. How long is it from the start of school to break?", o: ["2 hours 30 minutes", "3 hours 30 minutes", "2 hours", "10 hours 30 minutes"], s: ["8:00 to 10:00 is 2 hours.", "10:00 to 10:30 is 30 minutes.", "Total: 2 hours 30 minutes."] },
  ]),

  // ================= PRIMARY 4 =================
  ...build("p4", 1, [
    { t: "Whole numbers", w: "solar-lab", q: "Write 2,045,300 in words.", o: ["Two million, forty-five thousand, three hundred", "Two million, four hundred and fifty thousand, three hundred", "Twenty million, forty-five thousand, three hundred", "Two thousand and forty-five, three hundred"], s: ["Split into groups of three: 2 | 045 | 300.", "2 million, 45 thousand, 300."] },
    { t: "Multiplication", w: "market", q: "234 × 6 = ?", o: ["1,404", "1,244", "1,384", "1,424"], s: ["200 × 6 = 1,200; 30 × 6 = 180; 4 × 6 = 24.", "1,200 + 180 + 24 = 1,404."] },
    { t: "Division", w: "market", q: "845 ÷ 5 = ?", o: ["169", "171", "159", "179"], s: ["8 ÷ 5 = 1 remainder 3; 34 ÷ 5 = 6 remainder 4; 45 ÷ 5 = 9.", "Answer: 169."] },
    { t: "L.C.M.", w: "solar-lab", q: "What are the first three multiples of 7?", o: ["7, 14, 21", "1, 7, 49", "7, 17, 27", "14, 21, 28"], s: ["Multiply 7 by 1, 2 and 3.", "7, 14, 21."] },
    { t: "H.C.F.", w: "solar-lab", q: "Which list gives all the factors of 12?", o: ["1, 2, 3, 4, 6, 12", "2, 3, 4, 6", "1, 2, 4, 8, 12", "12, 24, 36"], s: ["Factor pairs of 12: 1 × 12, 2 × 6, 3 × 4.", "Factors: 1, 2, 3, 4, 6, 12."] },
  ]),
  ...build("p4", 2, [
    { t: "Fractions", w: "market", q: "Reduce 6/8 to its lowest terms.", o: ["3/4", "2/3", "6/8", "1/2"], s: ["Divide top and bottom by 2.", "6/8 = 3/4."] },
    { t: "Decimals", w: "market", q: "Write 3/10 as a decimal.", o: ["0.3", "3.10", "0.03", "3.0"], s: ["Tenths go in the first place after the point.", "3/10 = 0.3."] },
    { t: "Decimals", w: "market", q: "2.5 + 1.75 = ?", o: ["4.25", "4.30", "3.80", "4.15"], s: ["Line up the points: 2.50 + 1.75.", "= 4.25."] },
    { t: "Estimation", w: "solar-lab", q: "Round 47 to the nearest ten.", o: ["50", "40", "47", "45"], s: ["47 is between 40 and 50.", "The units digit 7 is 5 or more, so round up to 50."] },
    { t: "Money", w: "market", q: "Three exercise books cost ₦450. What is the cost of one book?", o: ["₦150", "₦1,350", "₦135", "₦450"], s: ["Cost of one = ₦450 ÷ 3.", "= ₦150."] },
  ]),
  ...build("p4", 3, [
    { t: "Weight", w: "market", q: "How many grams are in 3 kg?", o: ["3,000 g", "300 g", "30 g", "30,000 g"], s: ["1 kg = 1,000 g.", "3 × 1,000 = 3,000 g."] },
    { t: "Squares and rectangles", w: "workshop", q: "Find the area of a rectangle 8 m long and 5 m wide.", o: ["40 m²", "26 m²", "13 m²", "80 m²"], s: ["Area = length × width.", "8 × 5 = 40 m²."] },
    { t: "Time", w: "motor-park", q: "Change 2 hours 15 minutes to minutes.", o: ["135 minutes", "215 minutes", "120 minutes", "75 minutes"], s: ["2 hours = 2 × 60 = 120 minutes.", "120 + 15 = 135 minutes."] },
    { t: "Capacity", w: "market", q: "How many 250 ml cups can be filled from a 1 litre bottle?", o: ["4", "2", "250", "5"], s: ["1 litre = 1,000 ml.", "1,000 ÷ 250 = 4 cups."] },
  ]),

  // ================= PRIMARY 5 =================
  ...build("p5", 1, [
    { t: "Prime numbers", w: "solar-lab", q: "Which of these is a prime number?", o: ["29", "21", "27", "33"], s: ["21 = 3 × 7, 27 = 3 × 9, 33 = 3 × 11.", "29 has only the factors 1 and 29, so it is prime."] },
    { t: "Large numbers", w: "solar-lab", q: "Write 3,500,000,000 in words.", o: ["Three billion, five hundred million", "Three million, five hundred thousand", "Thirty-five billion", "Three hundred and fifty million"], s: ["Groups of three: 3 | 500 | 000 | 000.", "3 billion, 500 million."] },
    { t: "L.C.M.", w: "solar-lab", q: "Find the L.C.M. of 6 and 8.", o: ["24", "48", "2", "14"], s: ["Multiples of 8: 8, 16, 24, …", "24 is the first that 6 also divides."] },
    { t: "H.C.F.", w: "solar-lab", q: "Find the H.C.F. of 18 and 30.", o: ["6", "3", "90", "2"], s: ["Factors of 18: 1, 2, 3, 6, 9, 18.", "Factors of 30: 1, 2, 3, 5, 6, 10, 15, 30.", "Highest common factor: 6."] },
    { t: "Adding fractions", w: "market", q: "2/3 + 1/4 = ?", o: ["11/12", "3/7", "3/12", "1 1/12"], s: ["L.C.M. of 3 and 4 is 12.", "8/12 + 3/12 = 11/12."] },
    { t: "Decimals", w: "market", q: "0.4 × 0.3 = ?", o: ["0.12", "1.2", "0.012", "0.7"], s: ["4 × 3 = 12.", "There are 2 decimal places in total, so 0.12."] },
  ]),
  ...build("p5", 2, [
    { t: "Percentages", w: "market", q: "Express 3/5 as a percentage.", o: ["60%", "35%", "30%", "53%"], s: ["Multiply by 100%: 3/5 × 100%.", "= 60%."] },
    { t: "Percentages", w: "market", q: "Find 15% of ₦2,000.", o: ["₦300", "₦150", "₦30", "₦1,700"], s: ["15% = 15/100.", "15/100 × 2,000 = ₦300."] },
    { t: "Ratio", w: "market", q: "Share 35 mangoes between Ade and Ola in the ratio 3 : 4. How many does Ola get?", o: ["20", "15", "4", "28"], s: ["Total parts = 3 + 4 = 7.", "One part = 35 ÷ 7 = 5.", "Ola gets 4 parts = 20."] },
    { t: "Profit and loss", w: "market", q: "A trader buys a bag for ₦1,200 and sells it for ₦1,500. What is the profit?", o: ["₦300", "₦2,700", "₦1,500", "₦200"], s: ["Profit = selling price − cost price.", "₦1,500 − ₦1,200 = ₦300."] },
    { t: "Number bases", w: "solar-lab", q: "Convert 1011₂ to a base ten number.", o: ["11", "13", "1011", "9"], s: ["1011₂ = 1 × 8 + 0 × 4 + 1 × 2 + 1 × 1.", "= 8 + 2 + 1 = 11."] },
    { t: "Open sentences", w: "football", q: "Find the missing number: □ + 17 = 42.", o: ["25", "59", "35", "24"], s: ["□ = 42 − 17.", "= 25."] },
  ]),
  ...build("p5", 3, [
    { t: "Measures of central tendency", w: "clinic", q: "Find the average of 6, 8 and 10.", o: ["8", "24", "6", "10"], s: ["Add them: 6 + 8 + 10 = 24.", "Divide by how many there are: 24 ÷ 3 = 8."] },
    { t: "Angles", w: "tailor", q: "A right angle measures:", o: ["90°", "180°", "45°", "360°"], s: ["A right angle is a square corner.", "It measures 90°."] },
    { t: "Area of a triangle", w: "workshop", q: "Find the area of a triangle with base 10 cm and height 6 cm.", o: ["30 cm²", "60 cm²", "16 cm²", "32 cm²"], s: ["Area = 1/2 × base × height.", "1/2 × 10 × 6 = 30 cm²."] },
    { t: "Volume", w: "workshop", q: "Find the volume of a box 5 cm long, 4 cm wide and 3 cm high.", o: ["60 cm³", "12 cm³", "47 cm³", "20 cm³"], s: ["Volume = length × width × height.", "5 × 4 × 3 = 60 cm³."] },
    { t: "Speed", w: "motor-park", q: "A bus travels 180 km in 3 hours. Find its average speed.", o: ["60 km/h", "540 km/h", "183 km/h", "90 km/h"], s: ["Speed = distance ÷ time.", "180 ÷ 3 = 60 km/h."] },
    { t: "Angles", w: "tailor", q: "Angles on a straight line add up to:", o: ["180°", "90°", "360°", "100°"], s: ["A straight line is half a full turn.", "Half of 360° = 180°."] },
    { t: "Chance", w: "clinic", q: "A bag has 3 red balls and 2 blue balls. You pick one without looking. What is the chance it is red?", o: ["3/5", "2/5", "3/2", "1/3"], s: ["There are 5 balls and 3 are red.", "Chance = 3/5."] },
  ]),

  // ================= PRIMARY 6 =================
  ...build("p6", 1, [
    { t: "Order of operations", w: "market", q: "Evaluate 8 + 4 × 3.", o: ["20", "36", "15", "24"], s: ["Multiply before you add (BODMAS).", "4 × 3 = 12, then 8 + 12 = 20."] },
    { t: "Approximation", w: "market", q: "Round 3.476 to 1 decimal place.", o: ["3.5", "3.4", "3.48", "3.0"], s: ["Look at the second decimal digit: 7.", "7 is 5 or more, so 3.4 rounds up to 3.5."] },
    { t: "Estimation", w: "market", q: "Estimate 49 × 21 by rounding each number to the nearest ten.", o: ["1,000", "1,029", "900", "800"], s: ["49 ≈ 50 and 21 ≈ 20.", "50 × 20 = 1,000."] },
    { t: "Scale drawing", w: "motor-park", q: "On a map, 1 cm stands for 5 km. Two towns are 7 cm apart on the map. How far apart are they really?", o: ["35 km", "12 km", "7 km", "75 km"], s: ["Each cm is 5 km.", "7 × 5 = 35 km."] },
    { t: "L.C.M.", w: "solar-lab", q: "Find the L.C.M. of 4, 6 and 9.", o: ["36", "72", "24", "216"], s: ["4 = 2², 6 = 2 × 3, 9 = 3².", "L.C.M. = 2² × 3² = 36."] },
  ]),
  ...build("p6", 2, [
    { t: "Proportion", w: "market", q: "If 4 pens cost ₦200, how much do 7 pens cost?", o: ["₦350", "₦280", "₦1,400", "₦300"], s: ["One pen costs ₦200 ÷ 4 = ₦50.", "7 pens cost 7 × ₦50 = ₦350."] },
    { t: "Percentages", w: "market", q: "Increase ₦800 by 25%.", o: ["₦1,000", "₦825", "₦200", "₦600"], s: ["25% of ₦800 = ₦200.", "₦800 + ₦200 = ₦1,000."] },
    { t: "Indices", w: "market", q: "Evaluate 2⁵.", o: ["32", "10", "25", "64"], s: ["2⁵ = 2 × 2 × 2 × 2 × 2.", "= 32."] },
    { t: "Open sentences", w: "football", q: "Find x: 3x + 5 = 20.", o: ["5", "15", "8", "25/3"], s: ["Take away 5 from both sides: 3x = 15.", "Divide by 3: x = 5."] },
    { t: "Pythagoras' rule", w: "workshop", q: "The two shorter sides of a right-angled triangle are 5 cm and 12 cm. Find the longest side.", o: ["13 cm", "17 cm", "7 cm", "60 cm"], s: ["Longest side² = 5² + 12² = 25 + 144 = 169.", "√169 = 13 cm."] },
    { t: "Perimeter", w: "workshop", q: "Find the perimeter of a rectangular farm 15 m long and 9 m wide.", o: ["48 m", "24 m", "135 m", "33 m"], s: ["Perimeter = 2 × (length + width).", "2 × (15 + 9) = 48 m."] },
  ]),
  ...build("p6", 3, [
    { t: "Polygons", w: "tailor", q: "What is the sum of the interior angles of a pentagon?", o: ["540°", "360°", "720°", "180°"], s: ["Sum = (n − 2) × 180° with n = 5.", "3 × 180° = 540°."] },
    { t: "Speed, distance and time", w: "motor-park", q: "A car travels at 80 km/h for 2½ hours. How far does it go?", o: ["200 km", "160 km", "32 km", "82.5 km"], s: ["Distance = speed × time.", "80 × 2.5 = 200 km."] },
    { t: "Capacity", w: "market", q: "How many litres is 4,500 cm³?", o: ["4.5 litres", "45 litres", "0.45 litres", "450 litres"], s: ["1 litre = 1,000 cm³.", "4,500 ÷ 1,000 = 4.5 litres."] },
    { t: "Statistics", w: "clinic", q: "Find the mode of 3, 5, 5, 7, 8, 5, 3.", o: ["5", "3", "7", "8"], s: ["The mode is the number that appears most often.", "5 appears 3 times."] },
    { t: "Probability", w: "clinic", q: "A coin is tossed once. What is the probability of getting a head?", o: ["1/2", "1", "0", "1/4"], s: ["There are 2 equally likely outcomes: head or tail.", "P(head) = 1/2."] },
    { t: "Number bases", w: "solar-lab", q: "Write 13 in base two.", o: ["1101", "1011", "1110", "111"], s: ["13 = 8 + 4 + 1.", "8s: 1, 4s: 1, 2s: 0, 1s: 1, giving 1101₂."] },
  ]),
];
