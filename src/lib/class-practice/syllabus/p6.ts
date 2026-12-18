// src/lib/class-practice/syllabus/p6.ts
// Primary 6 Mathematics in the order of the NERDC scheme of work, term by
// term and week by week (revision, test and examination weeks left out).
import { facts, mk } from "./jss1";
import { withExtras } from "./extras";
import { P6_EXTRA } from "./p6-extra";
import { measureMulDiv } from "./p4";
import { compassTurn, compositeArea, irregularPerimeter } from "./p5";
import {
  addSubFractions,
  angleMaker,
  areaMaker,
  averages,
  barChartMaker,
  balanceEquation,
  binaryMaker,
  c,
  columnAdd,
  columnSub,
  convertFDP,
  convertUnits,
  decimalOp,
  discountCommission,
  divide,
  durationMaker,
  equationStory,
  estimate,
  hcfMaker,
  lcmMaker,
  longMultiply,
  measureAddSub,
  mulDivFractions,
  naira,
  openSentence,
  orderList,
  percentOf,
  perimeterMaker,
  pictogramMaker,
  pieChartMaker,
  pl,
  placeValue,
  probabilityMaker,
  profitLoss,
  ratioMaker,
  readWrite,
  rounding,
  simpleInterest,
  speedMaker,
  volumeMaker,
} from "./primary-kit";
import type { BoardRow } from "@/lib/past-questions/types";
import type { Maker, Syllabus, SyllabusChapter } from "./types";

const dec = (n: number) => String(Number(n.toFixed(6)));

// ---------------- Local makers ----------------

/** Order of operations (BODMAS) with brackets, × ÷ and + −. */
const bodmas: Maker = (rng) => {
  const kind = rng.int(0, 3);
  const a = rng.int(2, 12);
  const b = rng.int(2, 9);
  const d = rng.int(2, 9);
  if (kind === 0) {
    const ans = a + b * d;
    return mk(
      `Evaluate ${a} + ${b} × ${d}.`,
      c(ans),
      [c((a + b) * d), c(a * b + d), c(ans + 1)],
      [`Multiply before you add: ${b} × ${d} = ${b * d}.`, `${a} + ${b * d} = ${ans}.`],
      (k) => c(ans + k + 2),
      "BODMAS: Brackets, Of, Division, Multiplication, Addition, Subtraction.",
    );
  }
  if (kind === 1) {
    const ans = (a + b) * d;
    return mk(
      `Evaluate (${a} + ${b}) × ${d}.`,
      c(ans),
      [c(a + b * d), c(a * d + b), c(ans - d)],
      [`Brackets first: ${a} + ${b} = ${a + b}.`, `${a + b} × ${d} = ${ans}.`],
      (k) => c(ans + k + 1),
      "BODMAS: Brackets, Of, Division, Multiplication, Addition, Subtraction.",
    );
  }
  if (kind === 2) {
    const q = rng.int(2, 9);
    const big = q * b;
    const ans = a * 3 + q - d;
    const lhs = `${a} × 3 + ${big} ÷ ${b} − ${d}`;
    return mk(
      `Evaluate ${lhs}.`,
      c(ans),
      [c(Math.round(((a * 3 + big) / b - d) * 10) / 10), c(a * 3 + big / b + d), c(ans + 2 * d)].filter(
        (v) => v !== c(ans),
      ),
      [
        `Do × and ÷ first: ${a} × 3 = ${a * 3} and ${big} ÷ ${b} = ${q}.`,
        `Then add and subtract: ${a * 3} + ${q} − ${d} = ${ans}.`,
      ],
      (k) => c(ans + k + 1),
      "BODMAS: Brackets, Of, Division, Multiplication, Addition, Subtraction.",
    );
  }
  const n = rng.pick([2, 3, 4]);
  const whole = n * rng.int(3, 12);
  const part = whole / n;
  const ans = part * b - a < 0 ? part * b + a : part * b - a;
  const sign = part * b - a < 0 ? "+" : "−";
  return mk(
    `Evaluate 1/${n} of ${whole} × ${b} ${sign} ${a}.`,
    c(ans),
    [c(whole * b + (sign === "+" ? a : -a)), c(part + b), c(ans + b)].filter((v) => v !== c(ans)),
    [
      `'Of' comes first: 1/${n} of ${whole} = ${part}.`,
      `${part} × ${b} = ${part * b}.`,
      `${part * b} ${sign} ${a} = ${ans}.`,
    ],
    (k) => c(ans + k + 1),
    "'Of' means multiply, and it is done before ×, ÷, + and −.",
  );
};

