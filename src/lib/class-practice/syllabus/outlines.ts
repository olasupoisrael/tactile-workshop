// src/lib/class-practice/syllabus/outlines.ts
// The curriculum outlines the class syllabi are checked against, copied
// item by item from the outline files in docs/curriculum
// (teacher's guide contents pages and the NERDC primary scheme). Each outline
// item names the syllabus section(s) in the same chapter whose questions
// cover it. class-syllabus.test.ts fails if an outline chapter or item has
// no section in code, or if a named section is missing or makes no questions.
// Structure only: no textbook text is copied.

/** [outline item, syllabus sections in that chapter that cover it] */
export type OutlineItem = readonly [item: string, sections: readonly string[]];
export type OutlineChapter = { n: number; title: string; items: readonly OutlineItem[] };
export type CurriculumOutline = { level: string; track: "core" | "further"; source: string; chapters: readonly OutlineChapter[] };

export const CURRICULUM_OUTLINES: readonly CurriculumOutline[] = [
  {
    level: "p1",
    track: "core",
    source: "docs/curriculum/p1-outline.md: New Method Mathematics for Primary Schools 1 (Learn Africa teacher's guide)",
    chapters: [
      {
        n: 1,
        title: "Whole numbers 1–5",
        items: [
          ["Sorting and classifying objects", ["Sorting and classifying objects"]],
          ["Identifying numbers of objects 1–5", ["Identifying numbers of objects 1–5"]],
          ["Reading numbers 1–5", ["Reading numbers 1–5"]],
          ["Writing numbers 1–5", ["Writing numbers 1–5"]],
          ["Ordering numbers 1–5", ["Ordering numbers 1–5"]],
        ],
      },
      {
        n: 2,
        title: "Whole number 0 (zero)",
        items: [
          ["Recognising 0 (zero)", ["Recognising 0 (zero)"]],
          ["Writing 0 (zero)", ["Writing 0 (zero)"]],
          ["Writing 0–5", ["Writing 0–5"]],
        ],
      },
      {
        n: 3,
        title: "Whole numbers 6–9",
        items: [
          ["Sorting and classifying", ["Sorting and classifying"]],
          ["Identifying numbers 6–9", ["Identifying numbers 6–9"]],
          ["Counting and reading numbers 1–9", ["Counting and reading numbers 1–9"]],
          ["Writing 6–9", ["Writing 6–9"]],
          ["Ordering numbers 6–9", ["Ordering numbers 6–9"]],
        ],
      },
      {
        n: 4,
        title: "Whole number 10 (tens and units)",
        items: [
          ["Recognising 10 as a group", ["Recognising 10 as a group"]],
          ["Place value: tens and units", ["Place value: tens and units"]],
        ],
      },
      {
        n: 5,
        title: "Whole numbers 1–99",
        items: [
          ["Identifying and reading numbers 1–99", ["Identifying and reading numbers 1–99"]],
          ["Writing numbers 1–99", ["Writing numbers 1–99"]],
          ["Ordering numbers 1–99", ["Ordering numbers 1–99"]],
        ],
      },
      {
        n: 6,
        title: "Fractions",
        items: [
          ["One-half of a whole", ["One-half of a whole"]],
          ["One-quarter of a whole", ["One-quarter of a whole"]],
          ["Relationship between one-half and one-quarter", ["Relationship between one-half and one-quarter"]],
        ],
      },
      {
        n: 7,
        title: "Addition of whole numbers",
        items: [
          ["Addition with sum less than 5", ["Addition with sum less than 5"]],
          ["Addition with sum less than 10", ["Addition with sum less than 10"]],
          ["Addition with sum less than 18", ["Addition with sum less than 18"]],
          ["Addition of 2-digit numbers (sum not more than 40)", ["Addition of 2-digit numbers (sum not more than 40)"]],
        ],
      },
      {
        n: 8,
        title: "Subtraction of whole numbers",
        items: [
          ["Subtraction of numbers not greater than 9", ["Subtraction of numbers not greater than 9"]],
          ["Subtraction of numbers not greater than 18", ["Subtraction of numbers not greater than 18"]],
          ["Subtraction of numbers not greater than 40", ["Subtraction of numbers not greater than 40"]],
        ],
      },
      {
        n: 9,
        title: "Open sentences",
        items: [
          ["Missing number in addition: a + □ = c", ["Missing number in addition: a + □ = c"]],
          ["Missing numbers in addition sentences: □ + b = c", ["Missing numbers in addition sentences: □ + b = c"]],
          ["Using the number line", ["Using the number line"]],
          ["Missing number in subtraction: a − □ = c", ["Missing number in subtraction: a − □ = c"]],
          ["Missing numbers in subtraction sentences: □ − b = c", ["Missing numbers in subtraction sentences: □ − b = c"]],
          ["Word problems", ["Word problems"]],
        ],
      },
      {
        n: 10,
        title: "Money",
        items: [
          ["Nigerian coins and notes", ["Nigerian coins and notes"]],
          ["Sum of two or three coins or notes", ["Sum of two or three coins or notes"]],
          ["Shopping with ₦50 and receiving change", ["Shopping with ₦50 and receiving change"]],
        ],
      },
      {
        n: 11,
        title: "Length",
        items: [
          ["Idea of length", ["Idea of length"]],
          ["Comparing length", ["Comparing length"]],
          ["Ordering length", ["Ordering length"]],
          ["Natural units of measuring length", ["Natural units of measuring length"]],
          ["Things that can be measured in our environment", ["Things that can be measured in our environment"]],
        ],
      },
      {
        n: 12,
        title: "Time",
        items: [
          ["The idea of time", ["The idea of time"]],
          ["Telling the time to the hour", ["Telling the time to the hour"]],
        ],
      },
      {
        n: 13,
        title: "Weight",
        items: [
          ["Heavy and light objects", ["Heavy and light objects"]],
          ["Comparing weights of objects", ["Comparing weights of objects"]],
        ],
      },
      {
        n: 14,
        title: "Three-dimensional shapes",
        items: [
          ["Sorting three-dimensional shapes", ["Sorting three-dimensional shapes"]],
          ["Identifying and naming solids", ["Identifying and naming solids"]],
          ["Three-dimensional shapes in our environment", ["Three-dimensional shapes in our environment"]],
          ["Cubes and cuboids", ["Cubes and cuboids"]],
        ],
      },
      {
        n: 15,
        title: "Two-dimensional shapes",
        items: [
          ["Sorting two-dimensional shapes", ["Sorting two-dimensional shapes"]],
          ["Naming squares, rectangles and circles", ["Naming squares, rectangles and circles"]],
          ["Squares and rectangles", ["Squares and rectangles"]],
          ["Squares, rectangles and circles in our environment", ["Squares, rectangles and circles in our environment"]],
        ],
      },
      {
        n: 16,
        title: "Data (pictograms)",
        items: [
          ["Answering questions from pictures", ["Answering questions from pictures"]],
        ],
      },
    ],
  },
  {
    level: "p2",
    track: "core",
    source: "docs/curriculum/primary-2-6-outline.md: NERDC Primary 2 Mathematics scheme of work",
    chapters: [
      {
        n: 1,
        title: "Whole numbers 1–300",
        items: [
          ["counting", ["Counting numbers 1–300"]],
          ["reading/writing", ["Reading and writing numbers in figures and words"]],
          ["skip counting 2s/3s/10s", ["Skip counting in 2s, 3s and 10s"]],
          ["reverse counting", ["Reverse counting"]],
          ["sorting", ["Sorting and classifying objects"]],
        ],
      },
      {
        n: 2,
        title: "Place value",
        items: [
          ["H/T/U", ["Hundreds, tens and units"]],
          ["regrouping tens/hundreds", ["Grouping into tens and hundreds"]],
          ["up to 500", ["Value of each digit (up to 500)"]],
        ],
      },
      {
        n: 3,
        title: "Ordering of numbers",
        items: [
          ["<, >, = to 350", ["Using <, > and =", "Arranging numbers in order"]],
        ],
      },
      {
        n: 4,
        title: "Fractions",
        items: [
          ["½", ["Meaning of half and quarter"]],
          ["¼ of shapes and collections", ["Meaning of half and quarter", "Half and quarter of a collection"]],
          ["¾ of a collection", ["Three-quarters"]],
        ],
      },
      {
        n: 5,
        title: "Addition",
        items: [
          ["words: sum/total/altogether", ["Words for addition: sum, total, altogether, plus"]],
          ["2-digit without exchanging", ["Adding 2-digit numbers without exchanging"]],
          ["stories", ["Addition stories"]],
        ],
      },
      {
        n: 6,
        title: "Subtraction",
        items: [
          ["words: take away/difference", ["Words for subtraction: take away, difference, left"]],
          ["2-digit without exchanging", ["Subtracting 2-digit numbers without exchanging"]],
          ["stories", ["Subtraction stories"]],
        ],
      },
      {
        n: 7,
        title: "Mixed addition and subtraction",
        items: [
          ["to 500", ["Adding and subtracting with hundreds, tens and units", "Mixed problems"]],
        ],
      },
      {
        n: 8,
        title: "Addition of 2- and 3-digit numbers",
        items: [
          ["three numbers", ["Adding three numbers"]],
          ["expanded form", ["Expanded form (tens and units)"]],
          ["shop purchases", ["Real-life addition (shopping)"]],
          ["2- and 3-digit numbers", ["Adding two 2-digit numbers", "Adding two 3-digit numbers without exchanging"]],
        ],
      },
      {
        n: 9,
        title: "Subtraction of 2- and 3-digit numbers",
        items: [
          ["with regrouping", ["Subtracting 2-digit numbers with regrouping", "Subtracting 3-digit numbers without regrouping"]],
          ["change", ["Paying in a shop and collecting change"]],
        ],
      },
      {
        n: 10,
        title: "Odd and even numbers to 100",
        items: [
          ["odd+odd=even", ["Identifying odd and even numbers (1–100)"]],
          ["odd and even numbers to 100", ["Identifying odd and even numbers (1–100)"]],
        ],
      },
      {
        n: 11,
        title: "Open sentences",
        items: [
          ["+", ["What is an open sentence?", "Deciding to add or subtract", "Solving open sentences"]],
          ["−", ["Deciding to add or subtract", "Solving open sentences"]],
        ],
      },
      {
        n: 12,
        title: "Multiplication",
        items: [
          ["repeated addition", ["Multiplication as repeated addition"]],
          ["sign", ["The multiplication sign"]],
          ["tables 2 and 3", ["Tables of 2 and 3"]],
          ["2-digit × 2 or 3", ["Multiplying 2-digit numbers by 2 or 3"]],
        ],
      },
      {
        n: 13,
        title: "Money",
        items: [
          ["coins/notes", ["Nigerian coins and notes", "Changing money into smaller units"]],
          ["naira↔kobo", ["Changing naira to kobo and kobo to naira"]],
          ["change up to ₦100", ["Changing money into smaller units", "Shopping with up to ₦100"]],
          ["shopping", ["Shopping with up to ₦100"]],
        ],
      },
      {
        n: 14,
        title: "Time",
        items: [
          ["clock hands", ["Hands of the clock"]],
          ["hour/half hour", ["Telling the time to the hour and half hour"]],
          ["analogue/digital", ["Telling the time to the hour and half hour"]],
          ["days", ["Days of the week"]],
          ["weekdays/weekends", ["Days of the week"]],
          ["calendar", ["Months and the calendar"]],
        ],
      },
      {
        n: 15,
        title: "Length",
        items: [
          ["non-standard units", ["Natural (non-standard) units"]],
          ["m and cm", ["Standard units: metres and centimetres"]],
        ],
      },
      {
        n: 16,
        title: "Weight",
        items: [
          ["heavier/lighter", ["Heavier and lighter"]],
          ["ordering", ["Arranging objects by weight"]],
        ],
      },
      {
        n: 17,
        title: "Capacity",
        items: [
          ["containers", ["Meaning of capacity and measuring containers"]],
          ["ordering", ["Comparing and ordering containers"]],
          ["filling", ["Meaning of capacity and measuring containers"]],
        ],
      },
      {
        n: 18,
        title: "2D shapes",
        items: [
          ["sides", ["Squares, rectangles, circles and triangles", "Counting sides and corners"]],
          ["corners", ["Counting sides and corners"]],
        ],
      },
      {
        n: 19,
        title: "Area",
        items: [
          ["unit squares", ["Area by counting squares"]],
          ["comparing", ["Comparing areas"]],
        ],
      },
      {
        n: 20,
        title: "3D shapes",
        items: [
          ["cube", ["Cubes, cuboids and cylinders"]],
          ["cuboid", ["Cubes, cuboids and cylinders"]],
          ["cylinder", ["Cubes, cuboids and cylinders"]],
          ["faces", ["Faces and edges"]],
          ["edges", ["Faces and edges"]],
        ],
      },
      {
        n: 21,
        title: "Data collection",
        items: [
          ["sorting", ["Collecting and sorting data"]],
          ["more/less", ["Collecting and sorting data"]],
        ],
      },
    ],
  },
  {
    level: "p3",
    track: "core",
    source: "docs/curriculum/primary-2-6-outline.md: NERDC Primary 3 Mathematics scheme of work",
    chapters: [
      {
        n: 1,
        title: "Counting/writing numbers to 750",
        items: [
          ["numerals and words", ["Reading and writing numbers up to 1,000 in figures and words", "Counting in units, tens, hundreds and thousands"]],
          ["skip counting 5s/6s/7s/9s", ["Skip counting in 5s, 6s, 7s and 9s"]],
          ["reverse", ["Reverse counting"]],
        ],
      },
      {
        n: 2,
        title: "Place value",
        items: [
          ["H/T/U", ["Grouping numbers into hundreds, tens and units"]],
          ["value of digits", ["Place value and value of digits"]],
        ],
      },
      {
        n: 3,
        title: "Ordering",
        items: [
          ["<, >, =", ["Using <, > and =", "Arranging numbers in order"]],
        ],
      },
      {
        n: 4,
        title: "Fractions",
        items: [
          ["of shapes and objects", ["Fractions of shapes", "Fractions of a collection of objects"]],
          ["same denominator: compare", ["Comparing fractions with the same denominator", "Ordering fractions"]],
          ["equivalent", ["Equivalent fractions"]],
          ["add", ["Adding fractions with the same denominator"]],
        ],
      },
      {
        n: 5,
        title: "Addition",
        items: [
          ["2- and 3-digit", ["Adding 2- and 3-digit numbers without exchanging", "Real-life addition"]],
          ["with carrying", ["Adding with exchanging (carrying)"]],
          ["three numbers", ["Adding three 2-digit numbers"]],
          ["partial sums", ["Partial sum method"]],
        ],
      },
      {
        n: 6,
        title: "Subtraction",
        items: [
          ["with and without regrouping", ["Subtracting without regrouping", "Subtracting with regrouping", "Real-life subtraction"]],
        ],
      },
      {
        n: 7,
        title: "Fractions",
        items: [
          ["add/subtract like fractions", ["Adding fractions with the same denominator", "Subtracting fractions with the same denominator", "Real-life problems on fractions"]],
        ],
      },
      {
        n: 8,
        title: "Multiplication",
        items: [
          ["tables 2–9", ["Multiplication tables 2 to 9"]],
          ["2-digit × 1-digit", ["Multiplying a 2-digit number by a 1-digit number"]],
          ["three numbers", ["Multiplying three 1-digit numbers"]],
          ["distributive rule", ["The distributive rule"]],
        ],
      },
      {
        n: 9,
        title: "Division",
        items: [
          ["no remainder", ["Dividing a 2-digit number by a 1-digit number (no remainder)"]],
          ["factors up to 48", ["Factors of whole numbers up to 48"]],
        ],
      },
      {
        n: 10,
        title: "Open sentences",
        items: [
          ["Open sentences", ["Open sentences in real life", "Finding missing numbers"]],
        ],
      },
      {
        n: 11,
        title: "Money",
        items: [
          ["naira↔kobo", ["Changing naira to kobo and kobo to naira"]],
          ["add/subtract", ["Adding and subtracting money"]],
          ["multiply money to ₦200", ["Multiplying money (up to ₦200)"]],
          ["shopping", ["Shopping"]],
        ],
      },
      {
        n: 12,
        title: "Length",
        items: [
          ["non-standard", ["Measuring with non-standard units"]],
          ["cm and m", ["Metres and centimetres", "Adding and subtracting lengths"]],
        ],
      },
      {
        n: 13,
        title: "Perimeter",
        items: [
          ["squares", ["Perimeter of squares and rectangles", "Real-life problems on perimeter"]],
          ["rectangles", ["Perimeter of squares and rectangles"]],
          ["triangles", ["Perimeter of triangles and regular shapes"]],
        ],
      },
      {
        n: 14,
        title: "Area",
        items: [
          ["unit squares", ["Area by counting unit squares"]],
          ["formula", ["Area of squares and rectangles by formula"]],
        ],
      },
      {
        n: 15,
        title: "Time",
        items: [
          ["clock", ["Reading the time on a clock"]],
          ["calendar", ["Days, weeks, months and the calendar"]],
          ["dates", ["Reading dates and planning events"]],
        ],
      },
      {
        n: 16,
        title: "Weight",
        items: [
          ["g and kg", ["Grams and kilograms", "Comparing and calculating weights"]],
        ],
      },
      {
        n: 17,
        title: "Capacity",
        items: [
          ["litres", ["The litre"]],
          ["measuring cylinder", ["Measuring with a graduated cylinder"]],
        ],
      },
      {
        n: 18,
        title: "Symmetry",
        items: [
          ["lines of symmetry", ["Lines of symmetry"]],
          ["properties of square", ["Properties of squares, rectangles and triangles"]],
          ["rectangle", ["Properties of squares, rectangles and triangles"]],
          ["triangle", ["Properties of squares, rectangles and triangles"]],
          ["curves vs straight lines", ["Curves and straight lines"]],
        ],
      },
      {
        n: 19,
        title: "Everyday statistics",
        items: [
          ["pictograms", ["Reading pictograms"]],
          ["mode", ["The mode"]],
        ],
      },
    ],
  },
  {
    level: "p4",
    track: "core",
    source: "docs/curriculum/primary-2-6-outline.md: NERDC Primary 4 Mathematics scheme of work",
    chapters: [
      {
        n: 1,
        title: "Whole numbers",
        items: [
          ["1,000–9,999", ["Counting and reading numbers from 1,000 to 9,999", "Place value of numbers up to 9,999"]],
          ["to one million", ["Writing numbers up to one million"]],
          ["place value", ["Place value of numbers up to one million"]],
        ],
      },
      {
        n: 2,
        title: "Skip counting",
        items: [
          ["5s", ["Counting in 5s and 7s"]],
          ["7s", ["Counting in 5s and 7s"]],
          ["60s", ["Counting in 60s"]],
          ["100s", ["Counting in 100s and 1,000s up to 10,000"]],
          ["1000s", ["Counting in 100s and 1,000s up to 10,000"]],
        ],
      },
      {
        n: 3,
        title: "Ordering and comparing",
        items: [
          ["to 1,000,000", ["Ordering numbers up to 1,000,000", "Using <, > and ="]],
        ],
      },
      {
        n: 4,
        title: "Roman numerals",
        items: [
          ["to M", ["Counting Roman numerals up to M (1,000)", "Changing Arabic numbers to Roman numerals and back"]],
          ["clock faces", ["Reading clock faces with Roman numerals"]],
        ],
      },
      {
        n: 5,
        title: "Addition and subtraction",
        items: [
          ["Addition and subtraction", ["Addition of whole numbers", "Subtraction of whole numbers"]],
        ],
      },
      {
        n: 6,
        title: "Multiplication",
        items: [
          ["Multiplication", ["Multiplying whole numbers"]],
        ],
      },
      {
        n: 7,
        title: "Division",
        items: [
          ["Division", ["Dividing whole numbers"]],
        ],
      },
      {
        n: 8,
        title: "LCM",
        items: [
          ["LCM", ["Multiples of numbers", "Lowest common multiple"]],
        ],
      },
      {
        n: 9,
        title: "HCF",
        items: [
          ["HCF", ["Highest common factor"]],
        ],
      },
      {
        n: 10,
        title: "Fractions",
        items: [
          ["proper", ["Proper, improper and mixed fractions"]],
          ["improper", ["Proper, improper and mixed fractions"]],
          ["mixed", ["Proper, improper and mixed fractions"]],
          ["equivalent", ["Equivalent fractions"]],
          ["add/subtract like and unlike", ["Adding and subtracting like fractions", "Adding and subtracting unlike fractions"]],
          ["lowest terms", ["Reducing to lowest terms"]],
        ],
      },
      {
        n: 11,
        title: "Decimals",
        items: [
          ["add", ["Adding and subtracting decimals"]],
          ["subtract", ["Adding and subtracting decimals"]],
          ["multiply", ["Multiplying decimals"]],
          ["divide", ["Dividing decimals"]],
          ["tenths/hundredths/thousandths", ["Fractions with 10, 100 and 1,000 as denominator"]],
        ],
      },
      {
        n: 12,
        title: "Squares and square roots",
        items: [
          ["Squares and square roots", ["Squares of whole numbers", "Square roots of whole numbers"]],
        ],
      },
      {
        n: 13,
        title: "Estimation",
        items: [
          ["rounding", ["Rounding numbers"]],
          ["estimating sums/differences", ["Estimating sums and differences"]],
        ],
      },
      {
        n: 14,
        title: "Money",
        items: [
          ["conversion", ["Conversion of money (naira and kobo)"]],
          ["add/subtract", ["Adding and subtracting money"]],
          ["profit and loss", ["Profit and loss"]],
          ["multiply/divide money", ["Multiplication and division of money"]],
        ],
      },
      {
        n: 15,
        title: "Open sentences",
        items: [
          ["+ − × ÷", ["Addition and subtraction", "Multiplication", "Division"]],
        ],
      },
      {
        n: 16,
        title: "Length",
        items: [
          ["estimate", ["Estimating length"]],
          ["compare", ["Comparing measurements"]],
          ["add/subtract", ["Adding and subtracting lengths"]],
        ],
      },
      {
        n: 17,
        title: "Weight",
        items: [
          ["add/subtract", ["Adding and subtracting weights"]],
          ["× and ÷ by whole numbers", ["Multiplying weights by whole numbers", "Dividing weights by whole numbers"]],
        ],
      },
      {
        n: 18,
        title: "Squares and rectangles",
        items: [
          ["perimeter", ["Perimeter of squares and rectangles"]],
          ["area", ["Area of squares and rectangles"]],
        ],
      },
      {
        n: 19,
        title: "Time",
        items: [
          ["calendar", ["The calendar"]],
          ["dates", ["Dates and duration"]],
        ],
      },
      {
        n: 20,
        title: "Capacity",
        items: [
          ["litres: + − × ÷", ["Litres and millilitres", "Adding and subtracting in litres", "Multiplication and division in litres"]],
        ],
      },
      {
        n: 21,
        title: "Plane shapes",
        items: [
          ["symmetry", ["Symmetry of plane shapes"]],
          ["horizontal/vertical lines", ["Horizontal and vertical lines"]],
          ["cardinal points", ["Cardinal points"]],
        ],
      },
      {
        n: 22,
        title: "3D shapes",
        items: [
          ["3D shapes", ["Faces, edges and vertices of solids", "Solids in our environment"]],
        ],
      },
      {
        n: 23,
        title: "Everyday statistics",
        items: [
          ["pictogram", ["Pictograms"]],
          ["bar chart", ["Bar charts"]],
          ["mode", ["The mode"]],
          ["simple probability", ["Simple probability"]],
        ],
      },
    ],
  },
  {
    level: "p5",
    track: "core",
    source: "docs/curriculum/primary-2-6-outline.md: NERDC Primary 5 Mathematics scheme of work",
    chapters: [
      {
        n: 1,
        title: "Whole numbers",
        items: [
          ["thousands", ["Counting and writing numbers in thousands and millions"]],
          ["millions", ["Counting and writing numbers in thousands and millions"]],
          ["abacus", ["Using the abacus to read numbers"]],
          ["place value incl. decimals", ["Place value of digits in decimal numbers", "Place value of digits in whole numbers"]],
        ],
      },
      {
        n: 2,
        title: "Roman numerals",
        items: [
          ["convert", ["Changing numbers to Roman numerals and back"]],
          ["add/subtract", ["Adding and subtracting Roman numerals"]],
        ],
      },
      {
        n: 3,
        title: "Addition and subtraction",
        items: [
          ["thousands", ["Adding numbers in thousands and millions", "Subtracting numbers in thousands and millions", "Real-life problems"]],
          ["millions", ["Adding numbers in thousands and millions", "Subtracting numbers in thousands and millions"]],
        ],
      },
      {
        n: 4,
        title: "Multiplication and division",
        items: [
          ["3-digit by 3-digit", ["Multiplying 3-digit numbers by 3-digit numbers", "Dividing 3-digit numbers", "Real-life problems"]],
          ["by 0 and 1", ["Multiplying by zero and one"]],
          ["by 10s/100s/1000s", ["Dividing by 10s, 100s and 1,000s"]],
        ],
      },
      {
        n: 5,
        title: "Prime numbers",
        items: [
          ["odd/even", ["Odd and even numbers"]],
          ["primes < 200", ["Prime numbers less than 200"]],
          ["LCM", ["Lowest common multiple"]],
          ["HCF", ["Highest common factor"]],
        ],
      },
      {
        n: 6,
        title: "Fractions",
        items: [
          ["ordering", ["Ordering fractions"]],
          ["fractions↔decimals↔percentages", ["Changing fractions to decimals", "Changing decimals to fractions", "Changing fractions and decimals to percentages"]],
        ],
      },
      {
        n: 7,
        title: "Ratio",
        items: [
          ["Ratio", ["Ratio and fractions", "Real-life problems on ratio"]],
        ],
      },
      {
        n: 8,
        title: "Addition and subtraction of fractions",
        items: [
          ["mixed numbers", ["Adding fractions and mixed numbers", "Subtracting fractions and mixed numbers"]],
          ["decimals", ["Adding decimals", "Subtracting decimals"]],
        ],
      },
      {
        n: 9,
        title: "Division of fractions and decimals",
        items: [
          ["Division of fractions and decimals", ["Dividing decimals by whole numbers", "Dividing fractions", "Real-life problems on division of fractions and decimals"]],
        ],
      },
      {
        n: 10,
        title: "Squares and square roots",
        items: [
          ["to 50²", ["Squares of whole numbers up to 50", "Real-life problems on squares and square roots"]],
          ["√ up to 900", ["Square roots of whole numbers up to 900"]],
        ],
      },
      {
        n: 11,
        title: "Number line",
        items: [
          ["Number line", ["Addition and subtraction on the number line"]],
        ],
      },
      {
        n: 12,
        title: "Estimation",
        items: [
          ["rounding", ["Rounding numbers"]],
          ["estimating sums", ["Estimating sums, differences and products"]],
          ["differences", ["Estimating sums, differences and products"]],
          ["products", ["Estimating sums, differences and products"]],
        ],
      },
      {
        n: 13,
        title: "Percentages",
        items: [
          ["meaning", ["Meaning of percentage"]],
          ["convert", ["Changing percentages to fractions and decimals"]],
          ["one number as % of another", ["One number as a percentage of another"]],
        ],
      },
      {
        n: 14,
        title: "Algebraic processes",
        items: [
          ["simple equations", ["Simple equations"]],
          ["balance method", ["Solving equations by the balance method"]],
          ["word problems", ["Word problems leading to equations"]],
        ],
      },
      {
        n: 15,
        title: "Money",
        items: [
          ["currency conversion", ["Changing one currency to another"]],
          ["profit and loss", ["Profit and loss"]],
          ["simple interest", ["Simple interest"]],
          ["discount", ["Discount and commission"]],
          ["commission", ["Discount and commission"]],
        ],
      },
      {
        n: 16,
        title: "Perimeter",
        items: [
          ["regular and irregular", ["Perimeter of regular plane shapes", "Perimeter of irregular plane shapes"]],
        ],
      },
      {
        n: 17,
        title: "Area",
        items: [
          ["regular", ["Area of regular shapes"]],
          ["irregular", ["Area of irregular shapes"]],
          ["right-angled triangle", ["Area of a right-angled triangle"]],
        ],
      },
      {
        n: 18,
        title: "Volume and capacity",
        items: [
          ["unit cubes", ["Volume using unit cubes"]],
          ["formula", ["Volume of cubes and cuboids by formula"]],
          ["litres↔cm³", ["Litres and cubic centimetres"]],
        ],
      },
      {
        n: 19,
        title: "Time",
        items: [
          ["average speed", ["Average speed, distance and time"]],
          ["distance", ["Average speed, distance and time"]],
          ["duration", ["Duration"]],
        ],
      },
      {
        n: 20,
        title: "Temperature",
        items: [
          ["°C", ["Degrees Celsius and Fahrenheit"]],
          ["°C↔°F", ["Degrees Celsius and Fahrenheit"]],
        ],
      },
      {
        n: 21,
        title: "Lines and angles",
        items: [
          ["parallel", ["Parallel and perpendicular lines"]],
          ["perpendicular", ["Parallel and perpendicular lines"]],
          ["complementary", ["Complementary and supplementary angles"]],
          ["supplementary", ["Complementary and supplementary angles"]],
          ["compass directions and bearings", ["Compass directions and bearings"]],
        ],
      },
      {
        n: 22,
        title: "Plane shapes",
        items: [
          ["properties of rhombus", ["Properties of rhombus, square and rectangle"]],
          ["square", ["Properties of rhombus, square and rectangle"]],
          ["rectangle", ["Properties of rhombus, square and rectangle"]],
          ["quadrilaterals", ["Quadrilaterals"]],
          ["parts of a circle", ["Parts of a circle"]],
        ],
      },
      {
        n: 23,
        title: "Angles",
        items: [
          ["types", ["Types of angles"]],
          ["transversal", ["Transversal and measuring angles"]],
          ["measuring", ["Transversal and measuring angles"]],
          ["angles on a line and in shapes", ["Angles on a straight line and in shapes"]],
        ],
      },
      {
        n: 24,
        title: "3D shapes",
        items: [
          ["cube", ["Cube, cuboid and pyramid"]],
          ["cuboid", ["Cube, cuboid and pyramid"]],
          ["pyramid", ["Cube, cuboid and pyramid"]],
          ["prisms", ["Square-based and triangular prisms"]],
        ],
      },
      {
        n: 25,
        title: "Measurement",
        items: [
          ["height", ["Measuring height"]],
          ["distance", ["Measuring distances"]],
          ["unit conversion", ["Changing units of height and distance"]],
        ],
      },
      {
        n: 26,
        title: "Binary numbers",
        items: [
          ["base 2↔10", ["Numbers in base two", "Changing base ten to base two"]],
          ["add", ["Adding binary numbers"]],
          ["subtract", ["Subtracting binary numbers"]],
        ],
      },
      {
        n: 27,
        title: "Data presentation",
        items: [
          ["tally", ["What statistics is", "Tally and pictograms"]],
          ["pictogram", ["Tally and pictograms"]],
          ["bar graph", ["Bar graphs"]],
          ["pie chart", ["Pie charts"]],
        ],
      },
      {
        n: 28,
        title: "Measures of central tendency",
        items: [
          ["median", ["Median"]],
          ["mean", ["Mean"]],
          ["probability", ["Probability"]],
        ],
      },
    ],
  },
  {
    level: "p6",
    track: "core",
    source: "docs/curriculum/primary-2-6-outline.md: NERDC Primary 6 Mathematics scheme of work",
    chapters: [
      {
        n: 1,
        title: "Whole numbers",
        items: [
          ["to one billion", ["Counting and writing numbers up to one billion"]],
          ["place value", ["Place value of digits up to hundred millions"]],
          ["comparing and ordering", ["Comparing and ordering large numbers"]],
        ],
      },
      {
        n: 2,
        title: "Addition and subtraction",
        items: [
          ["whole numbers", ["Adding large whole numbers", "Subtracting large whole numbers", "Real-life problems"]],
          ["decimals", ["Adding and subtracting decimals"]],
        ],
      },
      {
        n: 3,
        title: "Multiplication",
        items: [
          ["whole", ["Multiplying whole numbers by 2- and 3-digit numbers", "Real-life problems"]],
          ["decimals", ["Multiplying decimals"]],
        ],
      },
      {
        n: 4,
        title: "Division",
        items: [
          ["whole", ["Dividing whole numbers by 2-digit numbers", "Real-life problems"]],
          ["decimals", ["Dividing decimals"]],
        ],
      },
      {
        n: 5,
        title: "LCM and HCF",
        items: [
          ["to 3 digits", ["Lowest common multiple of up to 3-digit numbers", "Highest common factor of up to 3-digit numbers"]],
        ],
      },
      {
        n: 6,
        title: "Fractions and decimals",
        items: [
          ["+ − × ÷", ["Adding and subtracting fractions", "Multiplying fractions", "Dividing fractions"]],
          ["converting", ["Changing between fractions, decimals and percentages"]],
        ],
      },
      {
        n: 7,
        title: "Order of operations",
        items: [
          ["Order of operations", ["Using BODMAS"]],
        ],
      },
      {
        n: 8,
        title: "Scale drawing",
        items: [
          ["objects", ["Scale drawing of objects"]],
          ["maps", ["Maps and real distances"]],
          ["distance", ["Maps and real distances"]],
        ],
      },
      {
        n: 9,
        title: "Approximation and estimation",
        items: [
          ["Approximation and estimation", ["Rounding to the nearest ten, hundred and thousand", "Decimal places and significant figures", "Estimating answers"]],
        ],
      },
      {
        n: 10,
        title: "Ratio and proportion",
        items: [
          ["direct", ["Direct proportion"]],
          ["inverse", ["Inverse proportion"]],
          ["ratio", ["Ratio"]],
        ],
      },
      {
        n: 11,
        title: "Percentages",
        items: [
          ["% of another", ["One quantity as a percentage of another", "Percentage of a quantity"]],
          ["increase/decrease", ["Percentage increase and decrease"]],
        ],
      },
      {
        n: 12,
        title: "Indices",
        items: [
          ["index form", ["Writing numbers in index form"]],
          ["rules", ["Rules of indices"]],
        ],
      },
      {
        n: 13,
        title: "Open sentences",
        items: [
          ["+ − × ÷", ["Open sentences with + − × ÷", "Word problems"]],
          ["reciprocals", ["Reciprocals"]],
        ],
      },
      {
        n: 14,
        title: "Pythagoras' rule",
        items: [
          ["Pythagoras' rule", ["Using Pythagoras' rule"]],
        ],
      },
      {
        n: 15,
        title: "Money",
        items: [
          ["profit and loss", ["Profit and loss"]],
          ["simple interest", ["Simple interest"]],
          ["discount", ["Discount and commission"]],
          ["commission", ["Discount and commission"]],
          ["rates and tax", ["Rates and taxes"]],
          ["shares and dividends", ["Shares and dividends"]],
        ],
      },
      {
        n: 16,
        title: "Perimeter and area",
        items: [
          ["regular", ["Perimeter of regular shapes", "Area of regular shapes"]],
          ["irregular", ["Perimeter of irregular shapes", "Area of irregular shapes"]],
        ],
      },
      {
        n: 17,
        title: "Weight",
        items: [
          ["conversion", ["Changing units of weight"]],
          ["+ − × ÷", ["Adding and subtracting weights", "Multiplying and dividing weights"]],
        ],
      },
      {
        n: 18,
        title: "Number bases",
        items: [
          ["binary↔denary", ["Changing base ten to base two", "Changing base two to base ten"]],
          ["operations", ["Adding and subtracting in base two", "Multiplying in base two"]],
        ],
      },
      {
        n: 19,
        title: "Angles, lines and bearings",
        items: [
          ["Angles, lines and bearings", ["Types of angles", "Angles on a line, at a point and in shapes", "Compass directions and bearings"]],
        ],
      },
      {
        n: 20,
        title: "Polygons",
        items: [
          ["to octagon", ["Polygons up to the octagon"]],
          ["symmetry", ["Lines of symmetry"]],
        ],
      },
      {
        n: 21,
        title: "Time, distance and average speed",
        items: [
          ["Time, distance and average speed", ["Time and duration", "Speed, distance and time", "Average speed"]],
        ],
      },
      {
        n: 22,
        title: "Volume and capacity",
        items: [
          ["cube", ["Volume of cubes and cuboids"]],
          ["cuboid", ["Volume of cubes and cuboids"]],
          ["cylinder", ["Volume of cylinders and cones"]],
          ["cone", ["Volume of cylinders and cones"]],
          ["prism", ["Volume of prisms"]],
          ["litres", ["Litres and centilitres"]],
          ["cl", ["Litres and centilitres"]],
        ],
      },
      {
        n: 23,
        title: "Statistics and probability",
        items: [
          ["pictogram", ["Pictograms and bar charts"]],
          ["bar chart", ["Pictograms and bar charts"]],
          ["pie chart", ["Pie charts"]],
          ["mode", ["Mode, median, mean and range"]],
          ["median", ["Mode, median, mean and range"]],
          ["mean", ["Mode, median, mean and range"]],
          ["range", ["Mode, median, mean and range"]],
          ["probability", ["Probability"]],
        ],
      },
    ],
  },
  {
    level: "jss1",
    track: "core",
    source: "docs/curriculum/jss-outline.md: New Concept Mathematics JSS 1 (Learn Africa teacher's guide)",
    chapters: [
      {
        n: 1,
        title: "Development of numbers and numerals",
        items: [
          ["early number systems (Egyptian, Roman, Hindu-Arabic)", ["Early number systems: Egyptian and Roman numerals"]],
          ["counting boards", ["Counting boards (the abacus) and Hindu-Arabic numerals"]],
          ["number names in Nigeria", ["Number names in Nigerian languages"]],
          ["place value", ["Place value of digits"]],
          ["counting/reading/writing to trillions", ["Counting, reading and writing large numbers (up to trillions)"]],
          ["applications", ["Applications of large numbers"]],
        ],
      },
      {
        n: 2,
        title: "Factors and multiples",
        items: [
          ["factors", ["Factors"]],
          ["primes and prime factors", ["Prime numbers and prime factors"]],
          ["HCF", ["Highest common factor (HCF)"]],
          ["LCM", ["Lowest common multiple (LCM)"]],
          ["LCM vs HCF", ["Difference between LCM and HCF; word problems"]],
        ],
      },
      {
        n: 3,
        title: "Number base system",
        items: [
          ["counting in twos", ["Introduction to number bases: counting in groups"]],
          ["base 10 → base 2", ["Conversion of base 10 numbers to base 2"]],
          ["binary → base 10", ["Conversion of binary numbers to base 10"]],
          ["other bases → base 2", ["Conversion between other bases and base 2"]],
          ["base to base", ["Conversion between other bases and base 2"]],
        ],
      },
      {
        n: 4,
        title: "Fractions (1)",
        items: [
          ["meaning", ["Meaning of a fraction"]],
          ["equivalent fractions", ["Equivalent fractions"]],
          ["improper/mixed", ["Improper fractions and mixed numbers"]],
          ["lowest terms", ["Fractions in lowest terms"]],
          ["ordering", ["Ordering fractions"]],
          ["sharing", ["Sharing using fractions"]],
        ],
      },
      {
        n: 5,
        title: "Decimals, fractions and percentages",
        items: [
          ["place value of decimals", ["Place value of decimal fractions"]],
          ["fraction ↔ decimal", ["Converting between fractions and decimals"]],
          ["percentages and conversions", ["Converting between fractions, decimals and percentages"]],
          ["problems", ["Problems involving percentages"]],
        ],
      },
      {
        n: 6,
        title: "Basic operations on whole numbers and decimals",
        items: [
          ["+/−", ["Addition and subtraction of whole numbers"]],
          ["×/÷", ["Multiplication and division of whole numbers"]],
          ["decimals", ["Addition, subtraction, multiplication and division of decimals"]],
          ["powers of 10", ["Multiplication and division by powers of 10"]],
          ["BODMAS", ["The rule of BODMAS"]],
        ],
      },
      {
        n: 7,
        title: "Integers",
        items: [
          ["meaning", ["Meaning of integers and the number line"]],
          ["number line", ["Meaning of integers and the number line"]],
          ["everyday use", ["Everyday application of integers"]],
          ["adding/subtracting positive and negative integers", ["Addition and subtraction of integers"]],
        ],
      },
      {
        n: 8,
        title: "Fractions (2)",
        items: [
          ["add/subtract same and different denominators", ["Addition and subtraction of fractions"]],
          ["multiply", ["Multiplication of fractions"]],
          ["divide", ["Division of fractions"]],
          ["BODMAS", ["BODMAS and word problems with fractions"]],
          ["word problems", ["BODMAS and word problems with fractions"]],
        ],
      },
      {
        n: 9,
        title: "Estimation and approximation",
        items: [
          ["estimating length/area/mass/capacity/cost", ["Estimation of length, mass, capacity and cost"]],
          ["rounding", ["Rounding off numbers"]],
          ["approximation in operations", ["Approximation in addition, subtraction, multiplication and division"]],
          ["everyday", ["Estimation of length, mass, capacity and cost"]],
        ],
      },
      {
        n: 10,
        title: "Basic operations in binary",
        items: [
          ["add", ["Addition of binary numbers"]],
          ["subtract", ["Subtraction of binary numbers"]],
          ["multiply", ["Multiplication of binary numbers"]],
          ["divide", ["Division of binary numbers"]],
        ],
      },
      {
        n: 11,
        title: "Use of symbols",
        items: [
          ["open/closed sentences", ["Open and closed sentences"]],
          ["letters for numbers", ["Use of letters to represent numbers"]],
          ["word problems", ["Word problems involving symbols"]],
        ],
      },
      {
        n: 12,
        title: "Simplification of algebraic expressions",
        items: [
          ["coefficients", ["Like terms and coefficients"]],
          ["like terms", ["Like terms and coefficients"]],
          ["×/÷", ["Multiplication and division of algebraic terms"]],
          ["brackets", ["Simplifying expressions with brackets"]],
          ["word problems", ["Word problems on simplification"]],
        ],
      },
      {
        n: 13,
        title: "Simple equations",
        items: [
          ["meaning", ["Meaning of an equation"]],
          ["translating words ↔ symbols", ["Translating word problems into equations"]],
          ["balancing", ["Solving simple equations by balancing"]],
          ["collecting terms", ["Solving equations by collecting like terms"]],
          ["word problems", ["Word problems involving simple equations"]],
        ],
      },
      {
        n: 14,
        title: "Plane shapes",
        items: [
          ["lines and angles", ["Lines and angles: parallel and perpendicular lines"]],
          ["parallel/perpendicular", ["Lines and angles: parallel and perpendicular lines"]],
          ["identifying shapes", ["Identifying plane shapes"]],
          ["properties (rectangle, square, isosceles, equilateral, parallelogram, trapezium, circle)", ["Properties of the rectangle, square, triangles, parallelogram, trapezium and circle"]],
          ["polygons", ["Polygons: regular and irregular"]],
        ],
      },
      {
        n: 15,
        title: "Perimeters",
        items: [
          ["units of length", ["Units of length"]],
          ["regular shapes", ["Perimeters of regular and irregular shapes"]],
          ["circumference", ["Circumference of a circle"]],
          ["irregular shapes", ["Perimeters of regular and irregular shapes"]],
          ["word problems", ["Word problems involving perimeters"]],
        ],
      },
      {
        n: 16,
        title: "Areas",
        items: [
          ["rectangle/square, parallelogram, triangle, trapezium, circle, composite", ["Areas of rectangles, squares, parallelograms, triangles and trapeziums", "Area of a circle", "Areas of composite shapes and real-life problems"]],
          ["real life", ["Areas of composite shapes and real-life problems"]],
        ],
      },
      {
        n: 17,
        title: "3-D shapes",
        items: [
          ["cube/cuboid, cylinder, prism, cone, pyramid, frustum, tetrahedron, sphere (faces/edges/vertices)", ["Properties of solids: faces, edges and vertices"]],
          ["nets", ["Nets of solids"]],
        ],
      },
      {
        n: 18,
        title: "Volume",
        items: [
          ["units", ["Units of volume"]],
          ["cube/cuboid", ["Volume of cubes and cuboids"]],
          ["capacity", ["Capacity"]],
          ["triangular prism", ["Volume of a right-angled triangular prism"]],
        ],
      },
      {
        n: 19,
        title: "Construction",
        items: [
          ["instruments", ["Mathematical instruments"]],
          ["parallel and perpendicular lines", ["Construction of parallel and perpendicular lines"]],
          ["bisecting a line", ["Bisecting a line segment"]],
          ["perpendicular from a point", ["Perpendicular from a point to a line"]],
          ["90° and 60°", ["Construction of angles 90° and 60°"]],
        ],
      },
      {
        n: 20,
        title: "Angles",
        items: [
          ["meaning", ["Meaning of an angle"]],
          ["units and clock face", ["Units of angle and measuring with a protractor", "Angles on a clock face"]],
          ["classification", ["Classification of angles"]],
          ["measuring", ["Units of angle and measuring with a protractor"]],
          ["intersecting lines, parallel lines, triangles", ["Angles at intersecting lines", "Angles and parallel lines", "Angles in a triangle"]],
        ],
      },
      {
        n: 21,
        title: "Need for statistics",
        items: [
          ["meaning and purpose", ["Meaning and purpose of statistics; reasons for collecting data"]],
          ["reasons for collecting data (planning, decisions, prediction)", ["Meaning and purpose of statistics; reasons for collecting data"]],
        ],
      },
      {
        n: 22,
        title: "Data collection and presentation",
        items: [
          ["rank order list", ["Rank order list"]],
          ["frequency table", ["Frequency distribution table"]],
          ["pictograph", ["Pictographs"]],
          ["bar chart", ["Bar charts and line graphs"]],
          ["line graph", ["Bar charts and line graphs"]],
        ],
      },
      {
        n: 23,
        title: "Averages",
        items: [
          ["mean", ["Arithmetic mean"]],
          ["median", ["Median and mode"]],
          ["mode", ["Median and mode"]],
        ],
      },
    ],
  },
  {
    level: "jss2",
    track: "core",
    source: "docs/curriculum/jss-outline.md: New Concept Mathematics JSS 2 (Learn Africa teacher's guide)",
    chapters: [
      {
        n: 1,
        title: "Standard form and indices",
        items: [
          ["powers of ten", ["Powers of ten"]],
          ["standard form", ["Standard form of large and small numbers"]],
          ["operations", ["Operations in standard form"]],
          ["indices", ["Indices and the laws of indices"]],
          ["laws", ["Indices and the laws of indices"]],
        ],
      },
      {
        n: 2,
        title: "Whole numbers I",
        items: [
          ["factors/prime factors", ["Factors, multiples and prime factors"]],
          ["HCF", ["Highest common factor (HCF)"]],
          ["LCM", ["Lowest common multiple (LCM)"]],
          ["divisibility rules", ["Tests of divisibility"]],
        ],
      },
      {
        n: 3,
        title: "Whole numbers II",
        items: [
          ["squares", ["Squares of numbers"]],
          ["square roots of perfect squares", ["Square roots of perfect squares by factors"]],
          ["squares and roots from tables", ["Square roots from tables and estimation"]],
        ],
      },
      {
        n: 4,
        title: "Percentages, ratio, proportion and rate",
        items: [
          ["% of quantities", ["Percentage of a quantity"]],
          ["one quantity as % of another", ["One quantity as a percentage of another"]],
          ["% increase/decrease", ["Percentage increase and decrease"]],
          ["ratio", ["Ratio"]],
          ["sharing", ["Sharing in a given ratio"]],
          ["ratio ↔ %", ["Ratio and percentage; proportion and rate"]],
        ],
      },
      {
        n: 5,
        title: "Household arithmetic",
        items: [
          ["budgeting", ["Budgeting"]],
          ["savings", ["Savings"]],
          ["rent", ["Rent and rates"]],
          ["bills (electricity, telephone, water)", ["Bills: electricity, telephone and water"]],
          ["taxes (PAYE, property)", ["Taxes: income tax (PAYE) and property tax"]],
        ],
      },
      {
        n: 6,
        title: "Commercial arithmetic",
        items: [
          ["profit and loss %", ["Profit and loss per cent"]],
          ["interest", ["Simple interest"]],
          ["discount", ["Discount"]],
          ["instalmental buying", ["Hire purchase (instalmental buying)"]],
          ["commission", ["Commission"]],
        ],
      },
      {
        n: 7,
        title: "Approximation and estimation",
        items: [
          ["rounding", ["Rounding off whole numbers"]],
          ["decimal places", ["Decimal places"]],
          ["significant figures", ["Significant figures"]],
          ["estimation in calculations", ["Estimation in calculations and everyday life"]],
        ],
      },
      {
        n: 8,
        title: "Directed numbers",
        items: [
          ["+/−", ["Addition and subtraction of directed numbers"]],
          ["×", ["Multiplication of directed numbers"]],
          ["÷", ["Division of directed numbers"]],
          ["inverse and identity", ["Additive and multiplicative inverses; identity"]],
        ],
      },
      {
        n: 9,
        title: "Tables and charts",
        items: [
          ["timetables", ["Timetables and flight schedules"]],
          ["flight schedules", ["Timetables and flight schedules"]],
          ["road distance tables", ["Road distance tables"]],
          ["conversion graphs", ["Conversion graphs and ready reckoners"]],
        ],
      },
      {
        n: 10,
        title: "Expansion and factorisation",
        items: [
          ["algebraic terms", ["Algebraic terms and substitution"]],
          ["substitution", ["Algebraic terms and substitution"]],
          ["a(b + c)", ["Expanding a(b + c)"]],
          ["(a + b)(c + d)", ["Expanding (a + b)(c + d)"]],
          ["factors of terms", ["Factors of algebraic terms; factorising by a common factor"]],
          ["binomial factorisation", ["Factors of algebraic terms; factorising by a common factor"]],
          ["algebraic fractions", ["Simplifying algebraic fractions"]],
        ],
      },
      {
        n: 11,
        title: "Simple equations",
        items: [
          ["balance", ["Solving equations by the balance method"]],
          ["collecting terms", ["Solving equations by the balance method"]],
          ["brackets", ["Equations with brackets"]],
          ["fractions", ["Equations with fractions"]],
          ["word problems", ["Word problems leading to simple equations"]],
        ],
      },
      {
        n: 12,
        title: "Linear inequalities in one variable",
        items: [
          ["symbols", ["Inequality symbols"]],
          ["number-line graphs", ["Graphs of inequalities on the number line"]],
          ["multiplying/dividing by negatives", ["Multiplying or dividing an inequality by a negative number"]],
          ["solving", ["Solving linear inequalities"]],
          ["word problems", ["Word problems on inequalities"]],
        ],
      },
      {
        n: 13,
        title: "Graphs",
        items: [
          ["coordinates", ["Cartesian plane and coordinates"]],
          ["linear graphs", ["Tables of values and linear graphs"]],
          ["distance-time graphs", ["Distance-time graphs"]],
          ["conversion graphs", ["Conversion graphs"]],
          ["tables of values", ["Tables of values and linear graphs"]],
        ],
      },
      {
        n: 14,
        title: "Plane shapes",
        items: [
          ["triangles", ["Triangles: types and properties"]],
          ["quadrilaterals", ["Quadrilaterals: properties"]],
          ["similarities/differences/connections", ["Similarities, differences and connections between shapes"]],
          ["patterns", ["Patterns with plane shapes"]],
        ],
      },
      {
        n: 15,
        title: "Scale drawing",
        items: [
          ["scale", ["Scales and scale factors"]],
          ["scale drawing", ["Making and reading scale drawings"]],
          ["applications", ["Maps and real-life applications"]],
          ["maps", ["Maps and real-life applications"]],
        ],
      },
      {
        n: 16,
        title: "Angles in a polygon",
        items: [
          ["angle properties", ["Angles on a line, at a point and vertically opposite"]],
          ["triangle", ["Angle sum of a triangle"]],
          ["quadrilateral", ["Angle sum of a quadrilateral"]],
          ["polygons", ["Interior and exterior angles of polygons"]],
          ["interior angle sum", ["Interior and exterior angles of polygons"]],
        ],
      },
      {
        n: 17,
        title: "Angles of elevation and depression",
        items: [
          ["planes", ["Horizontal and vertical planes"]],
          ["elevation", ["Angles of elevation and depression"]],
          ["depression", ["Angles of elevation and depression"]],
          ["relationship", ["Relationship between elevation and depression"]],
          ["heights and distances by scale drawing", ["Heights and distances by scale drawing"]],
        ],
      },
      {
        n: 18,
        title: "Bearings and distances",
        items: [
          ["cardinal points", ["Cardinal points"]],
          ["bearings", ["Bearings (three-figure bearings)"]],
          ["scale drawing", ["Bearings and distances by scale drawing"]],
          ["surveying", ["Surveying"]],
        ],
      },
      {
        n: 19,
        title: "Pythagoras' rule",
        items: [
          ["right-angled triangle", ["The right-angled triangle: hypotenuse and other sides"]],
          ["rule", ["The Pythagoras' rule"]],
          ["triples", ["Pythagorean triples"]],
          ["real life", ["Pythagoras' rule in real life"]],
        ],
      },
      {
        n: 20,
        title: "Geometrical constructions",
        items: [
          ["bisect angle", ["Bisecting and copying angles"]],
          ["copy angle", ["Bisecting and copying angles"]],
          ["triangles (SSS, ASA, SAS)", ["Constructing triangles (SSS, SAS, ASA)"]],
          ["common triangles", ["Constructing common triangles"]],
        ],
      },
      {
        n: 21,
        title: "Data presentation",
        items: [
          ["frequency table", ["Frequency tables"]],
          ["pictogram", ["Pictograms"]],
          ["bar chart", ["Bar charts and line graphs"]],
          ["pie chart", ["Pie charts"]],
        ],
      },
      {
        n: 22,
        title: "Probability",
        items: [
          ["chance", ["Chance: likely, unlikely, certain and impossible"]],
          ["basic concepts", ["Chance: likely, unlikely, certain and impossible", "Outcomes and sample space"]],
          ["sample space", ["Outcomes and sample space"]],
          ["event", ["Probability of an event"]],
          ["meaning of probability", ["Experimental probability", "Probability of an event"]],
        ],
      },
    ],
  },
  {
    level: "jss3",
    track: "core",
    source: "docs/curriculum/jss-outline.md: New Concept Mathematics JSS 3 (Learn Africa teacher's guide)",
    chapters: [
      {
        n: 1,
        title: "Binary number system",
        items: [
          ["binary → base 10", ["Conversion of binary numbers to base 10"]],
          ["base 10 and other bases → binary", ["Conversion of base 10 and other bases to binary"]],
          ["computers", ["Binary numbers and computers"]],
        ],
      },
      {
        n: 2,
        title: "Word problems",
        items: [
          ["sum and difference", ["Sum and difference of numbers"]],
          ["product", ["Product of numbers"]],
          ["combined", ["Combined operations"]],
          ["fractions", ["Word problems involving fractions"]],
          ["numbers into words", ["Numbers in words and figures"]],
          ["equations", ["Word problems leading to equations"]],
        ],
      },
      {
        n: 3,
        title: "Proportion",
        items: [
          ["direct", ["Direct proportion"]],
          ["inverse", ["Inverse proportion"]],
          ["reciprocals", ["Reciprocals"]],
        ],
      },
      {
        n: 4,
        title: "Compound interest",
        items: [
          ["simple interest", ["Simple interest (revision)"]],
          ["compound interest", ["Compound interest"]],
          ["instalmental repayment", ["Instalmental repayment of loans"]],
        ],
      },
      {
        n: 5,
        title: "Rational and non-rational numbers",
        items: [
          ["rational", ["Rational numbers"]],
          ["non-rational", ["Non-rational (irrational) numbers"]],
          ["square roots", ["Square roots of numbers"]],
        ],
      },
      {
        n: 6,
        title: "Basic operations in binary",
        items: [
          ["+/−", ["Addition and subtraction of binary numbers"]],
          ["×/÷", ["Multiplication and division of binary numbers"]],
        ],
      },
      {
        n: 7,
        title: "Factorisation of simple algebraic expressions",
        items: [
          ["expansion", ["Expansion of algebraic expressions"]],
          ["HCF of expressions", ["HCF of algebraic terms and common factors"]],
          ["common factors", ["HCF of algebraic terms and common factors"]],
          ["simplifying calculations", ["Using factors to simplify calculations"]],
          ["grouping", ["Factorisation by grouping"]],
        ],
      },
      {
        n: 8,
        title: "Factorisation of quadratic expressions",
        items: [
          ["expansion", ["Expansion of binomial products"]],
          ["coefficients", ["Coefficients in quadratic expressions"]],
          ["factorising", ["Factorising quadratic expressions"]],
          ["perfect squares", ["Perfect squares"]],
          ["difference of two squares", ["Difference of two squares"]],
        ],
      },
      {
        n: 9,
        title: "Equations involving fractions",
        items: [
          ["monomial denominators", ["Fractions with monomial denominators"]],
          ["binomial denominators", ["Fractions with binomial denominators"]],
          ["word problems", ["Word problems involving fractions"]],
        ],
      },
      {
        n: 10,
        title: "Simultaneous linear equations",
        items: [
          ["graphical", ["Graphical method"]],
          ["substitution", ["Substitution method"]],
          ["elimination", ["Elimination method"]],
          ["word problems", ["Word problems on simultaneous equations"]],
        ],
      },
      {
        n: 11,
        title: "Substitution and change of subject",
        items: [
          ["formulae and substitution", ["Formulae and substitution"]],
          ["change of subject", ["Change of subject of formulae"]],
        ],
      },
      {
        n: 12,
        title: "Similar figures",
        items: [
          ["similar figures", ["Similar figures"]],
          ["similar triangles", ["Similar triangles"]],
          ["enlargement and scale factors", ["Enlargement and scale factors"]],
        ],
      },
      {
        n: 13,
        title: "Areas and volumes of similar shapes",
        items: [
          ["area ratio k²", ["Areas of similar shapes"]],
          ["volume ratio k³", ["Volumes of similar solids"]],
        ],
      },
      {
        n: 14,
        title: "Tangent of an acute angle",
        items: [
          ["finding tan", ["Finding the tangent of an angle"]],
          ["by measurement", ["Tangent by measurement and from tables"]],
          ["use of tan", ["Using tangent to find sides"]],
          ["tables", ["Tangent by measurement and from tables"]],
          ["practical problems", ["Practical problems: heights and distances"]],
        ],
      },
      {
        n: 15,
        title: "Sine and cosine of an acute angle",
        items: [
          ["sin/cos", ["Sine and cosine of an angle"]],
          ["tables", ["Sine and cosine tables"]],
          ["solving right triangles", ["Solving right-angled triangles"]],
          ["word problems", ["Word problems on sine and cosine"]],
        ],
      },
      {
        n: 16,
        title: "Areas of plane shapes",
        items: [
          ["areas", ["Areas of plane shapes (revision)"]],
          ["using trig (½ab sin C)", ["Area of a triangle using ½ab sin C"]],
          ["concentric circles and sectors", ["Concentric circles (rings) and sectors"]],
          ["real life", ["Areas in real life"]],
        ],
      },
      {
        n: 17,
        title: "Geometrical constructions",
        items: [
          ["constructions of plane shapes", ["Construction of quadrilaterals", "Construction of lines and angles (revision)", "Construction of polygons"]],
        ],
      },
      {
        n: 18,
        title: "Measures of central tendency",
        items: [
          ["mean (incl. frequency table)", ["Mean", "Mean from a frequency table"]],
          ["median", ["Median"]],
          ["mode", ["Mode"]],
          ["range", ["Range"]],
        ],
      },
      {
        n: 19,
        title: "Data presentation",
        items: [
          ["bar charts", ["Bar charts and line graphs"]],
          ["pie charts", ["Pie charts"]],
        ],
      },
    ],
  },
  {
    level: "ss1",
    track: "core",
    source: "docs/curriculum/ss1-ss2-outline.md: New Concept Mathematics SS 1 (Learn Africa teacher's guide)",
    chapters: [
      {
        n: 1,
        title: "Number base system",
        items: [
          ["number bases", ["Number bases"]],
          ["other bases → base 10", ["Conversion of numbers in other bases to base 10"]],
          ["bicimals → base 10", ["Conversion of numbers involving fractions (bicimals) to base 10"]],
          ["base to base (not base 10)", ["Conversion from one base to another"]],
          ["operations in number bases", ["Basic operations in number bases"]],
          ["equations in number bases", ["Equations involving number bases"]],
          ["application to computers", ["Application of number bases to computers"]],
        ],
      },
      {
        n: 2,
        title: "Modular arithmetic",
        items: [
          ["operations on integers", ["Operations on integers"]],
          ["circular variables and modular arithmetic", ["Circular variables and modular arithmetic"]],
          ["algebraic processes", ["Algebraic processes in modular arithmetic"]],
          ["simple modular equations", ["Simple equations in modular arithmetic"]],
          ["real-life applications", ["Application of modular arithmetic to real-life situations"]],
        ],
      },
      {
        n: 3,
        title: "Indices",
        items: [
          ["standard form", ["Standard form"]],
          ["laws of indices", ["Laws of indices"]],
          ["zero and negative indices", ["Zero and negative indices"]],
          ["fractional indices", ["Fractional indices"]],
          ["indicial equations", ["Problems involving indicial equations"]],
        ],
      },
      {
        n: 4,
        title: "Logarithms",
        items: [
          ["logs from indices and standard form", ["Deducing logarithms from indices and standard form"]],
          ["meaning of logarithm", ["Meaning of logarithm"]],
          ["base 10 and graph of y = 10^x", ["Logarithms to base 10 and the graph of y = 10ˣ"]],
          ["log tables (characteristic, mantissa)", ["Use of logarithm tables: characteristic and mantissa"]],
          ["antilog tables", ["Antilogarithm tables"]],
          ["multiplication and division", ["Multiplication and division using logarithms"]],
          ["powers and roots (combined operations)", ["Powers and roots using logarithms"]],
          ["capital market", ["Application of logarithms to the capital market"]],
        ],
      },
      {
        n: 5,
        title: "Sets (1)",
        items: [
          ["definition, elements, notation, cardinality", ["Definition, elements, notation and cardinality of a set"]],
          ["representation of sets (statement, roster, set builder, Venn diagram)", ["Description of sets"]],
          ["classification (subsets, universal set, power set, finite, empty, equal sets)", ["Classification of sets: subsets, power set, finite, empty and equal sets"]],
        ],
      },
      {
        n: 6,
        title: "Sets (2)",
        items: [
          ["complement", ["Complement of a set"]],
          ["union, intersection, disjoint sets", ["Union, intersection and disjoint sets"]],
          ["Venn diagrams", ["Application of Venn diagrams to set problems"]],
          ["three-set problems", ["Solving problems involving three sets"]],
        ],
      },
      {
        n: 7,
        title: "Change of subject and variation",
        items: [
          ["change of subject", ["Change of subject of formulae"]],
          ["word problems on change of subject", ["Word problems on change of subject"]],
          ["direct", ["Direct variation"]],
          ["inverse", ["Inverse variation"]],
          ["joint", ["Joint variation"]],
          ["partial variation", ["Partial variation"]],
        ],
      },
      {
        n: 8,
        title: "Quadratic equations",
        items: [
          ["linear and quadratic expressions", ["Linear and quadratic expressions"]],
          ["factorising quadratic expressions", ["Factorisation of quadratic expressions"]],
          ["factorising ax² + bx + c", ["Factorisation of ax² + bx + c"]],
          ["difference of two squares", ["Difference of two squares"]],
          ["solving quadratic equations", ["Solutions of quadratic equations"]],
          ["forming equations from given roots", ["Formation of quadratic equations with given roots"]],
          ["graphs of quadratic equations", ["Graphs of quadratic equations"]],
          ["word problems", ["Word problems leading to quadratic equations"]],
        ],
      },
      {
        n: 9,
        title: "Logical reasoning (1)",
        items: [
          ["logic and conclusions", ["Meaning of logic and logical conclusions"]],
          ["simple statements", ["Simple statements"]],
          ["true and false statements", ["True and false statements (truth values)"]],
          ["negation", ["Negation of statements"]],
          ["truth tables", ["Truth tables"]],
          ["real-life applications", ["Logical reasoning in real-life situations"]],
        ],
      },
      {
        n: 10,
        title: "Logical reasoning (2)",
        items: [
          ["compound statements and connectives", ["Compound statements and logical connectives"]],
          ["conjunction and disjunction", ["Conjunction and disjunction"]],
          ["implication and bi-implication", ["Implication and bi-implication"]],
          ["tautology and contradiction", ["Tautology and contradiction"]],
        ],
      },
      {
        n: 11,
        title: "Basic geometrical constructions",
        items: [
          ["revision of instruments", ["Revision: construction instruments"]],
          ["parallel lines", ["Construction of parallel lines"]],
          ["perpendicular lines", ["Construction of perpendicular lines"]],
          ["perpendicular bisector", ["Bisecting a line segment (the perpendicular bisector)"]],
          ["bisecting and constructing angles", ["Bisecting and constructing angles"]],
          ["constructing triangles", ["Construction of triangles"]],
        ],
      },
      {
        n: 12,
        title: "Constructions – quadrilaterals and loci",
        items: [
          ["properties of quadrilaterals", ["Properties of quadrilaterals"]],
          ["construction of quadrilaterals", ["Construction of quadrilaterals"]],
          ["locus of a point and types of loci", ["Loci: meaning and types of locus"]],
          ["intersection of loci", ["Intersection of loci"]],
        ],
      },
      {
        n: 13,
        title: "Basic geometrical theorems (1) – triangles and polygons",
        items: [
          ["angles and elementary theorems", ["Angles on a straight line, at a point and vertically opposite angles"]],
          ["triangle theorems (angle sum, exterior angle)", ["Angle sum of a triangle and the exterior angle theorem"]],
          ["Pythagoras' theorem", ["Pythagoras' theorem"]],
          ["classification of triangles (isosceles, equilateral)", ["Isosceles and equilateral triangles"]],
          ["polygons and polygon theorems", ["Interior and exterior angles of polygons"]],
          ["congruent triangles", ["Congruent triangles"]],
        ],
      },
      {
        n: 14,
        title: "Basic geometrical theorems (2) – parallelograms and equal intercepts",
        items: [
          ["quadrilaterals and parallelograms", ["Properties of a parallelogram"]],
          ["elementary theorems (opposite sides and angles)", ["Opposite sides and angles of a parallelogram"]],
          ["mid-point theorem", ["The mid-point theorem"]],
          ["equal intercept theorem", ["The equal intercept theorem"]],
        ],
      },
      {
        n: 15,
        title: "Trigonometrical ratios",
        items: [
          ["sine, cosine, tangent", ["Sine, cosine and tangent of an acute angle"]],
          ["finding sides", ["Finding sides using trigonometrical ratios"]],
          ["finding angles", ["Finding angles using trigonometrical ratios"]],
          ["complementary angles", ["Trigonometrical ratios of complementary angles"]],
          ["special angles (30°, 45°, 60°)", ["Trigonometrical ratios of special angles (30°, 45°, 60°)"]],
          ["one ratio from another", ["Finding other ratios from one given ratio"]],
          ["elevation and depression", ["Angles of elevation and depression"]],
        ],
      },
      {
        n: 16,
        title: "General angles and graphs",
        items: [
          ["angles 0°–360° (quadrants)", ["Angles between 0° and 360°: the four quadrants"]],
          ["ratios of obtuse and reflex angles", ["Trigonometrical ratios of obtuse and reflex angles"]],
          ["angles for a given ratio", ["Finding angles from 0° to 360° for a given ratio"]],
          ["graphs of sine and cosine", ["Graphs of sine and cosine"]],
          ["tables of values and reading graphs", ["Tables of values and reading the graphs"]],
        ],
      },
      {
        n: 17,
        title: "Plane shapes – mensuration",
        items: [
          ["areas and perimeters of plane shapes", ["Perimeter and area of plane shapes"]],
          ["theorems on areas", ["Theorems on areas"]],
          ["length of an arc", ["Length of an arc"]],
          ["perimeters of sectors and segments", ["Perimeter of sectors and segments"]],
          ["area of a sector", ["Area of a sector"]],
          ["area of a segment", ["Area of a segment"]],
          ["cone from a sector", ["Forming a cone from a sector"]],
        ],
      },
      {
        n: 18,
        title: "Surface area and volume of solids",
        items: [
          ["surface areas of prisms, cylinders and cones", ["Surface area of cubes, cuboids and prisms", "Surface area of cylinders and cones"]],
          ["volumes of solids (prisms, cylinders, pyramids, cones, spheres)", ["Volume of prisms and cylinders", "Volume of pyramids and cones", "Spheres and hemispheres"]],
          ["frustum", ["Frustum of a cone and of a pyramid"]],
          ["composite shapes", ["Composite solids"]],
        ],
      },
      {
        n: 19,
        title: "Statistics (1)",
        items: [
          ["data and statistics", ["Data: types and collection"]],
          ["frequency tables", ["Frequency distribution tables"]],
          ["line graphs and bar charts", ["Line graphs and bar charts"]],
          ["histograms", ["Grouped data and histograms"]],
        ],
      },
      {
        n: 20,
        title: "Statistics (2)",
        items: [
          ["pie charts", ["Pie charts: finding the angles", "Pie charts: reading and interpreting"]],
          ["frequency polygons", ["Frequency polygon"]],
        ],
      },
    ],
  },
  {
    level: "ss2",
    track: "core",
    source: "docs/curriculum/ss1-ss2-outline.md: New Concept Mathematics SS 2 (Learn Africa teacher's guide)",
    chapters: [
      {
        n: 1,
        title: "Logarithms of numbers less than one",
        items: [
          ["logs of numbers greater than 1", ["Logarithms of numbers greater than 1"]],
          ["numbers less than 1 in standard form", ["Expressing numbers less than 1 in standard form"]],
          ["logs of numbers less than 1", ["Logarithms of numbers less than 1"]],
          ["antilogarithms", ["Antilogarithms"]],
          ["multiplication and division", ["Multiplication and division of numbers less than 1"]],
          ["powers and roots", ["Powers and roots of numbers less than 1"]],
          ["simple logarithmic equations", ["Solving simple logarithmic equations"]],
        ],
      },
      {
        n: 2,
        title: "Approximation",
        items: [
          ["rounding off", ["Rounding off"]],
          ["decimal places", ["Rounding to decimal places"]],
          ["significant figures", ["Significant figures"]],
          ["approximation and estimation", ["Approximation and estimation"]],
          ["percentage and relative error", ["Percentage and relative error"]],
          ["degree of accuracy", ["Degree of accuracy"]],
          ["real-life applications", ["Application of approximation to real-life situations"]],
        ],
      },
      {
        n: 3,
        title: "Sequences and series",
        items: [
          ["sequences", ["Sequences"]],
          ["series", ["Series"]],
          ["AP", ["Arithmetic progression (AP)"]],
          ["nth term of an AP", ["The nth term of an arithmetic progression"]],
          ["sum of an AP", ["Sum of terms of an AP"]],
          ["GP", ["Geometric progression (GP)"]],
          ["nth term of a GP", ["The nth term of a GP"]],
          ["sum of a finite GP", ["Sum of a GP"]],
          ["sum to infinity", ["The sum of a GP to infinity"]],
        ],
      },
      {
        n: 4,
        title: "Quadratic equations",
        items: [
          ["perfect squares", ["Factorisation of perfect squares"]],
          ["making perfect squares", ["Making quadratic expressions into perfect squares"]],
          ["completing the square", ["Solving quadratic equations by completing the square"]],
          ["irrational roots", ["Quadratic equations with irrational roots"]],
          ["the quadratic formula", ["The quadratic formula"]],
          ["equations from sum and product of roots", ["Deriving quadratic equations from the sum and product of roots"]],
          ["word problems", ["Word problems leading to quadratic equations"]],
        ],
      },
      {
        n: 5,
        title: "Simultaneous linear and quadratic equations",
        items: [
          ["simultaneous linear equations", ["Simultaneous linear equations"]],
          ["linear and quadratic (analytical)", ["Simultaneous linear and quadratic equations"]],
          ["graphical solution", ["Graphical solution of simultaneous linear and quadratic equations"]],
          ["related graphical problems", ["Graphical solution of simultaneous linear and quadratic equations"]],
          ["word problems", ["Word problems involving simultaneous linear and quadratic equations"]],
        ],
      },
      {
        n: 6,
        title: "Gradient of a curve",
        items: [
          ["straight-line graphs", ["Straight line graph"]],
          ["gradient of a straight line", ["Gradient of a straight line"]],
          ["equation of a straight line", ["Equation of a straight line"]],
          ["gradient of a curve at a point", ["Gradient of a curve at a given point"]],
        ],
      },
      {
        n: 7,
        title: "Logical reasoning",
        items: [
          ["statements and propositions", ["Statements and propositions"]],
          ["conjunction, disjunction, negation, bi-implication (truth tables)", ["Truth tables: conjunction, disjunction, negation and bi-implication"]],
          ["conditional statements (converse, inverse, contrapositive)", ["Conditional statements: converse, inverse and contrapositive"]],
          ["tautology and contradiction", ["Tautology and contradiction"]],
          ["laws of algebra of logical statements", ["Laws of the algebra of logical statements"]],
        ],
      },
      {
        n: 8,
        title: "Linear inequalities",
        items: [
          ["one variable", ["Linear inequalities in one variable"]],
          ["combining inequalities (range of values)", ["Combining inequalities (range of values)"]],
          ["two variables (Cartesian plane)", ["Inequalities in two variables (the Cartesian plane)"]],
          ["simultaneous inequalities", ["Simultaneous inequalities"]],
          ["linear programming", ["Application of inequalities (linear programming)"]],
        ],
      },
      {
        n: 9,
        title: "Algebraic fractions",
        items: [
          ["simplification", ["Simplification of algebraic fractions"]],
          ["operations", ["Operations on algebraic fractions"]],
          ["equations involving fractions", ["Equations involving fractions"]],
          ["substitution", ["Substitution in fractions"]],
          ["simultaneous equations involving fractions", ["Simultaneous equations involving fractions"]],
          ["undefined fractions", ["Undefined algebraic fractions"]],
        ],
      },
      {
        n: 10,
        title: "Chord properties of a circle",
        items: [
          ["chord properties", ["Chord properties of a circle"]],
          ["chord theorems", ["Chord theorems"]],
        ],
      },
      {
        n: 11,
        title: "Circle theorems",
        items: [
          ["angles at the centre", ["Angles at the centre of a circle", "Angle in a semicircle"]],
          ["angles in the same segment", ["Angles in the same segment of a circle"]],
          ["cyclic quadrilaterals", ["Cyclic quadrilaterals"]],
          ["alternate segment", ["Tangents and angles in the alternate segment"]],
        ],
      },
      {
        n: 12,
        title: "Trigonometry – sine and cosine rules",
        items: [
          ["trig ratios (revision) and ratios from 0° to 360°", ["Trigonometric ratios from 0° to 360°"]],
          ["sine rule", ["The sine rule"]],
          ["cosine rule", ["The cosine rule"]],
          ["sine and cosine rules in related problems", ["Application of sine and cosine rules"]],
        ],
      },
      {
        n: 13,
        title: "Bearings",
        items: [
          ["elevation and depression", ["Angles of elevation and depression"]],
          ["cardinal points", ["The cardinal points and bearing notation"]],
          ["bearings and distances", ["Practical problems on bearings and distances"]],
        ],
      },
      {
        n: 14,
        title: "Histograms of grouped data",
        items: [
          ["grouping of data", ["Grouping of data: class intervals, boundaries and marks"]],
          ["histograms", ["Histogram"]],
        ],
      },
      {
        n: 15,
        title: "Central tendency and dispersion (discrete)",
        items: [
          ["mean", ["The arithmetic mean"]],
          ["median", ["The median"]],
          ["mode", ["The mode"]],
          ["mixtures and average rate", ["Mixtures and average rate"]],
          ["measures of dispersion", ["Measures of dispersion: range, variance and standard deviation"]],
        ],
      },
      {
        n: 16,
        title: "Central tendency and dispersion (grouped)",
        items: [
          ["mean", ["Mean of grouped data"]],
          ["median", ["Median of grouped data"]],
          ["mode", ["Mode of grouped data"]],
          ["measures of dispersion", ["Variance and standard deviation of grouped data"]],
        ],
      },
      {
        n: 17,
        title: "Cumulative frequency graph",
        items: [
          ["cumulative frequency table", ["Cumulative frequency"]],
          ["ogive", ["Cumulative frequency"]],
          ["quartiles and percentiles", ["Quartiles and percentiles"]],
          ["cumulative percentage curve", ["Cumulative percentage curve"]],
        ],
      },
      {
        n: 18,
        title: "Probability",
        items: [
          ["experimental and theoretical probability", ["Experimental and theoretical probability"]],
          ["equally likely events", ["Equally likely events"]],
          ["mutually exclusive events", ["Mutually exclusive events (addition law)"]],
          ["independent events", ["Independent events (multiplication law)"]],
          ["with and without replacement", ["Probability with and without replacement"]],
          ["probability tree and complementary events", ["Probability tree and complementary events"]],
        ],
      },
    ],
  },
  {
    level: "ss3",
    track: "core",
    source: "docs/curriculum/ss3-outline.md: New Concept Mathematics SS 3 (Learn Africa teacher's guide)",
    chapters: [
      {
        n: 1,
        title: "Surds",
        items: [
          ["rational/irrational", ["Rational and irrational numbers leading to surds"]],
          ["rules", ["Rules of surds: simplifying"]],
          ["add/subtract", ["Addition and subtraction of surds"]],
          ["multiply", ["Multiplication of surds"]],
          ["divide", ["Division of surds"]],
          ["brackets", ["Multiplication of surds involving brackets"]],
          ["conjugates (rationalising)", ["Conjugates: rationalising binomial denominators"]],
          ["surds in triangles (special angles)", ["Application of surds to triangles (special angles)"]],
          ["evaluating expressions", ["Evaluation of expressions involving surds"]],
        ],
      },
      {
        n: 2,
        title: "Matrices and determinants",
        items: [
          ["definition/order/notation", ["Definition, order and notation"]],
          ["types", ["Types of matrices and the negative of a matrix"]],
          ["addition/subtraction", ["Matrix addition and subtraction"]],
          ["multiplication and scalar", ["Matrix multiplication and scalar multiplication"]],
          ["transpose", ["Transpose of a matrix"]],
          ["determinant", ["Determinant of a matrix"]],
          ["inverse", ["Inverse of a matrix"]],
          ["simultaneous equations (Cramer's rule)", ["Solving simultaneous equations with matrices (Cramer's rule)"]],
        ],
      },
      {
        n: 3,
        title: "Logarithms",
        items: [
          ["indices ↔ logs", ["Relation between indices and logarithms"]],
          ["theory", ["Theory of logarithms"]],
          ["laws of logarithms", ["Laws of logarithms"]],
          ["log equations", ["Logarithmic equations"]],
        ],
      },
      {
        n: 4,
        title: "Arithmetic of finance",
        items: [
          ["simple interest", ["Simple interest"]],
          ["compound interest", ["Compound interest"]],
          ["depreciation", ["Depreciation"]],
          ["annuity", ["Annuity"]],
          ["amortisation", ["Amortisation"]],
        ],
      },
      {
        n: 5,
        title: "Linear and quadratic equations",
        items: [
          ["linear revision", ["Linear equations (revision)"]],
          ["word problems", ["Word problems leading to linear equations"]],
          ["simultaneous", ["Simultaneous linear equations"]],
          ["quadratic", ["Quadratic equations"]],
          ["one linear one quadratic", ["Simultaneous equations: one linear and one quadratic"]],
          ["word problems", ["Word problems leading to simultaneous and quadratic equations"]],
        ],
      },
      {
        n: 6,
        title: "Graphs of trig ratios",
        items: [
          ["trig ratios", ["Trigonometrical ratios of any angle"]],
          ["sine graph/unit circle", ["The sine graph and the unit circle"]],
          ["cosine graph", ["The cosine graph"]],
          ["tangent graph", ["The tangent graph"]],
          ["trig graphs", ["Solving equations from trigonometrical graphs"]],
        ],
      },
      {
        n: 7,
        title: "Surface areas and volumes",
        items: [
          ["revision", ["Surface areas and volumes of solid shapes (revision)"]],
          ["spheres and hemispheres", ["Surface areas and volumes of spheres and hemispheres"]],
        ],
      },
      {
        n: 8,
        title: "Longitude and latitude",
        items: [
          ["earth as sphere, poles, axis", ["The earth as a sphere: poles, axis and great circles"]],
          ["longitude/latitude lines and angles", ["Angles of latitude and longitude (differences and time)"]],
          ["radius of parallels (R cos θ)", ["Radius of a parallel of latitude"]],
          ["arc lengths", ["Length of an arc of a circle (revision)"]],
          ["great-circle distance", ["Distance along a great circle (a meridian)"]],
          ["distance along parallel", ["Distance along a parallel of latitude"]],
          ["shortest distance", ["Shortest distance on the earth's surface"]],
        ],
      },
      {
        n: 9,
        title: "Coordinate geometry of straight lines",
        items: [
          ["Cartesian plane", ["The Cartesian rectangular coordinates"]],
          ["plotting linear graph", ["Plotting a linear graph"]],
          ["distance", ["Distance between two points"]],
          ["mid-point", ["Mid-point of the line joining two points"]],
          ["applications", ["Practical applications of coordinate geometry"]],
        ],
      },
      {
        n: 10,
        title: "Equation of a straight line",
        items: [
          ["gradient and intercept", ["Gradient and intercept"]],
          ["angle between two lines", ["Angle between two lines; parallel and perpendicular lines"]],
          ["determining the equation", ["Determining the equation from gradient and intercept"]],
          ["point-gradient form", ["Point-gradient form of the equation of a line"]],
          ["two-point form", ["Equation of a line through two points"]],
        ],
      },
      {
        n: 11,
        title: "Inequalities",
        items: [
          ["linear", ["Linear inequalities"]],
          ["two variables", ["Inequalities in two variables"]],
          ["quadratic", ["Quadratic inequalities"]],
          ["word problems", ["Word problems involving inequalities"]],
        ],
      },
      {
        n: 12,
        title: "Differentiation",
        items: [
          ["concept/gradient of curve", ["Concept of derivative: the gradient of a curve"]],
          ["first principles", ["Differentiation from first principles"]],
          ["rules", ["Rules of differentiation"]],
          ["applications (max/min, tangents)", ["Applications: tangents, maximum and minimum points"]],
          ["velocity, acceleration, rates", ["Velocity, acceleration and rates of change"]],
        ],
      },
      {
        n: 13,
        title: "Integration",
        items: [
          ["intro (anti-derivative)", ["Integration as the reverse of differentiation; standard integrals"]],
          ["standard integrals", ["Integration as the reverse of differentiation; standard integrals"]],
          ["sums/differences", ["Integrating a sum or difference of functions"]],
          ["simple trig", ["Integration of simple trigonometric functions"]],
          ["definite", ["Definite integrals"]],
          ["substitution", ["Integration by substitution"]],
          ["(trig substitution, parts, partial fractions)", ["Integration by parts and by partial fractions"]],
          ["curve from gradient", ["Equation of a curve from its gradient function"]],
          ["area under/between curves", ["Areas under and between curves"]],
          ["area with y-axis", ["Areas under and between curves"]],
          ["trapezoidal rule", ["Trapezoidal rule and Simpson's rule"]],
          ["Simpson's rule", ["Trapezoidal rule and Simpson's rule"]],
        ],
      },
      {
        n: 14,
        title: "Binary operations",
        items: [
          ["types of numbers/operands", ["Binary operations on sets of numbers"]],
          ["evaluating", ["Binary operations on sets of numbers"]],
          ["properties (closure, commutative, associative, identity, inverse, distributive)", ["Properties: closure, commutativity and associativity", "Identity and inverse elements", "The distributive property"]],
        ],
      },
      {
        n: 15,
        title: "Functions (mappings)",
        items: [
          ["definition", ["Meaning of a function"]],
          ["notation", ["Notation for functions"]],
          ["types (one-one, onto, many-one)", ["Types of functions: one-to-one, onto and many-to-one"]],
          ["composite", ["Composite functions"]],
          ["inverse", ["Inverse functions"]],
        ],
      },
      {
        n: 16,
        title: "Numbers and numeration (revision)",
        items: [
          ["indices and logs", ["Indices and logarithms"]],
          ["fractions/decimals/percentages/approximation", ["Fractions, decimals, percentages and approximations"]],
          ["algebraic processes", ["Algebraic processes"]],
          ["variation (direct, inverse, joint, partial)", ["Variation: direct, inverse, joint and partial"]],
          ["A.P.", ["Arithmetic progression (A.P.)"]],
          ["G.P", ["Geometric progression (G.P.)"]],
        ],
      },
      {
        n: 17,
        title: "Algebraic graphs",
        items: [
          ["linear", ["Linear graphs"]],
          ["simultaneous linear", ["Graphs of simultaneous linear equations"]],
          ["quadratic", ["Quadratic graphs"]],
          ["graphical solution of quadratic and linear", ["Graphical solution of quadratic and linear equations"]],
        ],
      },
      {
        n: 18,
        title: "Plane and solid shapes",
        items: [
          ["plane shape areas/perimeters", ["Plane shapes: properties, areas and perimeters"]],
          ["solid surface areas/volumes", ["Solid shapes: properties, surface areas and volumes"]],
          ["composite shapes", ["Compound (composite) shapes"]],
        ],
      },
      {
        n: 19,
        title: "Constructions and geometric theorems",
        items: [
          ["lines/angles/shapes", ["Construction of lines, angles and plane shapes"]],
          ["bisect angles", ["Constructing and bisecting angles"]],
          ["triangles (SAS, SSS)", ["Construction of triangles"]],
          ["inscribed circle", ["Inscribed circle and circumcircle of a triangle"]],
          ["circumcircle", ["Inscribed circle and circumcircle of a triangle"]],
          ["polygons", ["Polygons"]],
          ["loci", ["Loci and their applications"]],
          ["applications of locus", ["Loci and their applications"]],
          ["geometric theorems", ["Geometric theorems"]],
        ],
      },
      {
        n: 20,
        title: "Further mensuration",
        items: [
          ["arcs, sectors, chords, segments", ["Circular arcs, sectors, chords and segments"]],
          ["spheres and hemispheres", ["Surface areas and volumes of spheres and hemispheres"]],
          ["adding/subtracting areas and volumes", ["Addition and subtraction of areas and volumes"]],
          ["change of shape (melting/recasting)", ["Change of shape: melting and recasting"]],
        ],
      },
      {
        n: 21,
        title: "Statistics and probability",
        items: [
          ["data presentation (bar, pie, histogram, frequency polygon, ogive)", ["Data presentation: bar chart, pie chart, histogram, frequency polygon and ogive"]],
          ["mean, mode, median", ["Mean, mode and median"]],
          ["range, mean deviation, standard deviation", ["Range, mean deviation and standard deviation"]],
          ["axioms of probability", ["Axioms of probability"]],
          ["addition and multiplication laws", ["Addition and multiplication laws of probability"]],
          ["tree diagram", ["Tree diagrams"]],
        ],
      },
      {
        n: 22,
        title: "Vectors and transformations in a plane",
        items: [
          ["vectors: notation, components, position vectors", ["Vectors and their components"]],
          ["magnitude and direction", ["Magnitude and direction of a vector"]],
          ["equal and parallel vectors", ["Equal and parallel vectors"]],
          ["addition, subtraction and scalar multiplication", ["Addition, subtraction and scalar multiples of vectors"]],
          ["translation", ["Translation"]],
          ["reflection", ["Reflection"]],
          ["rotation about the origin", ["Rotation about the origin"]],
        ],
      },
    ],
  },
  {
    level: "ss1",
    track: "further",
    source: "docs/curriculum/fmp-outline.md: New Further Mathematics Project 1",
    chapters: [
      {
        n: 1,
        title: "Sets",
        items: [
          ["finite/infinite", ["Finite and infinite sets"]],
          ["subsets and supersets", ["Subsets and supersets"]],
          ["equality", ["Equality of sets"]],
          ["universal, unit and empty sets", ["The universal set, the unit set and the empty set"]],
          ["cardinality", ["The cardinality of a set"]],
          ["intersection", ["The intersection of sets"]],
          ["union", ["The union of sets"]],
          ["Venn diagrams", ["Venn diagrams"]],
          ["disjoint sets", ["Disjoint sets"]],
          ["power set", ["Power set"]],
          ["three-set problems", ["Classification involving three sets"]],
          ["laws of algebra of sets", ["Laws of algebra of sets"]],
        ],
      },
      {
        n: 2,
        title: "Binary operations",
        items: [
          ["rule of combination", ["Rule of combination"]],
          ["closure", ["Closure property"]],
          ["commutative", ["Commutative property"]],
          ["associative", ["Associative property"]],
          ["distributive", ["Distributive property"]],
          ["identity element", ["The identity element"]],
          ["inverse element", ["The inverse element"]],
        ],
      },
      {
        n: 3,
        title: "Indices and logarithms",
        items: [
          ["notation", ["Notation"]],
          ["laws of indices", ["Laws of indices"]],
          ["logarithms", ["Logarithms"]],
          ["laws of logarithms", ["Laws of logarithms"]],
          ["common logarithms", ["Common logarithms"]],
        ],
      },
      {
        n: 4,
        title: "Surds",
        items: [
          ["rules", ["Surds", "Rules of surds"]],
          ["basic forms", ["Basic forms"]],
          ["similar surds", ["Similar surds", "Surds"]],
          ["conjugate surds", ["Conjugate surds"]],
          ["rationalising the denominator", ["Rationalising the denominator"]],
          ["equality of surds", ["Equality of surds"]],
          ["equations in irrational form", ["Equations in irrational forms"]],
        ],
      },
      {
        n: 5,
        title: "Sequences and series",
        items: [
          ["sequences", ["Sequences"]],
          ["linear (AP)", ["Linear sequence (A.P.)"]],
          ["exponential (GP)", ["Exponential sequence (G.P.)"]],
          ["series", ["Series"]],
          ["other progressions", ["Other progressions"]],
        ],
      },
      {
        n: 6,
        title: "Inequalities",
        items: [
          ["notation", ["Notation"]],
          ["basic rules", ["Basic rules of inequalities"]],
          ["linear in one variable", ["Linear inequalities in one variable"]],
          ["quadratic in one variable", ["Quadratic inequalities in one variable"]],
          ["absolute values", ["Absolute values"]],
          ["two variables", ["Inequalities in two variables"]],
        ],
      },
      {
        n: 7,
        title: "Mapping and functions",
        items: [
          ["mapping", ["Mapping"]],
          ["function", ["Function"]],
          ["one-one", ["One-one mapping"]],
          ["onto", ["Onto mapping"]],
          ["graphs of mappings", ["Graphical representation of mappings"]],
          ["special mappings", ["Special mappings"]],
          ["composite", ["Composite mapping"]],
          ["inverse functions", ["Inverse functions"]],
        ],
      },
      {
        n: 8,
        title: "Logic",
        items: [
          ["statements", ["Statements"]],
          ["negation", ["Negation"]],
          ["conditional statement", ["Conditional statement"]],
        ],
      },
      {
        n: 9,
        title: "Calculating and processing devices I",
        items: [
          ["abacus", ["Calculating devices", "The abacus"]],
          ["slide rule", ["The slide rule"]],
          ["pocket calculator", ["Pocket calculator"]],
          ["the computer", ["The computer"]],
        ],
      },
      {
        n: 10,
        title: "Trig ratios of the general angle, graphs and identities",
        items: [
          ["quadrants and angles", ["Quadrants and angles"]],
          ["basic ratios", ["Basic trigonometric ratios"]],
          ["general angle", ["Ratios of the general angle"]],
          ["special angles", ["Ratios for special angles"]],
          ["graphs", ["Graphs of trigonometric functions"]],
          ["identities", ["Trigonometric identities"]],
          ["trig equations", ["Trigonometric equations"]],
        ],
      },
      {
        n: 11,
        title: "Calculating and processing devices II",
        items: [
          ["number systems", ["Number systems"]],
          ["decimal", ["Decimal system"]],
          ["binary", ["Binary system"]],
          ["octal", ["The octal system"]],
          ["hexadecimal", ["Hexadecimal system"]],
          ["conversion to base ten", ["Conversion to base ten"]],
          ["base ten to any base", ["Conversion from base ten to an arbitrary base"]],
          ["binary–octal–hex relationship", ["Relationship between binary, octal and hexadecimal numbers"]],
        ],
      },
      {
        n: 12,
        title: "The straight line",
        items: [
          ["distance", ["Distance between two points"]],
          ["mid-point", ["The mid-point of a line segment"]],
          ["division in a ratio", ["Division of a line in a given ratio"]],
          ["gradients", ["Gradients"]],
          ["equation of a line", ["Equation of a line"]],
          ["intersecting lines", ["Intersecting lines"]],
          ["locus", ["Locus of points"]],
          ["determination of law", ["Determination of law"]],
        ],
      },
      {
        n: 13,
        title: "Calculating and processing devices III",
        items: [
          ["flowchart", ["The flowchart"]],
          ["computer language", ["The computer language"]],
          ["programming statements", ["Computer programming statements"]],
          ["flowchart language", ["Flowchart language"]],
          ["loops and counters", ["Loops and counters"]],
        ],
      },
      {
        n: 14,
        title: "Vectors I",
        items: [
          ["scalars and vectors", ["Scalars and vectors"]],
          ["addition/subtraction", ["Addition and subtraction of vectors"]],
          ["scalar multiple", ["Multiplication of a vector by a scalar"]],
          ["position vectors", ["Position vectors"]],
          ["components in 2D", ["Components of a vector in two dimensions"]],
          ["components in 3D", ["Components of a vector in three dimensions"]],
        ],
      },
      {
        n: 15,
        title: "Relative velocity",
        items: [
          ["displacement", ["Displacement"]],
          ["velocity", ["Velocity"]],
          ["relative velocity", ["Relative velocity"]],
          ["acceleration", ["Acceleration"]],
          ["aircraft and boat", ["Motion of aircraft and boat"]],
        ],
      },
      {
        n: 16,
        title: "Vectors II",
        items: [
          ["scalar (dot) product", ["The scalar product of two vectors"]],
          ["projections", ["Projections"]],
          ["properties", ["Basic properties of the dot product"]],
          ["trig applications", ["Some trigonometric applications of the dot product"]],
          ["geometric applications", ["Some geometrical applications of the dot product"]],
        ],
      },
      {
        n: 17,
        title: "Graphical representation of data",
        items: [
          ["statistics", ["The subject of statistics"]],
          ["classification", ["Classification of data"]],
          ["grouped frequency", ["Grouped frequency distribution"]],
          ["cumulative frequency", ["Cumulative frequency distribution"]],
          ["diagrams and graphs", ["Diagrammatic and graphical presentation of data"]],
        ],
      },
      {
        n: 18,
        title: "Measures of central tendency",
        items: [
          ["mean", ["Central tendency", "The arithmetic mean"]],
          ["median", ["The median"]],
          ["mode", ["The mode"]],
          ["median and mode by interpolation", ["Median and mode from interpolation formulae"]],
          ["pros and cons", ["Advantages and disadvantages of mean, median and mode"]],
        ],
      },
      {
        n: 19,
        title: "Measures of dispersion and coefficient of variation",
        items: [
          ["mean deviation", ["Dispersion", "The mean deviation"]],
          ["interquartile and semi-interquartile range", ["Interquartile range and semi-interquartile range"]],
          ["variance and standard deviation", ["Variance and standard deviation"]],
          ["coefficient of variation", ["Coefficient of variation"]],
        ],
      },
      {
        n: 20,
        title: "Operations research",
        items: [
          ["definition", ["Definition of operations research"]],
          ["history", ["History and nature of operations research"]],
          ["steps", ["Steps in operations research"]],
          ["models", ["Models in operations research"]],
          ["simultaneous inequalities", ["Simultaneous inequalities"]],
          ["linear programming", ["Linear programming"]],
          ["transportation", ["Transportation model"]],
          ["assignment", ["Assignment models"]],
        ],
      },
    ],
  },
  {
    level: "ss2",
    track: "further",
    source: "docs/curriculum/fmp-outline.md: New Further Mathematics Project 2",
    chapters: [
      {
        n: 1,
        title: "Algebraic equations",
        items: [
          ["quadratic trinomial", ["Quadratic trinomial"]],
          ["factorising", ["Factorising a quadratic trinomial"]],
          ["quadratic equation", ["Quadratic equations"]],
          ["completing the square", ["Completing the square"]],
          ["formula", ["The quadratic formula"]],
          ["sum and product of roots", ["Sum and product of roots"]],
          ["symmetric properties", ["Symmetric properties of roots"]],
          ["graph of y=ax²+bx+c", ["Graph of y = ax² + bx + c"]],
          ["max/min", ["Maximum and minimum values"]],
          ["linear–quadratic simultaneous", ["Linear and quadratic simultaneous equations"]],
        ],
      },
      {
        n: 2,
        title: "Polynomials",
        items: [
          ["add/subtract", ["Addition and subtraction of polynomials"]],
          ["multiply", ["Multiplication of polynomials"]],
          ["divide", ["Division of polynomials"]],
          ["zeros", ["Zeros of a polynomial"]],
          ["remainder theorem", ["The remainder theorem"]],
          ["graphs", ["Graphs of polynomial functions"]],
          ["roots of cubics", ["Roots of cubic equations"]],
        ],
      },
      {
        n: 3,
        title: "Propositional logic",
        items: [
          ["propositions", ["Propositions"]],
          ["compound", ["Compound propositions"]],
          ["truth tables", ["Truth tables"]],
          ["biconditional", ["The biconditional"]],
          ["negation of compound/conditional/biconditional", ["Negation of compound, conditional and biconditional propositions"]],
          ["tautologies and contradictions", ["Tautologies and contradictions"]],
          ["laws of algebra of propositions", ["Laws of the algebra of propositions"]],
        ],
      },
      {
        n: 4,
        title: "Predicate logic",
        items: [
          ["predicates", ["Predicates"]],
          ["statement functions", ["Statement functions"]],
          ["quantifiers", ["Quantifiers"]],
          ["negation of quantified propositions", ["Negation of quantified propositions"]],
          ["theorem proving", ["Theorem proving"]],
        ],
      },
      {
        n: 5,
        title: "Permutation and combination",
        items: [
          ["permutation", ["Permutation"]],
          ["cyclic", ["Cyclic permutation"]],
          ["indistinguishable objects", ["Permutation of indistinguishable objects"]],
          ["conditional", ["Conditional permutation"]],
          ["combination", ["Combination"]],
        ],
      },
      {
        n: 6,
        title: "Binomial theorem",
        items: [
          ["Pascal's triangle", ["Pascal's triangle"]],
          ["binomial expansion formula", ["The binomial expansion formula"]],
        ],
      },
      {
        n: 7,
        title: "Trigonometric functions",
        items: [
          ["review", ["Review of trigonometric ratios"]],
          ["radian measure", ["Radian measure"]],
          ["graphs", ["Graphs of trigonometric functions"]],
          ["inverse trig functions", ["Inverse trigonometric functions"]],
          ["identities", ["Trigonometric identities"]],
        ],
      },
      {
        n: 8,
        title: "Compound angles and product formulae",
        items: [
          ["addition formulae", ["Addition formulae"]],
          ["multiple angles", ["Multiple angles"]],
          ["product formulae", ["Product formulae"]],
        ],
      },
      {
        n: 9,
        title: "Differential calculus",
        items: [
          ["limits", ["Limits"]],
          ["gradient function", ["The gradient function"]],
          ["derivative", ["The gradient function", "Differentiation from first principles"]],
          ["first principles", ["Differentiation from first principles"]],
          ["sum", ["Derivative of a sum"]],
          ["chain rule", ["The chain rule"]],
          ["product", ["Product and quotient rules"]],
          ["quotient", ["Product and quotient rules"]],
          ["implicit", ["Implicit differentiation"]],
          ["trig", ["Derivatives of trigonometric functions"]],
          ["inverse", ["Derivatives of inverse functions"]],
          ["logarithmic", ["Logarithmic and exponential functions"]],
          ["exponential", ["Logarithmic and exponential functions"]],
          ["higher derivatives", ["Higher derivatives"]],
        ],
      },
      {
        n: 10,
        title: "Application of differential calculus",
        items: [
          ["tangents and normals", ["Tangents and normals"]],
          ["increasing/decreasing", ["Increasing and decreasing functions"]],
          ["approximations", ["Approximations and small changes"]],
          ["rate of change", ["Rate of change"]],
          ["rectilinear motion", ["Rectilinear motion"]],
          ["max/min", ["Maximum and minimum points"]],
          ["max/min problems", ["Maximum and minimum problems"]],
          ["curve sketching", ["Curve sketching"]],
        ],
      },
      {
        n: 11,
        title: "The circle",
        items: [
          ["equation", ["Equation of a circle"]],
          ["tangent at (x1,y1)", ["Tangent to a circle at a point"]],
          ["normal", ["Normal to a circle"]],
          ["parametric equations", ["Parametric equations of a circle"]],
        ],
      },
      {
        n: 12,
        title: "Probability",
        items: [
          ["relative frequency", ["Relative frequency"]],
          ["sample space and events", ["Sample space and events"]],
          ["equiprobable", ["Equiprobable sample space"]],
          ["combination of events", ["Combination of events"]],
          ["independent and dependent", ["Independent and dependent events"]],
          ["conditional", ["Conditional probability"]],
          ["tree diagrams", ["Tree diagrams"]],
        ],
      },
      {
        n: 13,
        title: "Vectors III",
        items: [
          ["vector product", ["The vector product"]],
          ["properties", ["Properties of the vector product"]],
          ["applications", ["Applications of the vector product"]],
        ],
      },
      {
        n: 14,
        title: "Equations of motion",
        items: [
          ["derivation", ["Derivation of the equations of motion"]],
          ["motion under gravity", ["Motion under gravity"]],
          ["graphs of motion", ["Graphs of motion"]],
        ],
      },
      {
        n: 15,
        title: "Newton's laws",
        items: [
          ["basic concepts", ["Basic concepts"]],
          ["laws of motion", ["Newton's laws of motion"]],
          ["inclined plane", ["Motion on an inclined plane"]],
          ["connected particles", ["Connected particles"]],
          ["work, power and energy", ["Work, power and energy"]],
        ],
      },
      {
        n: 16,
        title: "Projectiles",
        items: [
          ["motion in 2D", ["Motion in two dimensions"]],
          ["greatest height", ["Greatest height"]],
          ["time of flight", ["Time of flight"]],
          ["range", ["Range"]],
          ["trajectory", ["Equation of the trajectory"]],
          ["inclined plane", ["Projectiles on an inclined plane"]],
        ],
      },
      {
        n: 17,
        title: "Operations research II",
        items: [
          ["inventory", ["Inventory"]],
          ["terms", ["Terms used in inventory"]],
          ["EOQ", ["Economic order quantity"]],
          ["cost trade-off", ["Cost trade-off"]],
          ["replacement model", ["The replacement model"]],
          ["gradual deterioration", ["Replacement of items that deteriorate gradually"]],
          ["sudden failure", ["Replacement of items that fail suddenly"]],
        ],
      },
    ],
  },
  {
    level: "ss3",
    track: "further",
    source: "docs/curriculum/fmp-outline.md: New Further Mathematics Project 3",
    chapters: [
      {
        n: 1,
        title: "Inequalities in one and two variables",
        items: [
          ["quadratic", ["Quadratic inequality"]],
          ["two variables", ["Inequalities in two variables"]],
          ["other two-variable", ["Other inequalities in two variables"]],
          ["absolute value", ["Absolute value inequalities"]],
        ],
      },
      {
        n: 2,
        title: "Matrices",
        items: [
          ["basic concepts", ["Basic concepts"]],
          ["add/subtract", ["Addition and subtraction of matrices"]],
          ["multiplication", ["Multiplication of matrices"]],
          ["transpose and special matrices", ["Transposition and special matrices"]],
        ],
      },
      {
        n: 3,
        title: "Determinants",
        items: [
          ["order two", ["Determinants of order two"]],
          ["order three", ["Third order determinants"]],
          ["simultaneous equations (Cramer)", ["Simultaneous equations"]],
          ["adjoint", ["The adjoint matrix"]],
          ["inverse", ["The inverse of a square matrix"]],
          ["matrix method", ["Matrix method for solving simultaneous linear equations"]],
        ],
      },
      {
        n: 4,
        title: "Linear transformation",
        items: [
          ["rotation", ["Transformations", "Rotation"]],
          ["reflection", ["Reflection"]],
          ["enlargement", ["Enlargement"]],
          ["stretch", ["Stretch"]],
          ["shear", ["Shear"]],
          ["combination and inverse mapping", ["Combination of transformations and inverse mapping"]],
        ],
      },
      {
        n: 5,
        title: "Partial fractions",
        items: [
          ["splitting", ["Partial and compound fractions", "Splitting a fraction"]],
          ["types", ["Types of partial fractions"]],
          ["non-repeated linear", ["Non-repeated linear factors at the denominator"]],
          ["other non-repeated (quadratic)", ["Other non-repeated factors at the denominator"]],
          ["repeated", ["Repeated factors at the denominator"]],
          ["improper", ["Improper fractions"]],
        ],
      },
      {
        n: 6,
        title: "Integration",
        items: [
          ["anti-derivative", ["Anti-derivative"]],
          ["standard forms", ["Standard integral forms"]],
          ["∫f(ax+b)dx", ["The integral ∫f(ax + b) dx"]],
          ["∫f'(x)/f(x)dx", ["The integral ∫f′(x)/f(x) dx"]],
          ["algebraic substitution", ["Integration by algebraic substitution"]],
          ["trig substitution", ["Integration by trigonometric substitution"]],
          ["powers of sin and cos", ["Powers of sine and cosine"]],
          ["by parts", ["Integration by parts"]],
          ["by partial fractions", ["Integration by partial fractions"]],
        ],
      },
      {
        n: 7,
        title: "Application of integration",
        items: [
          ["area under curve", ["The area under a curve"]],
          ["definite integral properties", ["Properties of definite integral"]],
          ["kinematics", ["Application to kinematics"]],
          ["volume of revolution", ["Volume of solid of revolution"]],
          ["approximate integration", ["Approximate integration"]],
        ],
      },
      {
        n: 8,
        title: "Conic sections",
        items: [
          ["parabola", ["The parabola"]],
          ["ellipse", ["The ellipse"]],
          ["hyperbola", ["The hyperbola"]],
        ],
      },
      {
        n: 9,
        title: "Correlation and regression",
        items: [
          ["bivariate data", ["Bivariate data"]],
          ["scatter diagram and regression line", ["Scatter diagram and regression line"]],
          ["correlation coefficient", ["Correlation coefficient"]],
          ["rank correlation", ["Rank correlation"]],
          ["tied ranks", ["Data with tied ranks"]],
        ],
      },
      {
        n: 10,
        title: "Probability distributions",
        items: [
          ["distributions", ["Probability distributions"]],
          ["binomial", ["The binomial distribution"]],
          ["Poisson", ["Poisson distribution"]],
          ["normal", ["Normal distribution"]],
          ["z-scores", ["Z-scores"]],
        ],
      },
      {
        n: 11,
        title: "Variance",
        items: [
          ["probability distribution functions", ["Probability distribution functions"]],
          ["expected value", ["Expected value of a random experiment"]],
          ["binomial", ["The binomial probability distribution function"]],
          ["Poisson", ["The Poisson probability distribution function"]],
          ["normal", ["Normal distribution"]],
        ],
      },
      {
        n: 12,
        title: "Coplanar forces",
        items: [
          ["basic concepts", ["Basic concepts"]],
          ["composition", ["Composition of forces"]],
          ["resolution", ["Resolution of forces"]],
          ["resultant of concurrent forces", ["Resultant of several concurrent forces"]],
        ],
      },
      {
        n: 13,
        title: "Equilibrium",
        items: [
          ["translational", ["Translational equilibrium"]],
          ["triangle of forces", ["Triangle of forces"]],
          ["polygon of forces", ["Polygon of forces"]],
          ["rotational (moments)", ["Rotational equilibrium"]],
        ],
      },
      {
        n: 14,
        title: "Friction",
        items: [
          ["basic concept", ["Basic concept"]],
          ["characteristics", ["Characteristics of frictional forces"]],
          ["coefficient of limiting friction", ["Coefficient of limiting friction"]],
          ["rough inclined plane", ["Forces acting on a body placed on a rough inclined plane"]],
        ],
      },
      {
        n: 15,
        title: "Mathematical modelling",
        items: [
          ["concept", ["Concept of mathematical modelling"]],
          ["uses", ["Uses of mathematical modelling"]],
          ["examples", ["Examples of mathematical models"]],
          ["variables", ["Variables in mathematical models"]],
          ["applications", ["Application of mathematical modelling"]],
        ],
      },
      {
        n: 16,
        title: "Game theory",
        items: [
          ["definitions", ["Introduction to game theory", "Definition of terms"]],
          ["types of games", ["Types of games"]],
          ["payoff matrix", ["Payoff matrix"]],
          ["maximin and minimax", ["Maximin and minimax principles"]],
          ["solution of games", ["Solution of games"]],
          ["mixed strategies", ["Games with mixed strategies"]],
        ],
      },
    ],
  },
];