/** Scale drawing: maps and plans, in both directions. */
const scaleMaker: Maker = (rng) => {
  const kind = rng.int(0, 2);
  const km = rng.pick([2, 5, 10, 20, 25, 50]);
  const cm = rng.int(2, 12);
  if (kind === 0)
    return mk(
      `A map uses the scale 1 cm to ${km} km. Two towns are ${cm} cm apart on the map. What is the real distance?`,
      `${c(cm * km)} km`,
      [`${cm + km} km`, `${c(cm * km * 10)} km`, `${km} km`],
      [`Each 1 cm stands for ${km} km.`, `${cm} × ${km} = ${c(cm * km)} km.`],
      (k) => `${c(cm * km + k * km)} km`,
    );
  if (kind === 1)
    return mk(
      `On a map, 1 cm stands for ${km} km. Two towns are ${c(cm * km)} km apart. How far apart are they on the map?`,
      `${cm} cm`,
      [`${c(cm * km * km)} cm`, `${cm + 1} cm`, `${km} cm`],
      [`Divide the real distance by the scale.`, `${c(cm * km)} ÷ ${km} = ${cm} cm.`],
      (k) => `${cm + k + 2} cm`,
    );
  const n = rng.pick([50, 100, 200, 500]);
  const len = rng.int(2, 15);
  const real = (len * n) / 100;
  return mk(
    `A plan of a classroom is drawn to a scale of 1 : ${n}. A wall is ${len} cm long on the plan. How long is the real wall in metres?`,
    `${dec(real)} m`,
    [`${c(len * n)} m`, `${dec(real * 10)} m`, `${dec(real / 10)} m`],
    [
      `1 : ${n} means every 1 cm on the plan is ${n} cm in real life.`,
      `${len} × ${n} = ${c(len * n)} cm = ${dec(real)} m.`,
    ],
    (k) => `${dec(real + k)} m`,
    "To change cm to m, divide by 100.",
  );
};

/** Rounding decimals to decimal places, and whole numbers to significant figures. */
const dpSf: Maker = (rng) => {
  if (rng.next() < 0.55) {
    const n = rng.int(1001, 99999) / 1000;
    const p = rng.int(1, 2);
    const r = Number(n.toFixed(p));
    const next = Math.floor(n * 10 ** (p + 1)) % 10;
    const cut = Math.floor(n * 10 ** p) / 10 ** p;
    return mk(
      `Round ${dec(n)} to ${pl(p, "decimal places", "decimal place")}.`,
      r.toFixed(p),
      [cut === r ? (cut + 10 ** -p).toFixed(p) : cut.toFixed(p), n.toFixed(p + 1), r.toFixed(p === 1 ? 2 : 1)].filter(
        (v) => v !== r.toFixed(p),
      ),
      [
        `Look at the next digit after ${pl(p, "decimal places", "decimal place")}: ${next}.`,
        next >= 5
          ? `${next} is 5 or more, so round up: ${r.toFixed(p)}.`
          : `${next} is less than 5, so keep it: ${r.toFixed(p)}.`,
      ],
      (k) => (r + (k + 2) * 10 ** -p).toFixed(p),
      "Count decimal places after the point; count significant figures from the first non-zero digit.",
    );
  }
  const n = rng.int(1000, 99999);
  const s = rng.int(1, 3);
  const unit = 10 ** (String(n).length - s);
  const r = Math.round(n / unit) * unit;
  const next = Math.floor((n % unit) / (unit / 10));
  return mk(
    `Write ${c(n)} correct to ${pl(s, "significant figures", "significant figure")}.`,
    c(r),
    [
      c(Math.floor(n / unit) * unit === r ? r + unit : Math.floor(n / unit) * unit),
      String(r / unit),
      c(Math.round(n / (unit * 10)) * unit * 10 || r + 2 * unit),
    ].filter((v) => v !== c(r)),
    [
      `Keep the first ${pl(s, "digits", "digit")} of ${c(n)}; the next digit is ${next}.`,
      `${next >= 5 ? "Round up" : "Round down"} and fill the other places with zeros: ${c(r)}.`,
    ],
    (k) => c(r + (k + 2) * unit),
    "Count decimal places after the point; count significant figures from the first non-zero digit.",
  );
};

/** Direct and inverse proportion. */
const proportion =
  (kind: "direct" | "inverse"): Maker =>
  (rng) => {
    if (kind === "direct") {
      const each = rng.int(3, 40) * 10;
      const n1 = rng.int(2, 9);
      let n2 = rng.int(2, 15);
      if (n2 === n1) n2++;
      const item = rng.pick(["exercise books", "pens", "loaves of bread", "bottles of water"]);
      return mk(
        `${n1} ${item} cost ${naira(each * n1)}. How much do ${n2} ${item} cost?`,
        naira(each * n2),
        [naira(each * n1 * n2), naira(each * n1 + n2), naira(each * (n2 + 1))],
        [
          `One costs ${naira(each * n1)} ÷ ${n1} = ${naira(each)}.`,
          `${n2} cost ${n2} × ${naira(each)} = ${naira(each * n2)}.`,
        ],
        (k) => naira(each * (n2 + k + 2)),
        "Direct proportion: more items, more money. Find the cost of one first (unitary method).",
      );
    }
    const days = rng.pick([4, 6, 8, 10, 12, 15, 20, 24]);
    const w1 = rng.pick([2, 3, 4, 5, 6]);
    const total = days * w1;
    const options = [2, 3, 4, 5, 6, 8, 10, 12].filter((w) => w !== w1 && total % w === 0);
    const w2 = options.length ? rng.pick(options) : w1 * 2;
    const ans = total / w2;
    return mk(
      `${w1} workers can build a wall in ${days} days. How long would ${w2} workers take, working at the same rate?`,
      pl(ans, "days", "day"),
      [pl((days * w2) / w1, "days", "day"), pl(days + w2 - w1, "days", "day"), pl(ans + 1, "days", "day")].filter(
        (v) => v !== pl(ans, "days", "day"),
      ),
      [
        `More workers means fewer days (inverse proportion).`,
        `1 worker would take ${w1} × ${days} = ${total} days.`,
        `${w2} workers take ${total} ÷ ${w2} = ${pl(ans, "days", "day")}.`,
      ],
      (k) => pl(ans + k + 2, "days", "day"),
      "Inverse proportion: when one goes up, the other goes down. Multiply first, then divide.",
    );
  };

const SUP = ["⁰", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹"];
const sup = (n: number) =>
  String(n)
    .split("")
    .map((d) => SUP[Number(d)])
    .join("");

/** Indices: index form, evaluating powers, and the laws of indices. */
const indices =
  (kinds: readonly ("form" | "value" | "mul" | "div" | "power")[]): Maker =>
  (rng) => {
    const kind = rng.pick(kinds);
    const b = rng.pick([2, 3, 5, 10]);
    if (kind === "form") {
      const n = rng.int(3, b === 10 ? 6 : b === 2 ? 7 : 4);
      const v = b ** n;
      return mk(
        `Write ${c(v)} in index form with base ${b}.`,
        `${b}${sup(n)}`,
        [`${b}${sup(n + 1)}`, `${n}${sup(b)}`, `${b}${sup(n - 1)}`],
        [`${c(v)} = ${Array(n).fill(b).join(" × ")}.`, `${b} is multiplied ${n} times, so ${c(v)} = ${b}${sup(n)}.`],
        (k) => `${b}${sup(n + k + 2)}`,
      );
    }
    if (kind === "value") {
      const n = rng.int(2, b === 2 ? 7 : b === 10 ? 5 : 4);
      const v = b ** n;
      return mk(
        `Evaluate ${b}${sup(n)}.`,
        c(v),
        [c(b * n), c(b ** (n - 1)), c(n ** b)].filter((x) => x !== c(v)),
        [`${b}${sup(n)} = ${Array(n).fill(b).join(" × ")}.`, `= ${c(v)}.`],
        (k) => c(v + k + 1),
        "The index tells you how many times to multiply the base by itself, not to multiply by the index.",
      );
    }
    const x = rng.pick(["a", "x", "y", "2", "3"]);
    const m = rng.int(2, 9);
    const n = rng.int(2, 6);
    if (kind === "mul")
      return mk(
        `Simplify ${x}${sup(m)} × ${x}${sup(n)}.`,
        `${x}${sup(m + n)}`,
        [`${x}${sup(m * n)}`, `${x}${sup(Math.abs(m - n) || 1)}`, `${x}${x}${sup(m + n)}`],
        [`Same base, multiplying: add the indices.`, `${m} + ${n} = ${m + n}, so the answer is ${x}${sup(m + n)}.`],
        (k) => `${x}${sup(m + n + k + 1)}`,
        "Multiply → add the indices; divide → subtract them; power of a power → multiply them.",
      );
    if (kind === "div") {
      const big = m + n;
      return mk(
        `Simplify ${x}${sup(big)} ÷ ${x}${sup(n)}.`,
        `${x}${sup(m)}`,
        [`${x}${sup(big + n)}`, `${x}${sup(Math.round(big / n))}`, `${x}${sup(m + 1)}`].filter(
          (v) => v !== `${x}${sup(m)}`,
        ),
        [`Same base, dividing: subtract the indices.`, `${big} − ${n} = ${m}, so the answer is ${x}${sup(m)}.`],
        (k) => `${x}${sup(m + k + 2)}`,
        "Multiply → add the indices; divide → subtract them; power of a power → multiply them.",
      );
    }
    const p = rng.int(2, 4);
    return mk(
      `Simplify (${x}${sup(n)})${sup(p)}.`,
      `${x}${sup(n * p)}`,
      [`${x}${sup(n + p)}`, `${x}${sup(n ** p)}`, `${x}${sup(n * p + 1)}`].filter((v) => v !== `${x}${sup(n * p)}`),
      [`A power of a power: multiply the indices.`, `${n} × ${p} = ${n * p}, so the answer is ${x}${sup(n * p)}.`],
      (k) => `${x}${sup(n * p + k + 2)}`,
      "Multiply → add the indices; divide → subtract them; power of a power → multiply them.",
    );
  };

/** Reciprocals of whole numbers and fractions. */
const reciprocal: Maker = (rng) => {
  const a = rng.int(1, 9);
  let b = rng.int(2, 12);
  if (b === a) b++;
  const whole = rng.next() < 0.35;
  if (whole)
    return mk(
      `What is the reciprocal of ${b}?`,
      `1/${b}`,
      [String(b), `−${b}`, `${b}/2`],
      [`The reciprocal of a number is 1 divided by it.`, `Reciprocal of ${b} = 1/${b}. Check: ${b} × 1/${b} = 1.`],
      (k) => `1/${b + k + 1}`,
      "A number times its reciprocal is always 1.",
    );
  return mk(
    `What is the reciprocal of ${a}/${b}?`,
    b % a === 0 ? String(b / a) : `${b}/${a}`,
    [`${a}/${b}`, `−${a}/${b}`, `1/${a * b}`],
    [
      `Turn the fraction upside down.`,
      `Reciprocal of ${a}/${b} = ${b}/${a}${b % a === 0 ? ` = ${b / a}` : ""}. Check: ${a}/${b} × ${b}/${a} = 1.`,
    ],
    (k) => `${b + k + 1}/${a}`,
    "A number times its reciprocal is always 1.",
  );
};

const TRIPLES: readonly [number, number, number][] = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [6, 8, 10],
  [9, 12, 15],
  [20, 21, 29],
];

/** Pythagoras' rule: find the longest side, a shorter side, or check a triangle. */
const pythagoras: Maker = (rng) => {
  const kind = rng.int(0, 2);
  const [a, b, h] = rng.pick(kind === 1 ? TRIPLES.filter((t) => t[2] <= 17) : TRIPLES);
  const k = kind === 1 ? 1 : rng.pick([1, 1, 2, 3]);
  const [A, B, H] = [a * k, b * k, h * k];
  if (kind === 0)
    return mk(
      `A right-angled triangle has shorter sides ${A} cm and ${B} cm. Find the longest side (the hypotenuse).`,
      `${H} cm`,
      [`${A + B} cm`, `${H + k} cm`, `${B - A || A} cm`].filter((v) => v !== `${H} cm`),
      [
        `Hypotenuse² = ${A}² + ${B}² = ${c(A * A)} + ${c(B * B)} = ${c(H * H)}.`,
        `Hypotenuse = √${c(H * H)} = ${H} cm.`,
      ],
      (j) => `${H + j + 2} cm`,
      "Pythagoras: hypotenuse² = side² + side². The hypotenuse is opposite the right angle.",
    );
  if (kind === 1)
    return mk(
      `A ladder ${H} m long leans against a wall. Its foot is ${A} m from the wall. How high up the wall does it reach?`,
      `${B} m`,
      [`${H + A} m`, `${H - A} m`, `${B + 1} m`].filter((v) => v !== `${B} m`),
      [
        `The ladder is the hypotenuse: ${H}² = ${A}² + height².`,
        `height² = ${c(H * H)} − ${c(A * A)} = ${c(B * B)}.`,
        `height = √${c(B * B)} = ${B} m.`,
      ],
      (j) => `${B + j + 2} m`,
      "Pythagoras: hypotenuse² = side² + side². The hypotenuse is opposite the right angle.",
    );
  const right = rng.next() < 0.5;
  const C = right ? H : H + 1;
  return mk(
    `A triangle has sides ${A} cm, ${B} cm and ${C} cm. Is it a right-angled triangle?`,
    right ? "Yes" : "No",
    [right ? "No" : "Yes", "Only if it is isosceles", "You cannot tell"],
    [
      `${A}² + ${B}² = ${c(A * A)} + ${c(B * B)} = ${c(A * A + B * B)}.`,
      `${C}² = ${c(C * C)}. ${right ? "They are equal, so yes." : "They are not equal, so no."}`,
    ],
    () => "Only if it is equilateral",
    "If the two shorter sides squared add up to the longest side squared, there is a right angle.",
  );
};

/** Rates and tax: income tax, VAT and tenement rates. */
const ratesTax: Maker = (rng) => {
  const kind = rng.int(0, 2);
  if (kind === 0) {
    const pay = rng.int(4, 40) * 5000;
    const r = rng.pick([5, 7.5, 10]);
    const tax = (pay * r) / 100;
    return mk(
      `A shop adds VAT of ${r}% to a bill of ${naira(pay)}. How much VAT is paid?`,
      naira(tax),
      [naira(pay + tax), naira(pay * r), naira(tax * 10)],
      [`VAT = ${r}% of ${naira(pay)} = ${r}/100 × ${c(pay)}.`, `= ${naira(tax)}.`],
      (k) => naira(tax + k * 50),
      "Tax is a percentage of the amount: work it out like any 'percentage of' question.",
    );
  }
  if (kind === 1) {
    const income = rng.int(10, 60) * 10000;
    const free = rng.int(2, 8) * 10000;
    const r = rng.pick([5, 10, 15]);
    const taxable = income - free;
    const tax = (taxable * r) / 100;
    return mk(
      `A worker earns ${naira(income)} a year. The first ${naira(free)} is tax-free and the rest is taxed at ${r}%. How much tax does the worker pay?`,
      naira(tax),
      [naira((income * r) / 100), naira(taxable), naira((free * r) / 100)],
      [
        `Taxable income = ${naira(income)} − ${naira(free)} = ${naira(taxable)}.`,
        `Tax = ${r}% of ${naira(taxable)} = ${naira(tax)}.`,
      ],
      (k) => naira(tax + k * 500),
      "Take away the tax-free allowance first, then find the percentage.",
    );
  }
  const value = rng.int(5, 40) * 100000;
  const k = rng.pick([1, 2, 5]);
  const rate = (value * k) / 1000;
  return mk(
    `A house is valued at ${naira(value)}. The council charges a tenement rate of ₦${k} on every ₦1,000 of its value. How much is the rate?`,
    naira(rate),
    [naira(value * k), naira(rate * 10), naira(value / 1000)].filter((v) => v !== naira(rate)),
    [
      `Number of ₦1,000s in ${naira(value)} = ${c(value / 1000)}.`,
      `Rate = ${c(value / 1000)} × ₦${k} = ${naira(rate)}.`,
    ],
    (j) => naira(rate + j * 100),
  );
};

/** Shares and dividends. */
const sharesDividend: Maker = (rng) => {
  const n = rng.int(2, 40) * 100;
  const price = rng.pick([1, 2, 5, 10]);
  if (rng.next() < 0.5) {
    const k = rng.pick([10, 20, 50]);
    const div = (n * k) / 100;
    return mk(
      `Ada owns ${c(n)} shares. The company pays a dividend of ${k} kobo per share. How much does she receive?`,
      naira(div),
      [naira(n * k), naira(div * 10), naira(n / k)].filter((v) => v !== naira(div)),
      [`Dividend = ${c(n)} × ${k}k = ${c(n * k)}k.`, `100k = ₦1, so ${c(n * k)}k = ${naira(div)}.`],
      (j) => naira(div + j * 10),
      "Dividend = number of shares × dividend per share. 100 kobo = ₦1.",
    );
  }
  return mk(
    `Shares are sold at ${naira(price)} each. How many shares can be bought with ${naira(n * price)}?`,
    c(n),
    [c(n * price * price), c(n + price), c(n / 10)],
    [`Number of shares = money ÷ price of one share.`, `${naira(n * price)} ÷ ${naira(price)} = ${c(n)}.`],
    (j) => c(n + j * 100),
  );
};

const POLY = [
  [3, "Triangle"],
  [4, "Quadrilateral"],
  [5, "Pentagon"],
  [6, "Hexagon"],
  [7, "Heptagon"],
  [8, "Octagon"],
] as const;

/** Polygons up to the octagon: names, angle sums, regular interior/exterior angles. */
const polygonMaker: Maker = (rng) => {
  const [n, name] = rng.pick(POLY);
  const kind = rng.int(0, 2);
  const sum = (n - 2) * 180;
  if (kind === 0)
    return mk(
      `How many sides does a ${name.toLowerCase()} have?`,
      String(n),
      [String(n + 1), String(n - 1), String(n + 2)],
      [`A ${name.toLowerCase()} has ${n} sides.`],
      (k) => String(n + k + 3),
    );
  if (kind === 1)
    return mk(
      `Find the sum of the interior angles of a ${name.toLowerCase()}.`,
      `${c(sum)}°`,
      [`${c(n * 180)}°`, `${c(sum + 180)}°`, `360°`].filter((v) => v !== `${c(sum)}°`),
      [`Sum = (n − 2) × 180°, where n = ${n}.`, `(${n} − 2) × 180° = ${c(sum)}°.`],
      (k) => `${c(sum + (k + 2) * 180)}°`,
      "Split the polygon into triangles from one corner: n sides give (n − 2) triangles.",
    );
  const regular = n === 7 ? 6 : n;
  const nm = POLY.find((p) => p[0] === regular)![1].toLowerCase();
  const each = ((regular - 2) * 180) / regular;
  const ext = 360 / regular;
  const askExt = rng.next() < 0.4;
  const ans = askExt ? ext : each;
  return mk(
    `Find each ${askExt ? "exterior" : "interior"} angle of a regular ${nm}.`,
    `${ans}°`,
    [`${askExt ? each : ext}°`, `${((regular - 2) * 180) / 2}°`, `${ans + 10}°`].filter((v) => v !== `${ans}°`),
    askExt
      ? [`Exterior angles of any polygon add up to 360°.`, `360° ÷ ${regular} = ${ext}°.`]
      : [
          `Sum = (${regular} − 2) × 180° = ${(regular - 2) * 180}°.`,
          `Each = ${(regular - 2) * 180}° ÷ ${regular} = ${each}°.`,
        ],
    (k) => `${ans + (k + 2) * 5}°`,
    "Interior + exterior angle = 180° at every corner.",
  );
};

/** Average speed for a journey in two parts, and km/h ↔ m/s. */
const journeySpeed: Maker = (rng) => {
  if (rng.next() < 0.5) {
    const t1 = rng.int(1, 3);
    const t2 = rng.int(1, 3);
    const s1 = rng.int(6, 16) * 5;
    const s2 = rng.int(6, 16) * 5;
    const d = s1 * t1 + s2 * t2;
    const t = t1 + t2;
    const avg = d / t;
    const show = Number.isInteger(avg) ? `${avg} km/h` : `${avg.toFixed(1)} km/h`;
    return mk(
      `A bus travels for ${pl(t1, "hours", "hour")} at ${s1} km/h and then for ${pl(t2, "hours", "hour")} at ${s2} km/h. Find its average speed for the whole journey.`,
      show,
      [`${(s1 + s2) / 2} km/h`, `${c(d)} km/h`, `${Number(((s1 + s2) / t).toFixed(1))} km/h`].filter((v) => v !== show),
      [
        `Total distance = ${s1} × ${t1} + ${s2} × ${t2} = ${c(d)} km.`,
        `Total time = ${t1} + ${t2} = ${t} hours.`,
        `Average speed = ${c(d)} ÷ ${t} = ${show}.`,
      ],
      (k) => `${Math.round(avg) + k + 2} km/h`,
      "Average speed = total distance ÷ total time (not the average of the two speeds).",
    );
  }
  const v = rng.pick([18, 36, 54, 72, 90, 108]);
  return mk(
    `Change ${v} km/h to metres per second.`,
    `${(v * 5) / 18} m/s`,
    [`${c(v * 1000)} m/s`, `${v / 10} m/s`, `${(v * 18) / 5} m/s`],
    [`1 km/h = 1,000 m ÷ 3,600 s = 5/18 m/s.`, `${v} × 5/18 = ${(v * 5) / 18} m/s.`],
    (k) => `${(v * 5) / 18 + k + 1} m/s`,
  );
};

/** Volumes of cylinders, cones and triangular prisms (π = 22/7). */
const solidVolume =
  (kinds: readonly ("cylinder" | "cone" | "prism")[]): Maker =>
  (rng) => {
    const kind = rng.pick(kinds);
    if (kind === "prism") {
      const b = rng.int(2, 10) * 2;
      const h = rng.int(2, 10);
      const l = rng.int(3, 15);
      const v = (b * h * l) / 2;
      return mk(
        `A triangular prism has a triangle end with base ${b} cm and height ${h} cm. The prism is ${l} cm long. Find its volume.`,
        `${c(v)} cm³`,
        [`${c(b * h * l)} cm³`, `${c(b + h + l)} cm³`, `${c((b * h) / 2)} cm³`],
        [
          `Area of the triangle end = ½ × ${b} × ${h} = ${(b * h) / 2} cm².`,
          `Volume = end area × length = ${(b * h) / 2} × ${l} = ${c(v)} cm³.`,
        ],
        (k) => `${c(v + (k + 1) * l)} cm³`,
        "Volume of any prism = area of the end face × length.",
      );
    }
    const r = rng.pick([7, 14, 21, 3.5]);
    const h = kind === "cone" ? rng.pick([6, 9, 12, 15]) : rng.int(2, 12);
    const base = (22 / 7) * r * r;
    const v = kind === "cone" ? (base * h) / 3 : base * h;
    const show = (x: number) => `${c(Math.round(x * 10) / 10)} cm³`;
    return mk(
      `Find the volume of a ${kind} with radius ${r} cm and height ${h} cm. (Take π = 22/7.)`,
      show(v),
      [show(kind === "cone" ? base * h : (base * h) / 3), show((22 / 7) * 2 * r * h), show((22 / 7) * r * h)].filter(
        (x) => x !== show(v),
      ),
      [
        `Base area = πr² = 22/7 × ${r} × ${r} = ${c(Math.round(base * 10) / 10)} cm².`,
        kind === "cone"
          ? `Volume = ⅓ × base area × height = ⅓ × ${c(Math.round(base * 10) / 10)} × ${h} = ${show(v)}.`
          : `Volume = base area × height = ${c(Math.round(base * 10) / 10)} × ${h} = ${show(v)}.`,
      ],
      (k) => show(v + (k + 1) * 11),
      kind === "cone"
        ? "A cone holds one third of the cylinder with the same base and height."
        : "Cylinder volume = πr²h.",
    );
  };

// ---------------- First term ----------------

const C1: SyllabusChapter = {
  n: 1,
  title: "Whole numbers",
  term: 1,
  world: "solar-lab",
  sections: [
    { title: "Counting and writing numbers up to one billion", makers: [readWrite(1000000, 999999999)] },
    { title: "Place value of digits up to hundred millions", makers: [placeValue(1000000, 999999999)] },
    { title: "Comparing and ordering large numbers", makers: [orderList(1000000, 99999999)] },
  ],
};

const C2: SyllabusChapter = {
  n: 2,
  title: "Addition and subtraction",
  term: 1,
  world: "market",
  sections: [
    { title: "Adding large whole numbers", makers: [columnAdd([6, 7], "any", false)] },
    { title: "Subtracting large whole numbers", makers: [columnSub(7, 6, "any", false)] },
    { title: "Adding and subtracting decimals", makers: [decimalOp("+"), decimalOp("−")] },
    { title: "Real-life problems", makers: [columnAdd([5, 6], "any", "always"), columnSub(6, 5, "any", "always")] },
  ],
};

const C3: SyllabusChapter = {
  n: 3,
  title: "Multiplication",
  term: 1,
  world: "market",
  sections: [
    {
      title: "Multiplying whole numbers by 2- and 3-digit numbers",
      makers: [longMultiply(4, 2, { story: false }), longMultiply(3, 3, { story: false })],
    },
    { title: "Multiplying decimals", makers: [decimalOp("×")] },
    { title: "Real-life problems", makers: [longMultiply(3, 2, { story: "always" })] },
  ],
};

const C4: SyllabusChapter = {
  n: 4,
  title: "Division",
  term: 1,
  world: "market",
  sections: [
    {
      title: "Dividing whole numbers by 2-digit numbers",
      makers: [divide(9999, 99, false, false), divide(9999, 50, true, false)],
    },
    { title: "Dividing decimals", makers: [decimalOp("÷")] },
    { title: "Real-life problems", makers: [divide(2000, 30, "any", "always")] },
  ],
};

const C5: SyllabusChapter = {
  n: 5,
  title: "LCM and HCF",
  term: 1,
  world: "solar-lab",
  sections: [
    { title: "Lowest common multiple of up to 3-digit numbers", makers: [lcmMaker(30), lcmMaker(20, true)] },
    { title: "Highest common factor of up to 3-digit numbers", makers: [hcfMaker(240), hcfMaker(180, true)] },
  ],
};

const C6: SyllabusChapter = {
  n: 6,
  title: "Fractions and decimals",
  term: 1,
  world: "market",
  sections: [
    { title: "Adding and subtracting fractions", makers: [addSubFractions(false, true, 12, "both")] },
    { title: "Multiplying fractions", makers: [mulDivFractions(false)] },
    { title: "Dividing fractions", makers: [mulDivFractions(true)] },
    {
      title: "Changing between fractions, decimals and percentages",
      makers: [convertFDP(["f2d", "d2f", "f2p", "p2f"])],
    },
  ],
};

const C7: SyllabusChapter = {
  n: 7,
  title: "Order of operations",
  term: 1,
  world: "exam-hall",
  sections: [{ title: "Using BODMAS", makers: [bodmas] }],
};

const C8: SyllabusChapter = {
  n: 8,
  title: "Scale drawing",
  term: 1,
  world: "motor-park",
  sections: [
    { title: "Scale drawing of objects", makers: [scaleMaker] },
    { title: "Maps and real distances", makers: [scaleMaker] },
  ],
};

const C9: SyllabusChapter = {
  n: 9,
  title: "Approximation and estimation",
  term: 1,
  world: "market",
  sections: [
    { title: "Rounding to the nearest ten, hundred and thousand", makers: [rounding([10, 100, 1000], 1000, 99999)] },
    { title: "Decimal places and significant figures", makers: [dpSf] },
    { title: "Estimating answers", makers: [estimate("+"), estimate("−"), estimate("×")] },
  ],
};

// ---------------- Second term ----------------

const C10: SyllabusChapter = {
  n: 10,
  title: "Ratio and proportion",
  term: 2,
  world: "market",
  sections: [
    { title: "Ratio", makers: [ratioMaker(["simplify", "fraction", "share"])] },
    { title: "Direct proportion", makers: [proportion("direct")] },
    { title: "Inverse proportion", makers: [proportion("inverse")] },
  ],
};

const C11: SyllabusChapter = {
  n: 11,
  title: "Percentages",
  term: 2,
  world: "market",
  sections: [
    { title: "One quantity as a percentage of another", makers: [percentOf(["as"])] },
    { title: "Percentage increase and decrease", makers: [percentOf(["change"])] },
    { title: "Percentage of a quantity", makers: [percentOf(["of"])] },
  ],
};

const C12: SyllabusChapter = {
  n: 12,
  title: "Indices",
  term: 2,
  world: "solar-lab",
  sections: [
    { title: "Writing numbers in index form", makers: [indices(["form", "value"])] },
    { title: "Rules of indices", makers: [indices(["mul", "div", "power"])] },
  ],
};

const C13: SyllabusChapter = {
  n: 13,
  title: "Open sentences",
  term: 2,
  world: "football",
  sections: [
    { title: "Open sentences with + − × ÷", makers: [openSentence(["+", "−", "×", "÷"], 200), balanceEquation(true)] },
    { title: "Word problems", makers: [equationStory] },
    { title: "Reciprocals", makers: [reciprocal] },
  ],
};

const C14: SyllabusChapter = {
  n: 14,
  title: "Pythagoras' rule",
  term: 2,
  world: "workshop",
  sections: [{ title: "Using Pythagoras' rule", makers: [pythagoras] }],
};

const C15: SyllabusChapter = {
  n: 15,
  title: "Money",
  term: 2,
  world: "market",
  sections: [
    { title: "Profit and loss", makers: [profitLoss(20000)] },
    { title: "Simple interest", makers: [simpleInterest] },
    { title: "Discount and commission", makers: [discountCommission] },
    { title: "Rates and taxes", makers: [ratesTax] },
    { title: "Shares and dividends", makers: [sharesDividend] },
  ],
};

const C16: SyllabusChapter = {
  n: 16,
  title: "Perimeter and area",
  term: 2,
  world: "workshop",
  sections: [
    { title: "Perimeter of regular shapes", makers: [perimeterMaker(["square", "rectangle", "regular"], 30, "m")] },
    { title: "Perimeter of irregular shapes", makers: [irregularPerimeter] },
    { title: "Area of regular shapes", makers: [areaMaker(["square", "rectangle", "triangle"], 30, "m")] },
    { title: "Area of irregular shapes", makers: [compositeArea] },
  ],
};

const C17: SyllabusChapter = {
  n: 17,
  title: "Weight",
  term: 2,
  world: "market",
  sections: [
    {
      title: "Changing units of weight",
      makers: [
        convertUnits(
          [
            ["kilograms", "grams", 1000],
            ["tonnes", "kilograms", 1000],
          ],
          9,
        ),
      ],
    },
    { title: "Adding and subtracting weights", makers: [measureAddSub("kg", "g", 1000, 20)] },
    { title: "Multiplying and dividing weights", makers: [measureMulDiv("kg", "bag")] },
  ],
};

// ---------------- Third term ----------------

const C18: SyllabusChapter = {
  n: 18,
  title: "Number bases",
  term: 3,
  world: "solar-lab",
  sections: [
    { title: "Changing base ten to base two", makers: [binaryMaker(["toBin"])] },
    { title: "Changing base two to base ten", makers: [binaryMaker(["toDen"])] },
    { title: "Adding and subtracting in base two", makers: [binaryMaker(["add", "sub"])] },
    { title: "Multiplying in base two", makers: [multiplyBinary] },
  ],
};

const C19: SyllabusChapter = {
  n: 19,
  title: "Angles, lines and bearings",
  term: 3,
  world: "tailor",
  sections: [
    { title: "Types of angles", makers: [angleMaker(["type"])] },
    {
      title: "Angles on a line, at a point and in shapes",
      makers: [angleMaker(["supp", "line", "point", "triangle"])],
    },
    { title: "Compass directions and bearings", makers: [compassTurn] },
  ],
};

const C20: SyllabusChapter = {
  n: 20,
  title: "Polygons",
  term: 3,
  world: "tailor",
  sections: [
    { title: "Polygons up to the octagon", makers: [polygonMaker] },
    {
      title: "Lines of symmetry",
      makers: [
        facts([
          { q: "How many lines of symmetry does a square have?", a: "4", w: ["2", "1", "8"] },
          { q: "How many lines of symmetry does a rectangle (not a square) have?", a: "2", w: ["4", "1", "0"] },
          { q: "How many lines of symmetry does an equilateral triangle have?", a: "3", w: ["1", "2", "6"] },
          { q: "How many lines of symmetry does a regular hexagon have?", a: "6", w: ["3", "12", "4"] },
          { q: "How many lines of symmetry does a regular pentagon have?", a: "5", w: ["2", "10", "1"] },
          { q: "How many lines of symmetry does an isosceles triangle have?", a: "1", w: ["2", "3", "0"] },
          {
            q: "A regular polygon with n sides has how many lines of symmetry?",
            a: "n",
            w: ["2n", "n − 2", "n ÷ 2"],
            why: "A regular polygon has as many lines of symmetry as it has sides.",
          },
        ]),
      ],
    },
  ],
};

const C21: SyllabusChapter = {
  n: 21,
  title: "Time, distance and average speed",
  term: 3,
  world: "motor-park",
  sections: [
    { title: "Time and duration", makers: [durationMaker] },
    { title: "Speed, distance and time", makers: [speedMaker] },
    { title: "Average speed", makers: [journeySpeed] },
  ],
};

const C22: SyllabusChapter = {
  n: 22,
  title: "Volume and capacity",
  term: 3,
  world: "workshop",
  sections: [
    { title: "Volume of cubes and cuboids", makers: [volumeMaker(["cube", "cuboid"])] },
    { title: "Volume of cylinders and cones", makers: [solidVolume(["cylinder", "cone"])] },
    { title: "Volume of prisms", makers: [solidVolume(["prism"])] },
    {
      title: "Litres and centilitres",
      makers: [
        volumeMaker(["litres"]),
        convertUnits(
          [
            ["litres", "centilitres", 100],
            ["litres", "millilitres", 1000],
          ],
          9,
        ),
      ],
    },
  ],
};

const C23: SyllabusChapter = {
  n: 23,
  title: "Statistics and probability",
  term: 3,
  world: "clinic",
  sections: [
    { title: "Pictograms and bar charts", makers: [pictogramMaker(5), barChartMaker] },
    { title: "Pie charts", makers: [pieChartMaker] },
    { title: "Mode, median, mean and range", makers: [averages(["mode", "median", "mean", "range"])] },
    { title: "Probability", makers: [probabilityMaker] },
  ],
};

/**
 * Long multiplication in base two, set out like a base-ten long
 * multiplication: one shifted row for every 1 in the multiplier, then the
 * rows added in base two.
 */
export function multiplyBinary(rng: Parameters<Maker>[0]): ReturnType<Maker> {
  const a = rng.int(5, 15);
  let b = rng.int(3, 7);
  if (b === 4) b = 5;
  const p = a * b;
  const bin = (v: number) => v.toString(2);
  const width = bin(p).length;
  const cell = (v: number, shift = 0) => {
    const t = (bin(v) + "0".repeat(shift)).padStart(width, " ").split("");
    return t.map((d) => d.trim());
  };
  const places = Array.from({ length: width }, (_, i) => String(2 ** (width - 1 - i)));
  const bits = bin(b).split("").reverse();
  const partial = bits.map((d, i) => (d === "1" ? i : -1)).filter((i) => i >= 0);
  const rows: BoardRow[] = [
    { c: ["", ...cell(a)] },
    { c: ["×", ...cell(b)] },
    ...partial.map((sh, k) => ({ c: [k === 0 ? "" : "+", ...cell(a, sh)], line: k === 0 })),
    { c: ["", ...cell(p)], line: true, answer: true },
  ];
  const steps = [
    `Multiply ${bin(a)}₂ by each digit of ${bin(b)}₂, starting from the right. 1 × ${bin(a)} = ${bin(a)}; 0 × ${bin(a)} = 0.`,
    ...partial.map((sh) => `The 1 in the ${["first", "second", "third"][sh]} place gives ${bin(a)}${"0".repeat(sh)}${sh ? ` (shifted ${sh} place${sh > 1 ? "s" : ""} left)` : ""}.`),
    `Add the rows in base two: ${partial.map((sh) => bin(a) + "0".repeat(sh)).join(" + ")} = ${bin(p)}₂.`,
    `Check in base ten: ${a} × ${b} = ${p}, and ${bin(p)}₂ = ${p}.`,
  ];
  return {
    ...mk(
      `Work out ${bin(a)}₂ × ${bin(b)}₂, giving your answer in base two.`,
      `${bin(p)}₂`,
      [`${bin(p + a)}₂`, `${bin(a + b)}₂`, `${bin(p - a)}₂`].filter((v) => v !== `${bin(p)}₂`),
      steps,
      (k) => `${bin(p + k + 1)}₂`,
      "Multiplying by 10₂ just adds a 0, the same way multiplying by 10 does in base ten.",
    ),
    board: { kind: "table", layout: "place", headers: ["", ...places], rows },
  };
}

export const P6_SYLLABUS: Syllabus = {
  level: "p6",
  track: "core",
  source: "NERDC Primary 6 Mathematics scheme of work",
  chapters: withExtras([C1, C2, C3, C4, C5, C6, C7, C8, C9, C10, C11, C12, C13, C14, C15, C16, C17, C18, C19, C20, C21, C22, C23], P6_EXTRA),
};
