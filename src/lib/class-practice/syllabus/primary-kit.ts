// src/lib/class-practice/syllabus/primary-kit.ts
// Question makers shared by the Primary 2–6 syllabi. Each takes the number
// range for the class, so one maker serves every class at its own level.
import type { Rng } from "@/lib/curriculum/types";
import type { BoardRow, BoardWorking } from "@/lib/past-questions/types";
import { commas, frac, gcd } from "./helpers";
import { mk, roman, words } from "./jss1";
import type { MadeQuestion, Maker } from "./types";

export const THINGS = ["🍊", "⚽", "🐟", "🌽", "🥭", "✏️", "🐔", "🍌"];
export const NAMES: Record<string, string> = {
  "🍊": "oranges",
  "⚽": "balls",
  "🐟": "fish",
  "🌽": "maize cobs",
  "🥭": "mangoes",
  "✏️": "pencils",
  "🐔": "chickens",
  "🍌": "bananas",
};
export const PEOPLE = [
  "Ada",
  "Bala",
  "Chidi",
  "Dupe",
  "Emeka",
  "Funmi",
  "Gambo",
  "Hauwa",
  "Ife",
  "Jide",
  "Kemi",
  "Musa",
];
export const row = (e: string, n: number) => Array.from({ length: n }, () => e).join(" ");
export const c = (n: number) => commas(String(n));
/** "1 ten", "3 tens": the unit is given in the plural. */
export const pl = (n: number, many: string, one = many.replace(/s$/, "")) => `${n} ${n === 1 ? one : many}`;
export const naira = (n: number) => `₦${commas(String(n))}`;
const PLACE = [
  "units",
  "tens",
  "hundreds",
  "thousands",
  "ten thousands",
  "hundred thousands",
  "millions",
  "ten millions",
  "hundred millions",
];
const COLS = ["M", "HTh", "TTh", "Th", "H", "T", "U"];

/** Candidates near n (within lo..hi) as strings. */
export const near = (n: number, lo = 0, hi = Infinity) =>
  [n + 1, n - 1, n + 10, n - 10, n + 2].filter((v) => v >= lo && v <= hi && v !== n).map((v) => c(v));

const digitsOf = (n: number, len: number) => String(n).padStart(len, " ").split("");

// ---------------- Counting, reading and writing ----------------

/** Number ↔ words. */
export const readWrite =
  (lo: number, hi: number): Maker =>
  (rng) => {
    const n = rng.int(lo, hi);
    const sw = [n + 10, n - 1, n + 100 <= hi * 1.2 ? n + 100 : n + 2, n + 1].filter((v) => v > 0 && v !== n);
    if (rng.next() < 0.5)
      return mk(`Write "${words(n)}" in figures.`, c(n), sw.map(c), [`"${words(n)}" is written ${c(n)}.`], (k) =>
        c(n + k + 3),
      );
    return mk(
      `Write ${c(n)} in words.`,
      words(n),
      sw.slice(0, 3).map(words),
      [`Read the number in groups from the left: ${c(n)} is "${words(n)}".`],
      (k) => words(n + k + 3),
    );
  };

/** Skip counting forwards or backwards with a gap to fill. */
export const skipCount =
  (steps: readonly number[], lo: number, hi: number, dir: "up" | "down" | "both" = "both"): Maker =>
  (rng) => {
    const s = rng.pick(steps);
    const down = dir === "down" || (dir === "both" && rng.next() < 0.35);
    const start = down ? rng.int(lo + 4 * s, hi) : rng.int(lo, Math.max(lo, hi - 4 * s));
    const seq = [0, 1, 2, 3, 4].map((i) => (down ? start - i * s : start + i * s));
    const gap = rng.int(1, 4);
    const shown = seq.map((v, i) => (i === gap ? "__" : c(v))).join(", ");
    const ans = seq[gap];
    return mk(
      `Fill the gap: ${shown}`,
      c(ans),
      [c(ans + 1), c(ans - 1), c(down ? ans - s : ans + s)].filter((v) => v !== c(ans)),
      [
        `The numbers go ${down ? "down" : "up"} by ${c(s)} each time.`,
        `${c(seq[gap - 1])} ${down ? "−" : "+"} ${c(s)} = ${c(ans)}.`,
      ],
      (k) => c(ans + k + 2),
      `Find the jump between two numbers next to each other first.`,
    );
  };

/** Count bundles of hundreds, tens and units. */
export const bundles =
  (maxH: number): Maker =>
  (rng) => {
    const h = rng.int(maxH > 0 ? 1 : 0, maxH);
    const t = rng.int(0, 9);
    const u = rng.int(0, 9);
    const n = 100 * h + 10 * t + u;
    return mk(
      `Musa has ${h} bundle${h === 1 ? "" : "s"} of a hundred sticks, ${t} bundle${t === 1 ? "" : "s"} of ten and ${u} loose stick${u === 1 ? "" : "s"}. How many sticks is that?`,
      c(n),
      [String(h + t + u), c(100 * h + t + 10 * u), c(10 * h + t + u)].filter((v) => v !== c(n)),
      [
        `${pl(h, "hundreds")} = ${100 * h}; ${pl(t, "tens")} = ${10 * t}; ${pl(u, "units")} = ${u}.`,
        `${100 * h} + ${10 * t} + ${u} = ${c(n)}.`,
      ],
      (k) => c(n + k * 10),
    );
  };

// ---------------- Place value ----------------

/** Value or place of a digit, or expanded form. */
export const placeValue =
  (lo: number, hi: number): Maker =>
  (rng) => {
    let n = rng.int(lo, hi);
    // prefer all digits different so "the 4" is clear
    for (let tries = 0; new Set(String(n)).size !== String(n).length && tries < 30; tries++) n = rng.int(lo, hi);
    const len = String(n).length;
    const ds = String(n).split("").map(Number);
    const once = ds.map((_, i) => i).filter((i) => ds.filter((x) => x === ds[i]).length === 1);
    const pos = once.length ? rng.pick(once) : 0; // from the left; a digit that appears only once
    const d = ds[pos];
    const placeIx = len - 1 - pos;
    const kind = rng.int(0, 2);
    if (kind === 0 && d !== 0) {
      const v = d * 10 ** placeIx;
      return mk(
        `What is the value of the digit ${d} in ${c(n)}?`,
        c(v),
        [String(d), c(d * 10 ** (placeIx + 1)), placeIx > 0 ? c(d * 10 ** (placeIx - 1)) : c(d * 10)],
        [`${d} is in the ${PLACE[placeIx]} place.`, `Value = ${d} × ${c(10 ** placeIx)} = ${c(v)}.`],
        (k) => c(v + k),
      );
    }
    if (kind === 1) {
      const p = rng.int(0, len - 1);
      const digit = ds[len - 1 - p];
      return mk(
        `Which digit is in the ${PLACE[p]} place in ${c(n)}?`,
        String(digit),
        ds.filter((x) => x !== digit).map(String),
        [
          `Name the places from the right: ${ds.map((x, i) => `${x} (${PLACE[len - 1 - i]})`).join(", ")}.`,
          `The ${PLACE[p]} digit is ${digit}.`,
        ],
        (k) => String((digit + k) % 10),
      );
    }
    const parts = ds.map((x, i) => x * 10 ** (len - 1 - i)).filter((x) => x > 0);
    const exp = parts.map(c).join(" + ");
    const wrong1 = ds.filter((x) => x > 0).join(" + ");
    const wrong2 = parts.map((x) => c(x * 10)).join(" + ");
    const wrong3 = ds
      .map((x, i) => x * 10 ** i)
      .filter((x) => x > 0)
      .map(c)
      .join(" + ");
    return mk(
      `Write ${c(n)} in expanded form.`,
      exp,
      [wrong1, wrong2, wrong3],
      [`Write each digit with its place value: ${exp}.`],
      (k) => [...parts.slice(0, -1).map(c), c(parts[parts.length - 1] + k)].join(" + "),
    );
  };

/** Hundreds, tens and units → number, and regrouping. */
export const htuMaker = (rng: Rng): MadeQuestion => {
  const kind = rng.int(0, 2);
  if (kind === 0) {
    const h = rng.int(1, 9);
    const t = rng.int(0, 9);
    const u = rng.int(0, 9);
    const n = 100 * h + 10 * t + u;
    return mk(
      `What number has ${h} hundreds, ${t} tens and ${u} units?`,
      String(n),
      [String(100 * h + 10 * u + t), String(h + t + u), String(100 * t + 10 * h + u)].filter((v) => v !== String(n)),
      [
        `${pl(h, "hundreds")} = ${100 * h}, ${pl(t, "tens")} = ${10 * t}, ${pl(u, "units")} = ${u}.`,
        `${100 * h} + ${10 * t} + ${u} = ${n}.`,
      ],
      (k) => String(n + k),
    );
  }
  if (kind === 1) {
    const h = rng.int(1, 5);
    return mk(
      `How many tens make ${h * 100}?`,
      String(h * 10),
      [String(h), String(h * 100), String(h * 10 + 10)],
      [`1 hundred = 10 tens.`, `${h} hundred${h === 1 ? "" : "s"} = ${h} × 10 = ${h * 10} tens.`],
      (k) => String(h * 10 + k * 5),
    );
  }
  const t = rng.int(2, 9);
  return mk(
    `How many units make ${t} tens?`,
    String(t * 10),
    [String(t), String(t * 100), String(t + 10)],
    [`1 ten = 10 units.`, `${t} tens = ${t} × 10 = ${t * 10} units.`],
    (k) => String(t * 10 + k),
  );
};

// ---------------- Ordering ----------------

/** <, > or = between two numbers. */
export const compareSign =
  (lo: number, hi: number): Maker =>
  (rng) => {
    const a = rng.int(lo, hi);
    const kind = rng.int(0, 4);
    let b = kind === 0 ? a : rng.int(lo, hi);
    // often make the numbers share digits so the pupil must look closely
    if (kind === 1 && a >= 100) {
      const s = String(a).split("");
      [s[s.length - 1], s[s.length - 2]] = [s[s.length - 2], s[s.length - 1]];
      b = Number(s.join(""));
    }
    if (kind !== 0 && b === a) b = a + 1;
    const sign = a < b ? "<" : a > b ? ">" : "=";
    return mk(
      `Which sign goes in the box? ${c(a)} □ ${c(b)}`,
      sign,
      ["<", ">", "=", "+"].filter((x) => x !== sign),
      [
        sign === "=" ? `Both numbers are the same.` : `${c(Math.max(a, b))} is bigger than ${c(Math.min(a, b))}.`,
        `So ${c(a)} ${sign} ${c(b)}.`,
      ],
      () => "−",
      "The open mouth of < or > faces the bigger number.",
    );
  };

/** Put four numbers in order, or pick the biggest / smallest. */
export const orderList =
  (lo: number, hi: number): Maker =>
  (rng) => {
    const set = new Set<number>();
    while (set.size < 4) set.add(rng.int(lo, hi));
    const xs = [...set];
    const up = [...xs].sort((a, b) => a - b);
    if (rng.next() < 0.5) {
      const asc = rng.next() < 0.5;
      const ans = (asc ? up : [...up].reverse()).map(c).join(", ");
      const alt = (asc ? [...up].reverse() : up).map(c).join(", ");
      const mix1 = [up[1], up[0], up[2], up[3]];
      const mix2 = [up[0], up[2], up[1], up[3]];
      return mk(
        `Arrange in ${asc ? "ascending order (smallest first)" : "descending order (biggest first)"}: ${xs.map(c).join(", ")}`,
        ans,
        [
          alt,
          (asc ? mix1 : [...mix1].reverse()).map(c).join(", "),
          (asc ? mix2 : [...mix2].reverse()).map(c).join(", "),
        ],
        [`Compare the biggest place first, then the next place.`, `${asc ? "Ascending" : "Descending"}: ${ans}.`],
        (k) => xs.map((x, i) => c(i === 0 ? x + k : x)).join(", "),
      );
    }
    const big = rng.next() < 0.5;
    const ans = big ? up[3] : up[0];
    return mk(
      `Which number is the ${big ? "biggest" : "smallest"}: ${xs.map(c).join(", ")}?`,
      c(ans),
      xs.filter((x) => x !== ans).map(c),
      [`In order from smallest: ${up.map(c).join(", ")}.`, `The ${big ? "biggest" : "smallest"} is ${c(ans)}.`],
      (k) => c(ans + k),
      "Compare the digits from the left. The first place where they differ decides.",
    );
  };

/** Odd or even. */
export const oddEven =
  (hi: number): Maker =>
  (rng) => {
    const kind = rng.int(0, 2);
    if (kind === 0) {
      const odd = rng.next() < 0.5;
      const xs = new Set<number>();
      const pickOne = (o: boolean) => {
        let x = rng.int(1, hi);
        if (x % 2 !== (o ? 1 : 0)) x = x === hi ? x - 1 : x + 1;
        return x;
      };
      const ans = pickOne(odd);
      while (xs.size < 3) xs.add(pickOne(!odd));
      return mk(
        `Which of these is an ${odd ? "odd" : "even"} number?`,
        String(ans),
        [...xs].map(String),
        [
          `${odd ? "Odd" : "Even"} numbers end in ${odd ? "1, 3, 5, 7 or 9" : "0, 2, 4, 6 or 8"}.`,
          `${ans} ends in ${ans % 10}, so it is ${odd ? "odd" : "even"}.`,
        ],
        (k) => String(ans + 2 * k),
      );
    }
    if (kind === 1) {
      const n = rng.int(3, 15);
      const e = rng.pick(THINGS);
      const even = n % 2 === 0;
      return mk(
        `Put these in pairs. Is the number odd or even? ${row(e, n)}`,
        even ? "Even" : "Odd",
        [even ? "Odd" : "Even", "Neither", "Both"],
        [
          `There are ${n}. Making pairs gives ${Math.floor(n / 2)} pair${Math.floor(n / 2) === 1 ? "" : "s"}${even ? " with none left over" : " and 1 left over"}.`,
          `So ${n} is ${even ? "even" : "odd"}.`,
        ],
        () => "Cannot tell",
        "If every one has a partner, the number is even.",
      );
    }
    const a = 2 * rng.int(1, 20) + 1;
    const b = 2 * rng.int(1, 20) + 1;
    return mk(
      `${a} and ${b} are both odd. Is their sum odd or even?`,
      "Even",
      ["Odd", "Neither", "Cannot tell"],
      [
        `${a} + ${b} = ${a + b}.`,
        `${a + b} ends in ${(a + b) % 10}, so it is even. Odd + odd is always even: the two left-over ones make a pair.`,
      ],
      () => "Both",
    );
  };

// ---------------- Column addition and subtraction ----------------

function colBoard(nums: number[], op: "+" | "−", ans: number, carryByPlace?: number[]): BoardWorking {
  const len = Math.max(...nums.map((n) => String(n).length), String(ans).length);
  const headers = ["", ...COLS.slice(COLS.length - len)];
  const cells = (n: number) => digitsOf(n, len).map((d) => d.trim());
  const rows: BoardRow[] = [];
  if (carryByPlace && carryByPlace.some((x) => x > 0))
    rows.push({ c: ["carry", ...Array.from({ length: len }, (_, j) => String(carryByPlace[len - 1 - j] || ""))] });
  nums.forEach((n, i) => rows.push({ c: [i === nums.length - 1 ? op : "", ...cells(n)] }));
  rows.push({ c: ["", ...cells(ans)], line: true, answer: true });
  return {
    kind: "table",
    layout: "place",
    headers,
    rows,
    note:
      op === "+"
        ? "Add each column from the right, carrying tens to the next column."
        : "Subtract each column from the right, borrowing from the next column when the top digit is smaller.",
  };
}

/** Column-by-column steps for adding several numbers. */
function addSteps(nums: number[]): { steps: string[]; carries: number[] } {
  const len = Math.max(...nums.map((n) => String(n).length));
  const steps: string[] = [];
  const carries: number[] = [];
  let carry = 0;
  for (let p = 0; p < len || carry; p++) {
    const ds = nums.map((n) => Math.floor(n / 10 ** p) % 10);
    if (p >= len) break;
    const s = ds.reduce((a, b) => a + b, 0) + carry;
    const name = PLACE[p];
    steps.push(
      `${name.charAt(0).toUpperCase() + name.slice(1)}: ${ds.join(" + ")}${carry ? ` + ${carry} carried` : ""} = ${s}.${s > 9 && p < len - 1 ? ` Write ${s % 10}, carry ${Math.floor(s / 10)}.` : ""}`,
    );
    carry = p < len - 1 ? Math.floor(s / 10) : 0;
    if (carry) carries[p + 1] = carry;
  }
  return { steps, carries };
}

/** Add numbers with the given digit counts; carry decides whether renaming happens. */
export const columnAdd =
  (sizes: readonly number[], carry: boolean | "any", story: boolean | "always" = true): Maker =>
  (rng) => {
    const draw = () => sizes.map((d) => rng.int(10 ** (d - 1), 10 ** d - 1));
    let nums = draw();
    const hasCarry = (xs: number[]) => {
      for (let p = 0; p < 7; p++) if (xs.reduce((a, n) => a + (Math.floor(n / 10 ** p) % 10), 0) > 9) return true;
      return false;
    };
    for (let t = 0; t < 60 && carry !== "any" && hasCarry(nums) !== carry; t++) nums = draw();
    if (carry === false && hasCarry(nums)) nums = sizes.map((d, i) => Number("1".repeat(d)) * (i + 1)); // safe fallback: 11 + 22, 111 + 222
    const sum = nums.reduce((a, b) => a + b, 0);
    const { steps, carries } = addSteps(nums);
    const ctx = story === "always" || (story && rng.next() < 0.4);
    const who = rng.pick(PEOPLE);
    const thing = rng.pick(["oranges", "eggs", "pencils", "sweets", "exercise books"]);
    const prompt = ctx
      ? nums.length === 2
        ? `${who} sold ${c(nums[0])} ${thing} on Monday and ${c(nums[1])} on Tuesday. How many ${thing} is that altogether?`
        : `A shop sold ${nums
            .map(c)
            .join(", ")
            .replace(/, ([^,]*)$/, " and $1")} ${thing} on three days. What is the total?`
      : `Add: ${nums.map(c).join(" + ")}`;
    let noCarry = 0;
    for (let p = 0; p < 7; p++)
      noCarry += (nums.reduce((x, m) => x + (Math.floor(m / 10 ** p) % 10), 0) % 10) * 10 ** p;
    return {
      ...mk(
        prompt,
        c(sum),
        [c(noCarry), c(sum + 10), c(sum - 1), c(sum + 100)].filter((v) => v !== c(sum)),
        [...steps, `${nums.map(c).join(" + ")} = ${c(sum)}.`],
        (k) => c(sum + k * 11),
        ctx
          ? "'Altogether', 'total' and 'sum' all mean add."
          : "Line the numbers up by place: units under units, tens under tens.",
      ),
      board: colBoard(nums, "+", sum, carries),
    };
  };

/** Subtract a smaller number; borrow decides whether regrouping happens. */
export const columnSub =
  (topDigits: number, bottomDigits: number, borrow: boolean | "any", story: boolean | "always" = true): Maker =>
  (rng) => {
    const needs = (a: number, b: number) => {
      for (let p = 0; p < 7; p++) if (Math.floor(a / 10 ** p) % 10 < Math.floor(b / 10 ** p) % 10) return true;
      return false;
    };
    let a = 0;
    let b = 0;
    for (let t = 0; t < 80; t++) {
      a = rng.int(10 ** (topDigits - 1), 10 ** topDigits - 1);
      b = rng.int(10 ** (bottomDigits - 1), Math.min(a - 1, 10 ** bottomDigits - 1));
      if (b < 1) continue;
      if (borrow === "any" || needs(a, b) === borrow) break;
    }
    if (borrow === false && needs(a, b)) {
      a = Number("9".repeat(topDigits)) - 1;
      b = Number("4".repeat(bottomDigits));
    }
    const d = a - b;
    const steps: string[] = [];
    let br = 0;
    const len = String(a).length;
    for (let p = 0; p < len; p++) {
      const top = (Math.floor(a / 10 ** p) % 10) - br;
      const bot = Math.floor(b / 10 ** p) % 10;
      const name = PLACE[p].charAt(0).toUpperCase() + PLACE[p].slice(1);
      if (p >= String(b).length && br === 0) {
        steps.push(`${name}: bring down ${top}.`);
        continue;
      }
      const lent = br ? `${top + 1} became ${top} after lending 1; ` : "";
      if (top < bot) {
        steps.push(
          `${name}: ${lent}${top} is less than ${bot}, so borrow 1 from the next place: ${top + 10} − ${bot} = ${top + 10 - bot}.`,
        );
        br = 1;
      } else {
        steps.push(`${name}: ${lent}${top} − ${bot} = ${top - bot}.`);
        br = 0;
      }
    }
    // the common mistake: take the smaller digit from the bigger in every column
    let wrong = 0;
    for (let p = 0; p < len; p++)
      wrong += Math.abs((Math.floor(a / 10 ** p) % 10) - (Math.floor(b / 10 ** p) % 10)) * 10 ** p;
    const ctx = story === "always" || (story && rng.next() < 0.4);
    const prompt = ctx
      ? rng.pick([
          `A farmer had ${c(a)} yams. He sold ${c(b)}. How many yams are left?`,
          `A school has ${c(a)} pupils. ${c(b)} are boys. How many are girls?`,
          `What is the difference between ${c(a)} and ${c(b)}?`,
        ])
      : `Subtract: ${c(a)} − ${c(b)}`;
    return {
      ...mk(
        prompt,
        c(d),
        [c(wrong), c(a + b), c(d + 10), c(d - 1)].filter((v) => v !== c(d)),
        [...steps, `${c(a)} − ${c(b)} = ${c(d)}.`, `Check: ${c(d)} + ${c(b)} = ${c(a)}.`],
        (k) => c(d + k * 9),
        ctx
          ? "'Left', 'difference' and 'how many more' mean subtract."
          : "Always take the bottom digit from the top digit. Borrow when the top is smaller.",
      ),
      board: colBoard([a, b], "−", d),
    };
  };

/** Words that mean add / subtract / multiply / divide. */
export const opWords =
  (ops: readonly ("+" | "−" | "×" | "÷")[]): Maker =>
  (rng) => {
    const W: Record<string, string[]> = {
      "+": ["sum", "total", "altogether", "plus", "add"],
      "−": ["take away", "difference", "minus", "left", "remaining"],
      "×": ["times", "product", "groups of", "multiply"],
      "÷": ["share equally", "divide", "each gets", "quotient"],
    };
    const NAME: Record<string, string> = {
      "+": "Addition (+)",
      "−": "Subtraction (−)",
      "×": "Multiplication (×)",
      "÷": "Division (÷)",
    };
    const op = rng.pick(ops);
    const w = rng.pick(W[op]);
    const all = ["+", "−", "×", "÷"];
    return mk(
      `Which operation does the word "${w}" tell you to use?`,
      NAME[op],
      all.filter((x) => x !== op).map((x) => NAME[x]),
      [`"${w}" is a word for ${NAME[op].split(" ")[0].toLowerCase()}.`],
      () => "None",
    );
  };

// ---------------- Multiplication and division ----------------

/** Times-table facts within the given tables. */
export const timesTable =
  (tables: readonly number[], maxB = 12): Maker =>
  (rng) => {
    const a = rng.pick(tables);
    const b = rng.int(2, maxB);
    const p = a * b;
    if (rng.next() < 0.3)
      return mk(
        `${a} × □ = ${p}. What number goes in the box?`,
        String(b),
        [String(b + 1), String(b - 1), String(p - a)],
        [`Count in ${a}s until you reach ${p}: that is ${b} jumps.`, `${a} × ${b} = ${p}.`],
        (k) => String(b + k + 1),
      );
    return mk(
      `${a} × ${b} = ?`,
      String(p),
      [String(p + a), String(p - a), String(a + b)],
      [`${a} × ${b} means ${b} groups of ${a}.`, `${a} × ${b} = ${p}.`],
      (k) => String(p + k),
    );
  };

/** Multiplication as repeated addition. */
export const repeatedAdd =
  (maxA: number, maxB: number): Maker =>
  (rng) => {
    const a = rng.int(2, maxA);
    const b = rng.int(2, maxB);
    const e = rng.pick(THINGS);
    if (rng.next() < 0.5)
      return mk(
        `${Array.from({ length: b }, () => a).join(" + ")} is the same as:`,
        `${b} × ${a}`,
        [`${b} + ${a}`, `${a} × ${a}`, `${b} × ${a + 1}`],
        [`${a} is added ${b} times.`, `That is ${b} groups of ${a}: ${b} × ${a} = ${a * b}.`],
        (k) => `${b + k} × ${a}`,
      );
    return mk(
      `There are ${b} plates with ${a} ${NAMES[e]} on each. How many ${NAMES[e]} are there? ${Array.from({ length: Math.min(b, 4) }, () => `[${row(e, a)}]`).join(" ")}${b > 4 ? " …" : ""}`,
      String(a * b),
      [String(a + b), String(a * b + a), String(a * b - a)],
      [`${b} groups of ${a}: ${Array.from({ length: b }, () => a).join(" + ")} = ${a * b}.`, `${b} × ${a} = ${a * b}.`],
      (k) => String(a * b + k),
    );
  };

/** Long multiplication: digits of a × digits of b. */
export const longMultiply =
  (aDigits: number, bDigits: number, opts: { maxB?: number; story?: boolean | "always" } = {}): Maker =>
  (rng) => {
    const a = rng.int(10 ** (aDigits - 1), 10 ** aDigits - 1);
    const b = opts.maxB ? rng.int(2, opts.maxB) : rng.int(Math.max(2, 10 ** (bDigits - 1)), 10 ** bDigits - 1);
    const p = a * b;
    const bs = String(b).split("").reverse().map(Number);
    const steps =
      bs.length === 1
        ? [`Multiply each digit of ${c(a)} by ${b}, starting from the units and carrying.`, `${c(a)} × ${b} = ${c(p)}.`]
        : [
            ...bs.map((d, i) => `${c(a)} × ${d}${"0".repeat(i)} = ${c(a * d * 10 ** i)}.`),
            `Add the rows: ${bs.map((d, i) => c(a * d * 10 ** i)).join(" + ")} = ${c(p)}.`,
          ];
    const ctx = opts.story === "always" || (opts.story !== false && rng.next() < 0.35);
    const prompt = ctx
      ? rng.pick([
          `One crate holds ${c(a)} eggs. How many eggs are in ${b} crates?`,
          `A bus ticket costs ₦${c(a)}. How much do ${b} tickets cost?`,
          `A school bought ${b} cartons of chalk with ${c(a)} sticks in each. How many sticks is that?`,
        ])
      : `Multiply: ${c(a)} × ${c(b)}`;
    const money = prompt.includes("₦");
    const f = (x: number) => (money ? naira(x) : c(x));
    return mk(
      prompt,
      f(p),
      [f(p + a), f(p - a), f(a + b), f(p + 10)],
      steps,
      (k) => f(p + k * 7),
      "Multiply by the units digit first, then the tens digit (put a 0 at the end of that row).",
    );
  };

/** Division with or without remainder. */
export const divide =
  (aMax: number, bMax: number, remainder: boolean | "any", story: boolean | "always" = true): Maker =>
  (rng) => {
    const b = rng.int(2, bMax);
    let q = rng.int(2, Math.max(2, Math.floor(aMax / b)));
    const r = remainder === true ? rng.int(1, b - 1) : remainder === false ? 0 : rng.int(0, b - 1);
    if (q * b + r > aMax) q = Math.max(1, Math.floor((aMax - r) / b));
    const a = q * b + r;
    const ctx = story === "always" || (story && rng.next() < 0.45);
    const who = rng.pick(PEOPLE);
    const ans = r ? `${c(q)} remainder ${r}` : c(q);
    const prompt = ctx
      ? r
        ? `${who} packs ${c(a)} oranges into bags of ${b}. How many full bags are there, and how many oranges are left over?`
        : `${c(a)} sweets are shared equally among ${b} children. How many does each child get?`
      : `Divide: ${c(a)} ÷ ${b}`;
    return mk(
      prompt,
      ans,
      [
        r ? `${c(q + 1)} remainder ${r}` : c(q + 1),
        r ? `${c(q)} remainder ${b - r}` : c(q * 10),
        r ? c(q) : c(a - b),
        c(a * b),
      ],
      [
        `How many ${b}s are in ${c(a)}? ${b} × ${c(q)} = ${c(q * b)}.`,
        r ? `${c(a)} − ${c(q * b)} = ${r} left over.` : `Nothing is left over.`,
        `${c(a)} ÷ ${b} = ${ans}.`,
      ],
      (k) => c(q + k + 1),
      "Check: answer × divisor (+ remainder) should give the number you started with.",
    );
  };

/** Factors of a whole number. */
export const factorsMaker =
  (hi: number): Maker =>
  (rng) => {
    const n = rng.pick([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 60, 72, 84, 90, 96].filter((x) => x <= hi));
    const fs = Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
    if (rng.next() < 0.5) {
      const f = rng.pick(fs.filter((x) => x > 1 && x < n));
      const non = Array.from({ length: n }, (_, i) => i + 2).filter((d) => n % d !== 0 && d < n);
      return mk(
        `Which of these is a factor of ${n}?`,
        String(f),
        rng.shuffle(non).slice(0, 3).map(String),
        [`${n} ÷ ${f} = ${n / f} exactly, with nothing left over.`, `So ${f} is a factor of ${n}.`],
        (k) => String(n + k),
      );
    }
    const wrong = [...fs.slice(0, -1), n * 2];
    return mk(
      `List all the factors of ${n}.`,
      fs.join(", "),
      [fs.slice(1, -1).join(", "), wrong.join(", "), fs.filter((_, i) => i % 2 === 0).join(", ")],
      [
        `Find pairs that multiply to ${n}: ${fs
          .filter((d) => d * d <= n)
          .map((d) => `${d} × ${n / d}`)
          .join(", ")}.`,
        `Factors: ${fs.join(", ")}.`,
      ],
      (k) => [...fs, n + k].join(", "),
    );
  };

// ---------------- Fractions ----------------

/** Fraction of a collection: ½, ¼, ¾, ⅓ … of n things. */
export const fractionOfSet =
  (fracs: readonly [number, number][], maxGroup = 6): Maker =>
  (rng) => {
    const [n, d] = rng.pick(fracs);
    const each = rng.int(2, Math.max(2, maxGroup));
    const total = d * each;
    const ans = n * each;
    const e = rng.pick(THINGS);
    const name = NAMES[e];
    const NAME: Record<string, string> = {
      "1/2": "half",
      "1/4": "a quarter",
      "3/4": "three-quarters",
      "1/3": "a third",
      "2/3": "two-thirds",
    };
    const label = NAME[`${n}/${d}`] ?? `${n}/${d}`;
    return mk(
      `What is ${label} (${n}/${d}) of ${total} ${name}?${total <= 12 ? ` ${row(e, total)}` : ""}`,
      String(ans),
      [String(each), String(total - ans || total + 1), String(total + n), String(ans + 1)].filter(
        (v) => v !== String(ans),
      ),
      [
        `Share ${total} into ${d} equal groups: ${total} ÷ ${d} = ${each} in each group.`,
        n > 1 ? `Take ${n} groups: ${n} × ${each} = ${ans}.` : `One group is ${each}.`,
      ],
      (k) => String(ans + k + 1),
      "Divide by the bottom number, then multiply by the top number.",
    );
  };

/** Shaded part of a shape. */
export const fractionOfShape =
  (dens: readonly number[]): Maker =>
  (rng) => {
    const d = rng.pick(dens);
    const n = rng.int(1, d - 1);
    const pic = `${row("🟩", n)} ${row("⬜", d - n)}`;
    return mk(
      `A bar is cut into ${d} equal parts: ${pic}. What fraction is shaded green?`,
      `${n}/${d}`,
      [`${d - n}/${d}`, `${n}/${d - n}`, `${d}/${n}`],
      [
        `There are ${d} equal parts, so the bottom number is ${d}.`,
        `${n} part${n === 1 ? " is" : "s are"} shaded, so the top number is ${n}: ${n}/${d}.`,
      ],
      (k) => `${n}/${d + k}`,
    );
  };

/** Compare two fractions (same denominator, or unit fractions, or any). */
export const compareFractions =
  (mode: "same" | "unit" | "any", maxD = 12): Maker =>
  (rng) => {
    let a: [number, number];
    let b: [number, number];
    if (mode === "same") {
      const d = rng.int(3, maxD);
      const x = rng.int(1, d - 1);
      let y = rng.int(1, d - 1);
      if (y === x) y = x === 1 ? 2 : x - 1;
      a = [x, d];
      b = [y, d];
    } else if (mode === "unit") {
      const x = rng.int(2, maxD);
      let y = rng.int(2, maxD);
      if (y === x) y = x + 1;
      a = [1, x];
      b = [1, y];
    } else {
      const d1 = rng.int(2, maxD);
      const d2 = rng.int(2, maxD);
      a = [rng.int(1, d1 - 1), d1];
      b = [rng.int(1, d2 - 1), d2];
      if (a[0] * b[1] === b[0] * a[1]) b = [b[0], b[1] + 1];
    }
    const big = a[0] * b[1] > b[0] * a[1] ? a : b;
    const small = big === a ? b : a;
    const why =
      mode === "same"
        ? `The bottom numbers are the same, so the one with the bigger top number is bigger: ${big[0]} > ${small[0]}.`
        : mode === "unit"
          ? `Both have 1 on top. Cutting into fewer parts gives bigger pieces: ${big[1]} < ${small[1]}.`
          : `Cross-multiply: ${a[0]} × ${b[1]} = ${a[0] * b[1]} and ${b[0]} × ${a[1]} = ${b[0] * a[1]}.`;
    return mk(
      `Which is bigger: ${a[0]}/${a[1]} or ${b[0]}/${b[1]}?`,
      `${big[0]}/${big[1]}`,
      [`${small[0]}/${small[1]}`, "They are equal", "You cannot tell"],
      [why, `So ${big[0]}/${big[1]} is bigger.`],
      () => "Neither",
    );
  };

/** Equivalent fraction: fill the box. */
export const equivalentFraction =
  (maxD = 10): Maker =>
  (rng) => {
    const d = rng.int(2, maxD);
    const n = rng.int(1, d - 1);
    const k = rng.int(2, 6);
    const topBox = rng.next() < 0.5;
    return topBox
      ? mk(
          `Fill the box: ${n}/${d} = □/${d * k}`,
          String(n * k),
          [String(n + k), String(n), String(d * k - n)],
          [`${d} × ${k} = ${d * k}, so multiply the top by ${k} too.`, `${n} × ${k} = ${n * k}.`],
          (x) => String(n * k + x),
        )
      : mk(
          `Fill the box: ${n}/${d} = ${n * k}/□`,
          String(d * k),
          [String(d + k), String(d * k + 1), String(n * k + d)],
          [`${n} × ${k} = ${n * k}, so multiply the bottom by ${k} too.`, `${d} × ${k} = ${d * k}.`],
          (x) => String(d * k + x),
        );
  };

/** Add or subtract fractions. like = same denominators. */
export const addSubFractions =
  (like: boolean, mixed = false, maxD = 12, which: "+" | "−" | "both" = "both"): Maker =>
  (rng) => {
    const plus = which === "+" || (which === "both" && rng.next() < 0.6);
    let d1 = rng.int(3, maxD);
    let d2 = like ? d1 : rng.int(2, maxD);
    if (!like && d2 === d1) d2 = d1 === 2 ? 3 : d1 - 1;
    if (like) d2 = d1;
    let n1 = rng.int(1, d1 - 1);
    let n2 = rng.int(1, d2 - 1);
    let w1 = mixed ? rng.int(1, 4) : 0;
    let w2 = mixed ? rng.int(1, 3) : 0;
    let A = w1 * d1 + n1;
    let B = w2 * d2 + n2;
    if (!plus && A * d2 < B * d1) {
      [A, B, d1, d2, n1, n2, w1, w2] = [B, A, d2, d1, n2, n1, w2, w1];
    }
    if (!plus && A * d2 === B * d1) return addSubFractions(like, mixed, maxD, which)(rng);
    const L = (d1 * d2) / gcd(d1, d2);
    const num = plus ? (A * L) / d1 + (B * L) / d2 : (A * L) / d1 - (B * L) / d2;
    const show = (w: number, n: number, d: number) => (w ? `${w} ${n}/${d}` : `${n}/${d}`);
    const mixedAns = (p: number, q: number) => {
      const g = gcd(p, q);
      const [a, b] = [p / g, q / g];
      if (b === 1) return String(a);
      return a > b ? `${Math.floor(a / b)} ${a % b}/${b}` : `${a}/${b}`;
    };
    const ans = num === 0 ? "0" : mixedAns(num, L);
    const naive = `${plus ? n1 + n2 : Math.abs(n1 - n2)}/${like ? d1 : d1 + d2}`;
    const op = plus ? "+" : "−";
    return mk(
      `Work out: ${show(w1, n1, d1)} ${op} ${show(w2, n2, d2)}`,
      ans,
      [
        naive,
        mixedAns(num + 1, L),
        mixedAns(Math.abs(num - 1) || 2, L),
        `${plus ? n1 + n2 : n1 - n2}/${d1 + d2}`,
      ].filter((v) => v !== ans && !/^(0\/|-|−)/.test(v)),
      [
        ...(mixed ? [`Change to improper fractions: ${A}/${d1} ${op} ${B}/${d2}.`] : []),
        like
          ? `The bottom numbers are the same, so ${plus ? "add" : "subtract"} the top numbers: ${A} ${op} ${B} = ${num}.`
          : `L.C.M. of ${d1} and ${d2} is ${L}: ${(A * L) / d1}/${L} ${op} ${(B * L) / d2}/${L} = ${num}/${L}.`,
        `= ${ans}${ans !== `${num}/${L}` ? " (simplest form)" : ""}.`,
      ],
      (k) => `${num + k}/${L + k}`,
      like
        ? "Never add the bottom numbers. They name the size of the pieces."
        : "Change both fractions to the same bottom number (the L.C.M.) first.",
    );
  };

/** Proper, improper, mixed: identify and convert. */
export const fractionKinds: Maker = (rng) => {
  const d = rng.int(2, 9);
  const w = rng.int(1, 5);
  const n = rng.int(1, d - 1);
  const imp = w * d + n;
  const kind = rng.int(0, 2);
  if (kind === 0)
    return mk(
      `Change ${imp}/${d} to a mixed number.`,
      `${w} ${n}/${d}`,
      [`${n} ${w}/${d}`, `${w + 1} ${n}/${d}`, `${w} ${d}/${n}`],
      [`${imp} ÷ ${d} = ${w} remainder ${n}.`, `So ${imp}/${d} = ${w} ${n}/${d}.`],
      (k) => `${w} ${n}/${d + k}`,
    );
  if (kind === 1)
    return mk(
      `Change ${w} ${n}/${d} to an improper fraction.`,
      `${imp}/${d}`,
      [`${w + n}/${d}`, `${w * n + d}/${d}`, `${imp}/${w}`],
      [`${w} × ${d} = ${w * d}; ${w * d} + ${n} = ${imp}.`, `So ${w} ${n}/${d} = ${imp}/${d}.`],
      (k) => `${imp + k}/${d}`,
    );
  const pickKind = rng.int(0, 2);
  const items = [`${n}/${d}`, `${imp}/${d}`, `${w} ${n}/${d}`];
  const names = ["A proper fraction", "An improper fraction", "A mixed number"];
  return mk(
    `What is ${items[pickKind]}?`,
    names[pickKind],
    [...names.filter((_, i) => i !== pickKind), "A whole number"],
    [
      pickKind === 0
        ? `The top is smaller than the bottom: proper.`
        : pickKind === 1
          ? `The top is bigger than the bottom: improper.`
          : `A whole number with a fraction: mixed number.`,
    ],
    () => "A decimal",
  );
};

/** Reduce to lowest terms. */
export const lowestTerms: Maker = (rng) => {
  const d = rng.int(2, 9);
  let n = rng.int(1, d - 1);
  while (gcd(n, d) !== 1) n = rng.int(1, d - 1);
  const k = rng.int(2, 6);
  return mk(
    `Reduce ${n * k}/${d * k} to its lowest terms.`,
    `${n}/${d}`,
    [`${n * k}/${d}`, `${n}/${d * k}`, `${n + 1}/${d}`],
    [`Divide top and bottom by ${k} (their H.C.F.).`, `${n * k} ÷ ${k} = ${n}; ${d * k} ÷ ${k} = ${d}.`],
    (x) => `${n}/${d + x}`,
  );
};

/** Multiply or divide fractions. */
export const mulDivFractions =
  (div: boolean): Maker =>
  (rng) => {
    const d1 = rng.int(2, 9);
    const d2 = rng.int(2, 9);
    let n1 = rng.int(1, d1 + 3);
    let n2 = rng.int(1, d2 + 3);
    if (n1 === d1) n1 = d1 + 1;
    if (n2 === d2) n2 = d2 === 2 ? 1 : d2 - 1;
    const [p, q] = div ? [n1 * d2, d1 * n2] : [n1 * n2, d1 * d2];
    const ans = frac(p, q);
    return mk(
      `Work out: ${n1}/${d1} ${div ? "÷" : "×"} ${n2}/${d2}`,
      ans,
      [frac(div ? n1 * n2 : n1 * d2, div ? d1 * d2 : d1 * n2), frac(n1 + n2, d1 + d2), frac(p + 1, q)].filter(
        (v) => v !== ans,
      ),
      div
        ? [
            `Turn the second fraction upside down and multiply: ${n1}/${d1} × ${d2}/${n2}.`,
            `= ${p}/${q}${`${p}/${q}` === ans ? "" : ` = ${ans}`}.`,
          ]
        : [
            `Multiply tops and bottoms: (${n1} × ${n2})/(${d1} × ${d2}) = ${p}/${q}.`,
            ...(`${p}/${q}` === ans ? [] : [`Simplify: ${ans}.`]),
          ],
      (k) => frac(p + k, q),
      div ? "Keep, change, flip: keep the first, change ÷ to ×, flip the second." : undefined,
    );
  };

// ---------------- Decimals ----------------

const dec = (x: number, dp = 3) => String(Math.round(x * 10 ** dp) / 10 ** dp);
const dpOf = (x: number) => (dec(x).split(".")[1] ?? "").length;

/** Decimal add/subtract/multiply/divide. */
export const decimalOp =
  (op: "+" | "−" | "×" | "÷"): Maker =>
  (rng) => {
    const notTen = (n: number) => (n % 10 === 0 ? n + rng.int(1, 9) : n);
    const a = notTen(rng.int(11, 989)) / (rng.next() < 0.5 ? 10 : 100);
    const b = op === "×" || op === "÷" ? rng.int(2, 9) : notTen(rng.int(11, 89)) / (rng.next() < 0.5 ? 10 : 100);
    if (op === "÷") {
      const q = rng.int(11, 99) / 10;
      const A = Math.round(q * b * 100) / 100;
      return mk(
        `Work out: ${dec(A)} ÷ ${b}`,
        dec(q),
        [dec(q * 10), dec(q / 10), dec(q + 0.1)],
        [
          `Divide as with whole numbers, keeping the point in line.`,
          `${dec(A)} ÷ ${b} = ${dec(q)}.`,
          `Check: ${dec(q)} × ${b} = ${dec(A)}.`,
        ],
        (k) => dec(q + k / 10),
      );
    }
    const [x, y] = op === "−" && b > a ? [b, a] : [a, b];
    const r = op === "+" ? x + y : op === "−" ? x - y : x * y;
    return mk(
      `Work out: ${dec(x)} ${op} ${dec(y)}`,
      dec(r),
      [commas(dec(r * 10)), dec(r / 10), dec(r + (op === "×" ? y : 0.1))],
      op === "×"
        ? [
            `Multiply without the point: ${c(Math.round(x * 10 ** dpOf(x)))} × ${y} = ${c(Math.round(x * 10 ** dpOf(x)) * y)}.`,
            `Put back the decimal places: ${dec(r)}.`,
          ]
        : [`Line up the decimal points (fill gaps with 0).`, `${dec(x)} ${op} ${dec(y)} = ${dec(r)}.`],
      (k) => dec(r + k / 100),
      op === "×"
        ? "Count the decimal places in the question; the answer has the same number."
        : "Line up the decimal points before you add or subtract.",
    );
  };

/** Fraction ↔ decimal ↔ percentage. */
export const convertFDP =
  (which: ("f2d" | "d2f" | "f2p" | "d2p" | "p2f" | "p2d" | "t2d")[]): Maker =>
  (rng) => {
    const kind = rng.pick(which);
    const pairs: [number, number][] = [
      [1, 2],
      [1, 4],
      [3, 4],
      [1, 5],
      [2, 5],
      [3, 5],
      [4, 5],
      [1, 10],
      [3, 10],
      [7, 10],
      [9, 10],
      [1, 20],
      [3, 20],
      [7, 25],
      [1, 8],
      [3, 8],
    ];
    const [n, d] = rng.pick(pairs);
    const D = n / d;
    const P = Math.round(D * 1000) / 10;
    if (kind === "t2d") {
      const den = rng.pick([10, 100, 1000]);
      const num = rng.int(1, den - 1);
      const v = num / den;
      return mk(
        `Write ${num}/${den} as a decimal.`,
        dec(v),
        [dec(v * 10), dec(v / 10), String(num)],
        [
          `Dividing by ${den} moves the point ${String(den).length - 1} place${den === 10 ? "" : "s"} left.`,
          `${num}/${den} = ${dec(v)}.`,
        ],
        (k) => dec(v + k / den),
      );
    }
    if (kind === "f2d")
      return mk(
        `Write ${n}/${d} as a decimal.`,
        dec(D),
        [dec(n / (d + 1)), `${n}.${d}`, dec(D * 10)],
        [`${n} ÷ ${d} = ${dec(D)}.`],
        (k) => dec(D + k / 10),
      );
    if (kind === "d2f")
      return mk(
        `Write ${dec(D)} as a fraction in its lowest terms.`,
        `${n}/${d}`,
        [`${Math.round(D * 100)}/10`, `${n}/${d + 1}`, `${d}/${n}`],
        [
          `${dec(D)} = ${Math.round(D * 10 ** dpOf(D))}/${c(10 ** dpOf(D))}.`,
          ...(Math.round(D * 10 ** dpOf(D)) === n ? [] : [`Reduce: ${n}/${d}.`]),
        ],
        (k) => `${n}/${d + k}`,
      );
    if (kind === "f2p" || kind === "d2p") {
      const q = kind === "f2p" ? `${n}/${d}` : dec(D);
      return mk(
        `Write ${q} as a percentage.`,
        `${P}%`,
        [`${P / 10}%`, `${P * 10}%`, `${n + d}%`],
        [`Multiply by 100%: ${q} × 100% = ${P}%.`],
        (k) => `${P + k}%`,
      );
    }
    if (kind === "p2d")
      return mk(
        `Write ${P}% as a decimal.`,
        dec(D),
        [dec(D * 10), String(P), dec(D / 10)],
        [`Divide by 100: ${P} ÷ 100 = ${dec(D)}.`],
        (k) => dec(D + k / 100),
      );
    return mk(
      `Write ${P}% as a fraction in its lowest terms.`,
      `${n}/${d}`,
      [`${P}/10`, `${n}/${d * 10}`, `${d}/${n}`],
      [`${P}% = ${P}/100.`, `Reduce: ${n}/${d}.`],
      (k) => `${n}/${d + k}`,
    );
  };

/** Place value of decimal digits. */
export const decimalPlace: Maker = (rng) => {
  const ds = [rng.int(1, 9), rng.int(1, 9), rng.int(1, 9), rng.int(1, 9)];
  const n = `${ds[0]}${ds[1]}.${ds[2]}${ds[3]}`;
  const which = rng.int(2, 3);
  const name = which === 2 ? "tenths" : "hundredths";
  const v = ds[which] / (which === 2 ? 10 : 100);
  return mk(
    `What is the value of the digit in the ${name} place of ${n}?`,
    dec(v),
    [String(ds[which]), dec(v * 10), dec(v / 10)],
    [`After the point: tenths, then hundredths.`, `The ${name} digit is ${ds[which]}, worth ${dec(v)}.`],
    (k) => dec(v + k / 100),
  );
};

// ---------------- Rounding and estimation ----------------

const roundTo = (n: number, p: number) => Math.round(n / p) * p;
export const rounding =
  (places: readonly number[], lo: number, hi: number): Maker =>
  (rng) => {
    const p = rng.pick(places);
    const n = rng.int(Math.max(lo, p + 1), hi);
    const r = roundTo(n, p);
    const down = Math.floor(n / p) * p;
    const name = p === 10 ? "ten" : p === 100 ? "hundred" : p === 1000 ? "thousand" : c(p);
    const look = Math.floor((n % p) / (p / 10));
    return mk(
      `Round ${c(n)} to the nearest ${name}.`,
      c(r),
      [c(r === down ? down + p : down), c(n - (n % (p / 10 || 1))), c(r + p)].filter((v) => v !== c(r)),
      [
        `Look at the digit after the ${name}s place: ${look}.`,
        look >= 5
          ? `${look} is 5 or more, so round up to ${c(r)}.`
          : `${look} is less than 5, so round down to ${c(r)}.`,
      ],
      (k) => c(r + k * p),
    );
  };

export const estimate =
  (op: "+" | "−" | "×"): Maker =>
  (rng) => {
    const a = rng.int(op === "×" ? 11 : 110, op === "×" ? 99 : 999);
    const p = op === "×" ? 10 : 100;
    let b = rng.int(op === "×" ? 11 : 110, op === "×" ? 99 : Math.max(111, a - 1));
    if (op === "−" && roundTo(a, p) - roundTo(b, p) < p) b = Math.max(110, a - rng.int(2, 6) * p + rng.int(-30, 30));
    const ra = roundTo(a, p);
    const rb = roundTo(b, p);
    const est = op === "+" ? ra + rb : op === "−" ? ra - rb : ra * rb;
    const exact = op === "+" ? a + b : op === "−" ? a - b : a * b;
    return mk(
      `Estimate ${c(a)} ${op} ${c(b)} by rounding each number to the nearest ${p === 10 ? "ten" : "hundred"}.`,
      c(est),
      [c(exact), c(est + p), c(Math.abs(est - p))].filter((v) => v !== c(est)),
      [
        `${c(a)} ≈ ${c(ra)} and ${c(b)} ≈ ${c(rb)}.`,
        `${c(ra)} ${op} ${c(rb)} = ${c(est)}. (Exact answer: ${c(exact)}.)`,
      ],
      (k) => c(est + k * p * 2),
    );
  };

// ---------------- Open sentences ----------------

export const openSentence =
  (ops: readonly ("+" | "−" | "×" | "÷")[], max: number): Maker =>
  (rng) => {
    const op = rng.pick(ops);
    let a: number;
    let b: number;
    let r: number;
    if (op === "×" || op === "÷") {
      a = rng.int(2, Math.min(12, max));
      b = rng.int(2, Math.min(12, Math.floor(max / a) || 2));
      r = a * b;
    } else {
      a = rng.int(2, max);
      b = rng.int(1, max);
      r = a + b;
    }
    const pos = rng.int(0, 1);
    let text: string;
    let ans: number;
    let steps: string[];
    if (op === "+") {
      text = pos ? `□ + ${b} = ${r}` : `${a} + □ = ${r}`;
      ans = pos ? a : b;
      steps = [`Use the opposite operation: ${r} − ${pos ? b : a} = ${ans}.`];
    } else if (op === "−") {
      text = pos ? `□ − ${b} = ${a}` : `${r} − □ = ${a}`;
      ans = pos ? r : b;
      steps = pos ? [`Add back: ${a} + ${b} = ${r}.`] : [`${r} − ${a} = ${b}.`];
    } else if (op === "×") {
      text = pos ? `□ × ${b} = ${r}` : `${a} × □ = ${r}`;
      ans = pos ? a : b;
      steps = [`Use division: ${r} ÷ ${pos ? b : a} = ${ans}.`];
    } else {
      text = pos ? `□ ÷ ${b} = ${a}` : `${r} ÷ □ = ${a}`;
      ans = pos ? r : b;
      steps = pos ? [`Multiply back: ${a} × ${b} = ${r}.`] : [`${r} ÷ ${a} = ${b}.`];
    }
    return mk(
      `Find the missing number: ${text}`,
      c(ans),
      [c(ans + 1), c(r + (pos ? b : a)), c(Math.abs(ans - 1) || 2)],
      [...steps, `□ = ${c(ans)}. Check by putting it back in the box.`],
      (k) => c(ans + k + 2),
      "Undo the operation: + and − undo each other; × and ÷ undo each other.",
    );
  };

// ---------------- Money ----------------

export const nairaKobo =
  (maxN: number): Maker =>
  (rng) => {
    if (rng.next() < 0.5) {
      const n = rng.int(1, maxN);
      return mk(
        `How many kobo are in ₦${n}?`,
        `${c(n * 100)}k`,
        [`${n * 10}k`, `${n}k`, `${c(n * 1000)}k`],
        [`₦1 = 100k.`, `₦${n} = ${n} × 100 = ${c(n * 100)}k.`],
        (k) => `${c(n * 100 + k * 10)}k`,
      );
    }
    const n = rng.int(1, maxN);
    const extra = rng.next() < 0.5 ? rng.int(1, 9) * 10 : 0;
    const k = n * 100 + extra;
    const ans = extra ? `₦${n}.${String(extra).padStart(2, "0")}` : `₦${n}`;
    return mk(
      `Change ${c(k)}k to naira.`,
      ans,
      [`₦${c(k)}`, `₦${k / 10}`, `₦${n + 1}`],
      [`100k = ₦1, so divide by 100.`, `${c(k)}k = ${ans}.`],
      (x) => `₦${n + x + 1}`,
    );
  };

/** Shopping: total of items and change from a note. */
export const shopping =
  (maxPrice: number, notes: readonly number[]): Maker =>
  (rng) => {
    const goods = [
      "a biscuit",
      "a pen",
      "an exercise book",
      "a loaf of bread",
      "a bottle of water",
      "a pencil",
      "a ruler",
      "a bag of sachet water",
    ];
    const note = rng.pick(notes);
    const items = rng.shuffle(goods).slice(0, rng.int(1, 2));
    const prices = items.map(
      () => rng.int(1, Math.max(2, Math.floor(Math.min(maxPrice, note / items.length) / 5))) * 5,
    );
    const total = prices.reduce((a, b) => a + b, 0);
    if (total >= note) prices[0] = Math.max(5, note - 5 - (total - prices[0]));
    const t = prices.reduce((a, b) => a + b, 0);
    const ch = note - t;
    const list = items.map((it, i) => `${it} for ${naira(prices[i])}`).join(" and ");
    return mk(
      `Bola buys ${list}. She pays with a ${naira(note)} note. How much change does she get?`,
      naira(ch),
      [naira(t), naira(ch + 10), naira(note + t), naira(Math.abs(ch - 5))].filter((v) => v !== naira(ch)),
      [
        ...(items.length > 1 ? [`Total cost: ${prices.map(naira).join(" + ")} = ${naira(t)}.`] : []),
        `Change = ${naira(note)} − ${naira(t)} = ${naira(ch)}.`,
      ],
      (k) => naira(ch + k * 5),
      "Change = money paid − cost.",
    );
  };

export const moneyMulDiv =
  (maxPrice: number, maxQty: number): Maker =>
  (rng) => {
    const price = rng.int(2, Math.max(2, Math.floor(maxPrice / 5))) * 5;
    const q = rng.int(2, maxQty);
    if (rng.next() < 0.5)
      return mk(
        `One mango costs ${naira(price)}. How much do ${q} mangoes cost?`,
        naira(price * q),
        [naira(price + q), naira(price * (q + 1)), naira(price * q + 10)],
        [`${naira(price)} × ${q} = ${naira(price * q)}.`],
        (k) => naira(price * q + k * 5),
      );
    return mk(
      `${q} children share ${naira(price * q)} equally. How much does each child get?`,
      naira(price),
      [naira(price * q - q), naira(price + 5), naira(price * 2)],
      [`${naira(price * q)} ÷ ${q} = ${naira(price)}.`],
      (k) => naira(price + k * 5),
    );
  };

export const profitLoss =
  (maxCost: number): Maker =>
  (rng) => {
    const cp = rng.int(4, Math.max(5, Math.floor(maxCost / 10))) * 10;
    const diff = rng.int(1, Math.max(2, Math.floor(cp / 40))) * 10;
    const gain = rng.next() < 0.6;
    const sp = gain ? cp + diff : cp - diff;
    const pct = rng.next() < 0.4 && maxCost >= 500;
    if (pct) {
      const p = Math.round((diff / cp) * 1000) / 10;
      return mk(
        `A trader buys a bag for ${naira(cp)} and sells it for ${naira(sp)}. Find the ${gain ? "profit" : "loss"} per cent.`,
        `${p}%`,
        [`${Math.round((diff / sp) * 1000) / 10}%`, `${diff}%`, `${p + 5}%`],
        [
          `${gain ? "Profit" : "Loss"} = ${naira(Math.max(cp, sp))} − ${naira(Math.min(cp, sp))} = ${naira(diff)}.`,
          `${gain ? "Profit" : "Loss"} % = ${c(diff)}/${c(cp)} × 100% = ${p}%.`,
        ],
        (k) => `${p + k}%`,
        "Always divide by the cost price.",
      );
    }
    return mk(
      `A trader buys a bag for ${naira(cp)} and sells it for ${naira(sp)}. What is the ${gain ? "profit" : "loss"}?`,
      naira(diff),
      [naira(cp + sp), naira(sp), naira(diff + 10)],
      [
        `${gain ? "Selling price is more than cost price, so it is a profit" : "Selling price is less than cost price, so it is a loss"}.`,
        `${naira(Math.max(cp, sp))} − ${naira(Math.min(cp, sp))} = ${naira(diff)}.`,
      ],
      (k) => naira(diff + k * 5),
    );
  };

export const simpleInterest: Maker = (rng) => {
  const P = rng.int(2, 50) * 1000;
  const R = rng.int(2, 15);
  const T = rng.int(1, 5);
  const I = (P * R * T) / 100;
  return mk(
    `Find the simple interest on ${naira(P)} at ${R}% per annum for ${T} year${T === 1 ? "" : "s"}.`,
    naira(I),
    [naira((P * R) / 100), naira(P + I), naira(I * 10)].filter((v) => v !== naira(I)),
    [`I = P × R × T ÷ 100.`, `I = ${c(P)} × ${R} × ${T} ÷ 100 = ${naira(I)}.`],
    (k) => naira(I + k * 50),
    "Simple interest: I = PRT/100.",
  );
};

export const discountCommission: Maker = (rng) => {
  const price = rng.int(5, 80) * 100;
  const r = rng.pick([5, 10, 15, 20, 25]);
  const amt = (price * r) / 100;
  if (rng.next() < 0.5)
    return mk(
      `A shirt marked ${naira(price)} is sold at a discount of ${r}%. What is the selling price?`,
      naira(price - amt),
      [naira(amt), naira(price + amt), naira(price - r)],
      [
        `Discount = ${r}% of ${naira(price)} = ${naira(amt)}.`,
        `Selling price = ${naira(price)} − ${naira(amt)} = ${naira(price - amt)}.`,
      ],
      (k) => naira(price - amt + k * 50),
    );
  return mk(
    `An agent sells goods worth ${naira(price * 10)} and is paid ${r}% commission. How much does the agent get?`,
    naira(amt * 10),
    [naira(amt), naira(price * 10 - amt * 10), naira(amt * 100)],
    [`Commission = ${r}/100 × ${naira(price * 10)} = ${naira(amt * 10)}.`],
    (k) => naira(amt * 10 + k * 100),
  );
};

// ---------------- Measurement ----------------

/** Convert between units: [big name, small name, factor]. */
export const convertUnits =
  (pairs: readonly [string, string, number][], maxBig = 9): Maker =>
  (rng) => {
    const [big, small, f] = rng.pick(pairs);
    if (rng.next() < 0.5) {
      const n = rng.int(1, maxBig);
      const half = rng.next() < 0.3 && f % 2 === 0;
      const x = half ? n + 0.5 : n;
      const ans = x * f;
      return mk(
        `How many ${small} are in ${x} ${big}?`,
        `${c(ans)} ${small}`,
        [`${c(ans / 10)} ${small}`, `${c(ans * 10)} ${small}`, `${c(n + f)} ${small}`],
        [`1 ${big.replace(/s$/, "")} = ${c(f)} ${small}.`, `${x} × ${c(f)} = ${c(ans)} ${small}.`],
        (k) => `${c(ans + k * f)} ${small}`,
      );
    }
    const n = rng.int(1, maxBig) * f + (rng.next() < 0.5 ? (f >= 10 ? rng.int(1, f - 1) : 0) : 0);
    const whole = Math.floor(n / f);
    const rest = n % f;
    const ans = rest ? `${whole} ${big} ${rest} ${small}` : `${whole} ${big}`;
    return mk(
      `Change ${c(n)} ${small} to ${big}${rest ? ` and ${small}` : ""}.`,
      ans,
      [
        rest ? `${whole} ${big} ${c(rest * 10)} ${small}` : `${whole * 10} ${big}`,
        `${whole + 1} ${big}${rest ? ` ${rest} ${small}` : ""}`,
        `${c(n)} ${big}`,
      ],
      [
        `${c(f)} ${small} = 1 ${big.replace(/s$/, "")}.`,
        `${c(n)} ÷ ${c(f)} = ${whole}${rest ? ` remainder ${rest}` : ""}, so ${ans}.`,
      ],
      (k) => `${whole + k + 1} ${big}`,
    );
  };

/** Add or subtract two measures in big + small units. */
export const measureAddSub =
  (big: string, small: string, f: number, maxBig: number): Maker =>
  (rng) => {
    const plus = rng.next() < 0.5;
    let a = rng.int(1, maxBig) * f + rng.int(1, f - 1);
    let b = rng.int(1, maxBig) * f + rng.int(1, f - 1);
    if (!plus && b > a) [a, b] = [b, a];
    const r = plus ? a + b : a - b;
    const one = big.replace(/s$/, "");
    const B = (n: number) => `${c(n)} ${n === 1 ? one : big}`;
    const fmt = (x: number) => (x % f ? `${B(Math.floor(x / f))} ${c(x % f)} ${small}` : B(x / f));
    return mk(
      `Work out: ${fmt(a)} ${plus ? "+" : "−"} ${fmt(b)}`,
      fmt(r),
      [
        `${B(Math.floor(r / f) + (plus ? -1 : 1))} ${c((r % f) + (plus ? f : 0))} ${small}`,
        fmt(r + f),
        fmt(r + 1),
      ].filter((v) => v !== fmt(r)),
      [
        plus
          ? `Add the ${small}: ${a % f} + ${b % f} = ${c((a % f) + (b % f))}${(a % f) + (b % f) >= f ? `, which is 1 ${one} ${(a % f) + (b % f) - f} ${small}; carry the 1 ${one}` : ""}. Then add the ${big}.`
          : a % f < b % f
            ? `The ${small}: ${a % f} is less than ${b % f}, so exchange 1 ${one} for ${c(f)} ${small}: ${c((a % f) + f)} − ${b % f} = ${(a % f) + f - (b % f)} ${small}. Then subtract the ${big} (one fewer).`
            : `The ${small}: ${a % f} − ${b % f} = ${(a % f) - (b % f)}. Then subtract the ${big}.`,
        `Answer: ${fmt(r)}.`,
      ],
      (k) => fmt(r + k * 2),
    );
  };

/** Clock times: hour, half past, quarter past/to, minutes. */
export const clockMaker =
  (level: "hour" | "half" | "quarter" | "minutes"): Maker =>
  (rng) => {
    const h = rng.int(1, 12);
    const minsChoices =
      level === "hour"
        ? [0]
        : level === "half"
          ? [0, 30]
          : level === "quarter"
            ? [0, 15, 30, 45]
            : [5, 10, 20, 25, 35, 40, 50, 55, 15, 45];
    const m = rng.pick(minsChoices);
    const say = (H: number, M: number) =>
      M === 0
        ? `${H} o'clock`
        : M === 30
          ? `half past ${H}`
          : M === 15
            ? `quarter past ${H}`
            : M === 45
              ? `quarter to ${(H % 12) + 1}`
              : M < 30
                ? `${M} minutes past ${H}`
                : `${60 - M} minutes to ${(H % 12) + 1}`;
    const digital = `${h}:${String(m).padStart(2, "0")}`;
    if (rng.next() < 0.5)
      return mk(
        `The short hand is ${m === 0 ? "on" : "just after"} ${h} and the long hand is on ${m === 0 ? 12 : m / 5}. What time is it?`,
        say(h, m),
        [
          say(m === 0 ? (h % 12) + 1 : h, m === 0 ? 0 : 60 - m || 30),
          say(h, m === 30 ? 0 : 30),
          say((h + 10) % 12 || 12, m),
        ].filter((v) => v !== say(h, m)),
        [
          `The long hand on ${m === 0 ? 12 : m / 5} means ${m} minutes past.`,
          `The short hand gives the hour: ${say(h, m)}.`,
        ],
        (k) => say(((h + k) % 12) + 1, m),
        "Short hand = hours. Long hand = minutes (each number is 5 minutes).",
      );
    return mk(
      `A digital clock shows ${digital}. How do we say this time?`,
      say(h, m),
      [say(h, (m + 30) % 60), say((h % 12) + 1, m), say(h, (m + 15) % 60)].filter((v) => v !== say(h, m)),
      [
        m === 0 ? `${digital} means exactly ${h} o'clock.` : `${digital} means ${m} minutes after ${h} o'clock.`,
        `We say ${say(h, m)}.`,
      ],
      (k) => say(((h + k) % 12) + 1, m),
    );
  };

/** Duration between two times, or a time after a duration. */
export const durationMaker: Maker = (rng) => {
  const h = rng.int(6, 15);
  const m = rng.pick([0, 15, 30, 45]);
  const dh = rng.int(1, 4);
  const dm = rng.pick([0, 15, 30, 45]);
  const end = h * 60 + m + dh * 60 + dm;
  const fmt = (t: number) => `${Math.floor(t / 60) % 24}:${String(t % 60).padStart(2, "0")}`;
  const hm = (H: number, M: number) => (M ? `${H} h ${M} min` : pl(H, "hours"));
  const dur = hm(dh, dm);
  if (rng.next() < 0.5)
    return mk(
      `A lesson starts at ${fmt(h * 60 + m)} and ends at ${fmt(end)}. How long is it?`,
      dur,
      [hm(dh + 1, dm), hm(dh, (dm + 30) % 60), hm(dh, dm + 5)].filter((v) => v !== dur),
      [
        `From ${fmt(h * 60 + m)} count on ${dh} hour${dh === 1 ? "" : "s"} to ${fmt(h * 60 + m + dh * 60)}${dm ? `, then ${dm} minutes more to ${fmt(end)}` : ""}.`,
        `Time taken: ${dur}.`,
      ],
      (k) => hm(dh + k + 1, dm),
    );
  return mk(
    `A bus leaves at ${fmt(h * 60 + m)}. The journey takes ${dur}. When does it arrive?`,
    fmt(end),
    [fmt(end + 60), fmt(end - 30), fmt(h * 60 + m + dh * 60)].filter((v) => v !== fmt(end)),
    [
      `${fmt(h * 60 + m)} + ${dh} h = ${fmt(h * 60 + m + dh * 60)}.`,
      `${dm ? `+ ${dm} min = ${fmt(end)}.` : `Arrives at ${fmt(end)}.`}`,
    ],
    (k) => fmt(end + k * 15),
  );
};

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const MDAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export const calendarMaker: Maker = (rng) => {
  const kind = rng.int(0, 2);
  if (kind === 0) {
    const d = rng.int(0, 6);
    const k = rng.int(1, 10);
    const ans = DAYS[(d + k) % 7];
    return mk(
      `Today is ${DAYS[d]}. What day will it be in ${k} day${k === 1 ? "" : "s"}?`,
      ans,
      DAYS.filter((x) => x !== ans).slice(0, 3),
      [`Count on ${k} from ${DAYS[d]}${k >= 7 ? ` (7 days later is ${DAYS[d]} again)` : ""}.`, `It will be ${ans}.`],
      () => "Sunday",
    );
  }
  if (kind === 1) {
    const m = rng.int(0, 11);
    const ans = `${MDAYS[m]}${m === 1 ? " (29 in a leap year)" : ""}`;
    return mk(
      `How many days are in ${MONTHS[m]}?`,
      ans,
      ["31", "30", "28", "29"].filter((x) => !ans.startsWith(x)).slice(0, 3),
      [
        `Thirty days have September, April, June and November; February has 28 (29 in a leap year); all the rest have 31.`,
      ],
      () => "32",
    );
  }
  {
    const m = rng.int(0, 11);
    const k = rng.int(1, 5);
    const ans = MONTHS[(m + k) % 12];
    return mk(
      `Which month comes ${k} month${k === 1 ? "" : "s"} after ${MONTHS[m]}?`,
      ans,
      MONTHS.filter((x) => x !== ans).slice(m % 4, (m % 4) + 3),
      [`Count on ${k} from ${MONTHS[m]}: ${Array.from({ length: k }, (_, i) => MONTHS[(m + i + 1) % 12]).join(", ")}.`],
      () => "December",
    );
  }
};

/** Weeks and days, with a safe version of the last calendar kind. */
export const weeksDays: Maker = (rng) => {
  const n = rng.int(8, 40);
  const w = Math.floor(n / 7);
  const d = n % 7;
  const wd = (W: number, D: number) => (D ? `${pl(W, "weeks")} ${pl(D, "days")}` : pl(W, "weeks"));
  const ans = wd(w, d);
  return mk(
    `How many weeks and days are in ${n} days?`,
    ans,
    [wd(w + 1, d), wd(w, d + 1), wd(Math.floor(n / 10), n % 10)].filter((v) => v !== ans),
    [`1 week = 7 days.`, `${n} ÷ 7 = ${w} remainder ${d}: ${ans}.`],
    (k) => wd(w + k, d),
  );
};

// ---------------- Shapes ----------------

export const perimeterMaker =
  (shapes: readonly ("square" | "rectangle" | "triangle" | "regular")[], maxSide: number, unit = "cm"): Maker =>
  (rng) => {
    const s = rng.pick(shapes);
    if (s === "square") {
      const a = rng.int(2, maxSide);
      return mk(
        `Find the perimeter of a square of side ${a} ${unit}.`,
        `${4 * a} ${unit}`,
        [`${a * a} ${unit}`, `${2 * a} ${unit}`, `${a + 4} ${unit}`],
        [`A square has 4 equal sides.`, `Perimeter = 4 × ${a} = ${4 * a} ${unit}.`],
        (k) => `${4 * a + k} ${unit}`,
      );
    }
    if (s === "rectangle") {
      const l = rng.int(3, maxSide);
      const b = rng.int(2, l - 1 || 2);
      return mk(
        `A rectangle is ${l} ${unit} long and ${b} ${unit} wide. Find its perimeter.`,
        `${2 * (l + b)} ${unit}`,
        [`${l * b} ${unit}`, `${l + b} ${unit}`, `${2 * l + b} ${unit}`],
        [`Perimeter = 2 × (length + width).`, `= 2 × (${l} + ${b}) = ${2 * (l + b)} ${unit}.`],
        (k) => `${2 * (l + b) + k} ${unit}`,
      );
    }
    if (s === "triangle") {
      const a = rng.int(3, maxSide);
      const b = rng.int(3, maxSide);
      const cc = rng.int(Math.abs(a - b) + 1, a + b - 1);
      return mk(
        `A triangle has sides ${a} ${unit}, ${b} ${unit} and ${cc} ${unit}. Find its perimeter.`,
        `${a + b + cc} ${unit}`,
        [`${a * b} ${unit}`, `${a + b} ${unit}`, `${a + b + cc + 1} ${unit}`],
        [`Add all three sides: ${a} + ${b} + ${cc} = ${a + b + cc} ${unit}.`],
        (k) => `${a + b + cc + k} ${unit}`,
      );
    }
    const sides = rng.int(5, 8);
    const NAME: Record<number, string> = { 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon" };
    const a = rng.int(2, maxSide);
    return mk(
      `A regular ${NAME[sides]} has sides of ${a} ${unit}. Find its perimeter.`,
      `${sides * a} ${unit}`,
      [`${(sides - 1) * a} ${unit}`, `${a * a} ${unit}`, `${sides + a} ${unit}`],
      [`A regular ${NAME[sides]} has ${sides} equal sides.`, `Perimeter = ${sides} × ${a} = ${sides * a} ${unit}.`],
      (k) => `${sides * a + k} ${unit}`,
    );
  };

export const areaMaker =
  (shapes: readonly ("square" | "rectangle" | "triangle" | "grid")[], maxSide: number, unit = "cm"): Maker =>
  (rng) => {
    const s = rng.pick(shapes);
    const u2 = `${unit}²`;
    if (s === "grid") {
      const r = rng.int(2, 4);
      const cc = rng.int(2, 6);
      const grid = Array.from({ length: r }, () => row("🟦", cc)).join(" / ");
      return mk(
        `Each 🟦 is 1 square unit. What is the area of this shape? ${grid}`,
        `${r * cc} square units`,
        [`${2 * (r + cc)} square units`, `${r + cc} square units`, `${r * cc + 1} square units`],
        [`Count the squares: ${r} rows of ${cc}.`, `${r} × ${cc} = ${r * cc} square units.`],
        (k) => `${r * cc + k + 1} square units`,
      );
    }
    if (s === "square") {
      const a = rng.int(2, maxSide);
      return mk(
        `Find the area of a square of side ${a} ${unit}.`,
        `${a * a} ${u2}`,
        [`${4 * a} ${u2}`, `${2 * a} ${u2}`, `${a * a + a} ${u2}`],
        [`Area = side × side.`, `= ${a} × ${a} = ${a * a} ${u2}.`],
        (k) => `${a * a + k} ${u2}`,
      );
    }
    if (s === "rectangle") {
      const l = rng.int(3, maxSide);
      const b = rng.int(2, l);
      return mk(
        `A rectangle is ${l} ${unit} by ${b} ${unit}. Find its area.`,
        `${l * b} ${u2}`,
        [`${2 * (l + b)} ${u2}`, `${l + b} ${u2}`, `${l * b + b} ${u2}`],
        [`Area = length × width.`, `= ${l} × ${b} = ${l * b} ${u2}.`],
        (k) => `${l * b + k} ${u2}`,
      );
    }
    const b = rng.int(2, maxSide) * 2;
    const h = rng.int(2, maxSide);
    return mk(
      `A right-angled triangle has base ${b} ${unit} and height ${h} ${unit}. Find its area.`,
      `${(b * h) / 2} ${u2}`,
      [`${b * h} ${u2}`, `${b + h} ${u2}`, `${(b * h) / 2 + h} ${u2}`],
      [`Area = ½ × base × height.`, `= ½ × ${b} × ${h} = ${(b * h) / 2} ${u2}.`],
      (k) => `${(b * h) / 2 + k} ${u2}`,
      "A triangle is half of a rectangle.",
    );
  };

// ---------------- Data ----------------

/** Pictogram or tally reading with key. */
export const pictogramMaker =
  (key = 1): Maker =>
  (rng) => {
    const start = rng.int(0, 1);
    const cats: [string, string][] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
      .slice(start, start + 4)
      .map((d) => [d, "🚌"]);
    const counts = cats.map(() => rng.int(1, 8));
    const chart = cats.map(([d, e], i) => `${d}: ${row(e, counts[i])}`).join("; ");
    const keyText = key === 1 ? "each 🚌 stands for 1 bus" : `each 🚌 stands for ${key} buses`;
    const kind = rng.int(0, 2);
    const i = rng.int(0, 3);
    const j = (i + 1 + rng.int(0, 2)) % 4;
    if (kind === 0)
      return mk(
        `A pictogram shows buses leaving a motor park (${keyText}). ${chart}. How many buses left on ${cats[i][0]}?`,
        String(counts[i] * key),
        [String(counts[i]), String(counts[i] * key + key), String((counts[i] + 1) * key + 1)].filter(
          (v) => v !== String(counts[i] * key),
        ),
        [`${cats[i][0]} has ${counts[i]} pictures.`, `${counts[i]} × ${key} = ${counts[i] * key} buses.`],
        (k) => String(counts[i] * key + k),
      );
    if (kind === 1) {
      const tot = counts.reduce((a, b) => a + b, 0) * key;
      return mk(
        `A pictogram shows buses leaving a motor park (${keyText}). ${chart}. How many buses left on these four days altogether?`,
        String(tot),
        [String(tot / key), String(tot + key), String(tot - key)].filter((v) => v !== String(tot)),
        [`Total pictures: ${counts.join(" + ")} = ${tot / key}.`, `${tot / key} × ${key} = ${tot} buses.`],
        (k) => String(tot + k),
      );
    }
    if (counts[i] === counts[j]) counts[j] = counts[j] === 8 ? 7 : counts[j] + 1;
    const d = Math.abs(counts[i] - counts[j]) * key;
    const [m, l] = counts[i] >= counts[j] ? [i, j] : [j, i];
    return mk(
      `A pictogram shows buses leaving a motor park (${keyText}). ${chart}. How many more buses left on ${cats[m][0]} than on ${cats[l][0]}?`,
      String(d),
      [String((counts[i] + counts[j]) * key), String(d + key), String(counts[m] * key)].filter((v) => v !== String(d)),
      [
        `${cats[m][0]}: ${counts[m] * key}; ${cats[l][0]}: ${counts[l] * key}.`,
        `${counts[m] * key} − ${counts[l] * key} = ${d}.`,
      ],
      (k) => String(d + k + 1),
    );
  };

/** Mode / mean / median / range of a small list. */
export const averages =
  (which: readonly ("mode" | "mean" | "median" | "range")[]): Maker =>
  (rng) => {
    const w = rng.pick(which);
    const n = w === "median" ? rng.pick([5, 7]) : rng.int(5, 7);
    let xs = Array.from({ length: n }, () => rng.int(2, 15));
    if (w === "mode") {
      const m = xs[0];
      xs[1] = m;
      xs[2] = m;
      xs = rng.shuffle(xs);
    }
    if (w === "mean") {
      const s = xs.reduce((a, b) => a + b, 0);
      xs[0] += (n - (s % n)) % n;
    }
    const sorted = [...xs].sort((a, b) => a - b);
    const sum = xs.reduce((a, b) => a + b, 0);
    const counts = new Map<number, number>();
    for (const x of xs) counts.set(x, (counts.get(x) ?? 0) + 1);
    const maxC = Math.max(...counts.values());
    const modes = [...counts].filter(([, k]) => k === maxC).map(([v]) => v);
    if (w === "mode" && modes.length > 1) xs.push(modes[0]);
    const list = xs.join(", ");
    const sortedAll = [...xs].sort((a, b) => a - b);
    if (w === "mode") {
      const md = modes.length > 1 ? modes[0] : modes[0];
      return mk(
        `Find the mode of: ${list}`,
        String(md),
        [
          String(
            sortedAll[Math.floor(sortedAll.length / 2)] === md ? md + 1 : sortedAll[Math.floor(sortedAll.length / 2)],
          ),
          String(Math.max(...xs)),
          String(xs.length),
        ],
        [
          `The mode is the number that appears most often.`,
          `${md} appears ${xs.filter((x) => x === md).length} times.`,
        ],
        (k) => String(md + k + 1),
      );
    }
    if (w === "mean") {
      const mean = sum / n;
      return mk(
        `Find the mean of: ${list}`,
        String(mean),
        [
          String(sorted[Math.floor(n / 2)] === mean ? mean + 1 : sorted[Math.floor(n / 2)]),
          String(sum),
          String(mean + 1),
        ],
        [`Add them: ${xs.join(" + ")} = ${sum}.`, `Divide by how many there are: ${sum} ÷ ${n} = ${mean}.`],
        (k) => String(mean + k + 1),
      );
    }
    if (w === "median") {
      const md = sorted[(n - 1) / 2];
      return mk(
        `Find the median of: ${list}`,
        String(md),
        [
          String(xs[(n - 1) / 2] === md ? md + 1 : xs[(n - 1) / 2]),
          String(sorted[n - 1]),
          String(Math.round(sum / n) === md ? md + 2 : Math.round(sum / n)),
        ],
        [`Arrange in order: ${sorted.join(", ")}.`, `The middle number is ${md}.`],
        (k) => String(md + k + 2),
      );
    }
    const r = sorted[n - 1] - sorted[0];
    return mk(
      `Find the range of: ${list}`,
      String(r),
      [String(sorted[n - 1]), String(sorted[n - 1] + sorted[0]), String(r + 1)],
      [`Range = biggest − smallest.`, `${sorted[n - 1]} − ${sorted[0]} = ${r}.`],
      (k) => String(r + k + 2),
    );
  };

// ---------------- Number work for upper primary ----------------

const lcm2 = (a: number, b: number) => (a * b) / gcd(a, b);

/** L.C.M. of two or three numbers, by listing multiples or prime factors. */
export const lcmMaker =
  (maxN: number, three = false): Maker =>
  (rng) => {
    const xs = three ? [rng.int(2, 12), rng.int(2, 12), rng.int(2, 12)] : [rng.int(2, maxN), rng.int(2, maxN)];
    if (xs[1] === xs[0]) xs[1] += 1;
    const L = xs.reduce(lcm2);
    const prod = xs.reduce((a, b) => a * b, 1);
    const G = xs.reduce(gcd);
    const firstMults = (n: number) => Array.from({ length: Math.min(6, L / n) }, (_, i) => n * (i + 1)).join(", ");
    return mk(
      `Find the L.C.M. of ${xs.join(", ").replace(/, ([^,]*)$/, " and $1")}.`,
      String(L),
      [String(prod), String(G), String(L * 2), String(Math.max(...xs))].filter((v) => v !== String(L)),
      [
        ...xs.map((n) => `Multiples of ${n}: ${firstMults(n)}${L / n > 6 ? ", …" : ""}`),
        `The lowest multiple they all share is ${L}.`,
      ],
      (k) => String(L + k * Math.min(...xs)),
      "L.C.M. = the smallest number that all of them divide into exactly.",
    );
  };

/** H.C.F. of two or three numbers. */
export const hcfMaker =
  (maxN: number, three = false): Maker =>
  (rng) => {
    const g = rng.int(2, Math.max(3, Math.floor(maxN / 6)));
    const ms = three ? [2, 3, 5] : [rng.int(2, 6), rng.int(2, 7)];
    if (!three && gcd(ms[0], ms[1]) !== 1) ms[1] = ms[0] + 1;
    const xs = ms.map((m) => g * m);
    const G = xs.reduce(gcd);
    const fac = (n: number) =>
      Array.from({ length: n }, (_, i) => i + 1)
        .filter((d) => n % d === 0)
        .join(", ");
    return mk(
      `Find the H.C.F. of ${xs.join(", ").replace(/, ([^,]*)$/, " and $1")}.`,
      String(G),
      [
        String(xs.reduce(lcm2)),
        String(Math.min(...xs)),
        String(G === 2 ? 1 : G / 2 === Math.floor(G / 2) ? G / 2 : G + 1),
      ].filter((v) => v !== String(G)),
      [...xs.map((n) => `Factors of ${n}: ${fac(n)}.`), `The highest factor they all share is ${G}.`],
      (k) => String(G + k),
      "H.C.F. = the biggest number that divides into all of them exactly.",
    );
  };

/** Prime numbers. */
export const primeMaker =
  (hi: number): Maker =>
  (rng) => {
    const isPrime = (n: number) => {
      if (n < 2) return false;
      for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
      return true;
    };
    const primes = Array.from({ length: hi }, (_, i) => i + 1).filter(isPrime);
    const comps = Array.from({ length: hi - 3 }, (_, i) => i + 4).filter((n) => !isPrime(n) && n % 2 === 1);
    const p = rng.pick(primes.filter((x) => x > 10));
    const ws = rng.shuffle(comps).slice(0, 3);
    const smallest = (n: number) => {
      for (let d = 2; d <= n; d++) if (n % d === 0) return d;
      return n;
    };
    return mk(
      `Which of these is a prime number?`,
      String(p),
      ws.map(String),
      [
        ...ws.map((w) => `${w} = ${smallest(w)} × ${w / smallest(w)}, so it is not prime.`),
        `${p} has only two factors, 1 and ${p}, so it is prime.`,
      ],
      (k) => String(p + 2 * k),
      "A prime number has exactly two factors: 1 and itself. 1 is not prime.",
    );
  };

/** Squares and square roots. */
export const squareMaker =
  (maxRoot: number, mode: "square" | "root" | "both" = "both"): Maker =>
  (rng) => {
    const n = rng.int(2, maxRoot);
    if (mode === "square" || (mode === "both" && rng.next() < 0.5))
      return mk(
        `What is ${n}²?`,
        c(n * n),
        [c(2 * n), c(n * n + n), c((n + 1) * (n + 1))],
        [`${n}² means ${n} × ${n}.`, `= ${c(n * n)}.`],
        (k) => c(n * n + k),
        "Squaring means multiplying a number by itself, not by 2.",
      );
    return mk(
      `Find the square root of ${c(n * n)}.`,
      String(n),
      [String(n * 2), String(n + 1), String(n - 1)],
      [`Which number times itself gives ${c(n * n)}?`, `${n} × ${n} = ${c(n * n)}, so √${c(n * n)} = ${n}.`],
      (k) => String(n + k + 1),
    );
  };

/** Roman numerals: Arabic → Roman or Roman → Arabic. */
export const romanMaker =
  (hi: number): Maker =>
  (rng) => {
    const n = rng.int(4, hi);
    const r = roman(n);
    const off = [roman(n + 1), roman(Math.max(1, n - 1)), roman(n + 10)];
    if (rng.next() < 0.5)
      return mk(
        `Write ${n} in Roman numerals.`,
        r,
        off,
        [`Break ${n} into thousands, hundreds, tens and units and write each part.`, `${n} = ${r}.`],
        (k) => roman(n + k + 2),
        "A smaller numeral before a bigger one means subtract: IV = 4, IX = 9, XL = 40, XC = 90, CD = 400, CM = 900.",
      );
    return mk(
      `What number is ${r}?`,
      String(n),
      [String(n + 1), String(Math.max(1, n - 1)), String(n + 10)],
      [
        `Read from the left, adding values and subtracting a smaller numeral written before a bigger one.`,
        `${r} = ${n}.`,
      ],
      (k) => String(n + k + 2),
    );
  };

/** Read a bar chart given as a table of heights. */
export const barChartMaker: Maker = (rng) => {
  const items = ["Rice", "Beans", "Yam", "Bread", "Plantain"].slice(0, 4);
  const vals = items.map(() => rng.int(2, 12) * 2);
  const bars = items.map((f, i) => `${f} ${"▇".repeat(vals[i] / 2)} ${vals[i]}`).join(" | ");
  const kind = rng.int(0, 2);
  if (kind === 0) {
    const max = Math.max(...vals);
    if (vals.filter((v) => v === max).length === 1) {
      const f = items[vals.indexOf(max)];
      return mk(
        `A bar chart shows the favourite food of pupils: ${bars}. Which food is the mode?`,
        f,
        items.filter((x) => x !== f),
        [`The mode is the tallest bar: ${f} with ${max}.`],
        () => "None",
      );
    }
  }
  if (kind === 1) {
    const t = vals.reduce((a, b) => a + b, 0);
    return mk(
      `A bar chart shows the favourite food of pupils: ${bars}. How many pupils were asked?`,
      String(t),
      [String(t - vals[0]), String(t + 2), String(Math.max(...vals))],
      [`Add all the bars: ${vals.join(" + ")} = ${t}.`],
      (k) => String(t + k),
    );
  }
  const [i, j] = [0, 1];
  const d = Math.abs(vals[i] - vals[j]);
  return mk(
    `A bar chart shows the favourite food of pupils: ${bars}. What is the difference between ${items[i]} and ${items[j]}?`,
    String(d),
    [String(vals[i] + vals[j]), String(d + 2), String(vals[i])].filter((v) => v !== String(d)),
    [`${Math.max(vals[i], vals[j])} − ${Math.min(vals[i], vals[j])} = ${d}.`],
    (k) => String(d + k + 1),
  );
};

/** Simple probability from a bag of counters or a die. */
export const probabilityMaker: Maker = (rng) => {
  if (rng.next() < 0.4) {
    const face = rng.pick(["a 6", "an even number", "a number less than 3", "an odd number"]);
    const fav = face === "a 6" ? 1 : face === "a number less than 3" ? 2 : 3;
    const ans = frac(fav, 6);
    return mk(
      `A fair die is thrown once. What is the probability of getting ${face}?`,
      ans,
      [frac(fav + 1, 6), `${fav}/1`, frac(6 - fav, 6) === ans ? "1" : frac(6 - fav, 6)],
      [
        `There are 6 equally likely outcomes; ${fav} of them ${fav === 1 ? "is" : "are"} ${face.replace(/^an? /, "")}.`,
        `Probability = ${fav}/6 = ${ans}.`,
      ],
      (k) => frac(fav, 6 + k),
    );
  }
  const r = rng.int(1, 6);
  const b = rng.int(1, 6);
  const g = rng.int(0, 4);
  const t = r + b + g;
  const col = rng.pick(["red", "blue"]);
  const f = col === "red" ? r : b;
  const ans = frac(f, t);
  return mk(
    `A bag has ${r} red, ${b} blue${g ? ` and ${g} green` : ""} balls. One ball is picked without looking. What is the probability that it is ${col}?`,
    ans,
    [`${f}/${t - f || 1}`, frac(t - f, t), `${f}/${t + 1}`].filter((v) => v !== ans),
    [
      `Total balls: ${r} + ${b}${g ? ` + ${g}` : ""} = ${t}.`,
      `${col[0].toUpperCase()}${col.slice(1)} balls: ${f}. Probability = ${f}/${t}${ans !== `${f}/${t}` ? ` = ${ans}` : ""}.`,
    ],
    (k) => `${f}/${t + k + 1}`,
    "Probability = number of ways it can happen ÷ total number of outcomes.",
  );
};

// ---------------- Upper primary: ratio, algebra, measures, angles, bases ----------------

/** Ratio: simplify, write as a fraction, or share a quantity. */
export const ratioMaker =
  (kinds: readonly ("simplify" | "fraction" | "share")[]): Maker =>
  (rng) => {
    const kind = rng.pick(kinds);
    const a = rng.int(1, 7);
    let b = rng.int(1, 9);
    while (gcd(a, b) !== 1 || a === b) b = rng.int(1, 9);
    if (kind === "simplify") {
      const k = rng.int(2, 9);
      return mk(
        `Write the ratio ${a * k} : ${b * k} in its simplest form.`,
        `${a} : ${b}`,
        [`${b} : ${a}`, `${a * k} : ${b}`, `${a + 1} : ${b}`],
        [`Divide both parts by their H.C.F., ${k}.`, `${a * k} ÷ ${k} = ${a}; ${b * k} ÷ ${k} = ${b}: ${a} : ${b}.`],
        (x) => `${a} : ${b + x}`,
      );
    }
    if (kind === "fraction") {
      const boys = a;
      const girls = b;
      return mk(
        `In a class the ratio of boys to girls is ${boys} : ${girls}. What fraction of the class are boys?`,
        `${boys}/${boys + girls}`,
        [`${boys}/${girls}`, `${girls}/${boys + girls}`, `${girls}/${boys}`],
        [
          `Total parts = ${boys} + ${girls} = ${boys + girls}.`,
          `Boys = ${boys} of the ${boys + girls} parts = ${boys}/${boys + girls}.`,
        ],
        (x) => `${boys}/${boys + girls + x}`,
        "A ratio compares part with part; a fraction compares part with the whole.",
      );
    }
    const k = rng.int(2, 12);
    const total = (a + b) * k;
    const [n1, n2] = rng.shuffle(PEOPLE).slice(0, 2);
    const first = rng.next() < 0.5;
    const ans = (first ? a : b) * k;
    return mk(
      `${n1} and ${n2} share ${naira(total * 10)} in the ratio ${a} : ${b}. How much does ${first ? n1 : n2} get?`,
      naira(ans * 10),
      [naira((first ? b : a) * k * 10), naira(total * 5), naira(ans * 10 + 10 * k)].filter(
        (v) => v !== naira(ans * 10),
      ),
      [
        `Total parts = ${a} + ${b} = ${a + b}.`,
        `One part = ${naira(total * 10)} ÷ ${a + b} = ${naira(k * 10)}.`,
        `${first ? n1 : n2} gets ${pl(first ? a : b, "parts", "part")}: ${first ? a : b} × ${naira(k * 10)} = ${naira(ans * 10)}.`,
      ],
      (x) => naira(ans * 10 + x * 10),
    );
  };

/** One number as a percentage of another, or a percentage of a quantity. */
export const percentOf =
  (kinds: readonly ("of" | "as" | "change")[]): Maker =>
  (rng) => {
    const kind = rng.pick(kinds);
    if (kind === "of") {
      const p = rng.pick([5, 10, 15, 20, 25, 30, 40, 50, 75]);
      const q = rng.int(2, 40) * 100;
      const r = (p * q) / 100;
      return mk(
        `Find ${p}% of ${naira(q)}.`,
        naira(r),
        [naira(r * 10), naira(q - r), naira(p)],
        [`${p}% of ${naira(q)} = ${p}/100 × ${c(q)}.`, `= ${naira(r)}.`],
        (k) => naira(r + k * 10),
      );
    }
    if (kind === "as") {
      const whole = rng.pick([20, 25, 40, 50, 80, 200]);
      const part =
        rng.int(1, whole / 5) * 5 > whole ? whole / 2 : Math.max(1, Math.round((rng.int(1, 19) * whole) / 20));
      const p = Math.round((part / whole) * 1000) / 10;
      return mk(
        `Ada scored ${part} out of ${whole}. Express her score as a percentage.`,
        `${p}%`,
        [`${part}%`, `${Math.round((whole / part) * 10) / 10}%`, `${p + 5}%`].filter((v) => v !== `${p}%`),
        [`Percentage = ${part}/${whole} × 100%.`, `= ${p}%.`],
        (k) => `${p + k}%`,
      );
    }
    const old = rng.int(2, 50) * 100;
    const p = rng.pick([5, 10, 20, 25, 50]);
    const up = rng.next() < 0.5;
    const nw = up ? old + (old * p) / 100 : old - (old * p) / 100;
    return mk(
      `The price of a bag of rice ${up ? "goes up" : "comes down"} by ${p}% from ${naira(old)}. What is the new price?`,
      naira(nw),
      [naira((old * p) / 100), naira(up ? old - (old * p) / 100 : old + (old * p) / 100), naira(old + p)],
      [
        `${p}% of ${naira(old)} = ${naira((old * p) / 100)}.`,
        `New price = ${naira(old)} ${up ? "+" : "−"} ${naira((old * p) / 100)} = ${naira(nw)}.`,
      ],
      (k) => naira(nw + k * 50),
    );
  };

/** Simple equations solved by the balance method. */
export const balanceEquation =
  (twoStep: boolean): Maker =>
  (rng) => {
    const x = rng.int(2, 15);
    const a = twoStep ? rng.int(2, 9) : 1;
    const b = rng.int(1, 20);
    const minus = rng.next() < 0.3;
    const r = minus ? a * x - b : a * x + b;
    const lhs = `${a === 1 ? "" : a}x ${minus ? "−" : "+"} ${b}`;
    const steps = [
      `${minus ? "Add" : "Subtract"} ${b} on both sides: ${a === 1 ? "" : a}x = ${r} ${minus ? "+" : "−"} ${b} = ${a * x}.`,
      ...(a > 1 ? [`Divide both sides by ${a}: x = ${a * x} ÷ ${a} = ${x}.`] : []),
    ];
    return mk(
      `Solve: ${lhs} = ${r}`,
      `x = ${x}`,
      [`x = ${minus ? r - b : r + b}`, `x = ${x + 1}`, `x = ${a > 1 ? Number(((r + b) / a).toFixed(1)) : r}`].filter(
        (v) => v !== `x = ${x}`,
      ),
      steps,
      (k) => `x = ${x + k + 1}`,
      "Whatever you do to one side of the balance, do the same to the other side.",
    );
  };

/** Word problem leading to a simple equation. */
export const equationStory: Maker = (rng) => {
  const x = rng.int(3, 30);
  const k = rng.int(2, 5);
  const add = rng.int(2, 20);
  return mk(
    `I think of a number, multiply it by ${k} and add ${add}. The answer is ${k * x + add}. What is the number?`,
    String(x),
    [String(k * x + add - add * k), String(x + add), String((k * x + add) / k)].filter((v) => v !== String(x)),
    [`Let the number be x: ${k}x + ${add} = ${k * x + add}.`, `${k}x = ${k * x}, so x = ${x}.`],
    (j) => String(x + j + 1),
  );
};

/** Volume of cubes and cuboids. */
export const volumeMaker =
  (kinds: readonly ("cubes" | "cuboid" | "cube" | "litres")[]): Maker =>
  (rng) => {
    const kind = rng.pick(kinds);
    const l = rng.int(2, 12);
    const b = rng.int(2, 10);
    const h = rng.int(2, 8);
    if (kind === "cubes")
      return mk(
        `A box is filled with 1 cm cubes: ${l} cubes long, ${b} cubes wide and ${h} cubes high. How many cubes fill it?`,
        String(l * b * h),
        [String(l + b + h), String(l * b), String(2 * (l * b + b * h + l * h))],
        [`One layer has ${l} × ${b} = ${l * b} cubes.`, `${h} layers: ${l * b} × ${h} = ${l * b * h} cubes.`],
        (k) => String(l * b * h + k),
      );
    if (kind === "cube")
      return mk(
        `Find the volume of a cube of side ${l} cm.`,
        `${c(l ** 3)} cm³`,
        [`${l * l} cm³`, `${3 * l} cm³`, `${6 * l * l} cm³`],
        [`V = side × side × side.`, `= ${l} × ${l} × ${l} = ${c(l ** 3)} cm³.`],
        (k) => `${c(l ** 3 + k)} cm³`,
      );
    if (kind === "litres") {
      const L = rng.int(1, 9);
      return mk(
        `A tank holds ${c(L * 1000)} cm³ of water. How many litres is that?`,
        `${L} litres`,
        [`${L * 10} litres`, `${L * 100} litres`, `${c(L * 1000)} litres`],
        [`1 litre = 1,000 cm³.`, `${c(L * 1000)} ÷ 1,000 = ${L} litres.`],
        (k) => `${L + k} litres`,
      );
    }
    return mk(
      `Find the volume of a cuboid ${l} cm long, ${b} cm wide and ${h} cm high.`,
      `${c(l * b * h)} cm³`,
      [`${l + b + h} cm³`, `${l * b} cm³`, `${2 * (l * b + b * h + l * h)} cm³`],
      [`V = length × width × height.`, `= ${l} × ${b} × ${h} = ${c(l * b * h)} cm³.`],
      (k) => `${c(l * b * h + k)} cm³`,
    );
  };

/** Speed, distance and time. */
export const speedMaker: Maker = (rng) => {
  const s = rng.int(4, 18) * 5;
  const t = rng.int(2, 6);
  const d = s * t;
  const kind = rng.int(0, 2);
  if (kind === 0)
    return mk(
      `A bus travels ${d} km in ${t} hours. Find its average speed.`,
      `${s} km/h`,
      [`${c(d * t)} km/h`, `${c(d + t)} km/h`, `${s + 5} km/h`],
      [`Speed = distance ÷ time.`, `= ${d} ÷ ${t} = ${s} km/h.`],
      (k) => `${s + k * 5} km/h`,
      "Speed = Distance ÷ Time (cover the one you want in the D/S×T triangle).",
    );
  if (kind === 1)
    return mk(
      `A car moves at ${s} km/h for ${t} hours. How far does it go?`,
      `${d} km`,
      [`${s + t} km`, `${Math.round(s / t)} km`, `${d + s} km`],
      [`Distance = speed × time.`, `= ${s} × ${t} = ${d} km.`],
      (k) => `${d + k * 5} km`,
    );
  return mk(
    `How long does a lorry take to travel ${d} km at ${s} km/h?`,
    pl(t, "hours"),
    [pl(t + 1, "hours"), pl(d * s > 999 ? t * 2 : d * s, "hours"), pl(Math.max(1, t - 1), "hours")],
    [`Time = distance ÷ speed.`, `= ${d} ÷ ${s} = ${t} hours.`],
    (k) => pl(t + k + 1, "hours"),
  );
};

/** Temperature: reading and converting °C ↔ °F. */
export const temperatureMaker: Maker = (rng) => {
  const kind = rng.int(0, 2);
  const C = rng.pick([0, 5, 10, 15, 20, 25, 30, 35, 40, 100]);
  const F = (C * 9) / 5 + 32;
  if (kind === 0)
    return mk(
      `Change ${C}°C to degrees Fahrenheit.`,
      `${F}°F`,
      [`${(C * 9) / 5}°F`, `${C + 32}°F`, `${Math.round(((C - 32) * 5) / 9)}°F`],
      [`°F = (9/5 × °C) + 32.`, `= 9/5 × ${C} + 32 = ${(C * 9) / 5} + 32 = ${F}°F.`],
      (k) => `${F + k}°F`,
      "°F = 9/5 °C + 32; °C = 5/9 (°F − 32).",
    );
  if (kind === 1)
    return mk(
      `Change ${F}°F to degrees Celsius.`,
      `${C}°C`,
      [`${F - 32}°C`, `${Math.round((F * 5) / 9)}°C`, `${C + 32}°C`].filter((v) => v !== `${C}°C`),
      [`°C = 5/9 × (°F − 32).`, `= 5/9 × (${F} − 32) = 5/9 × ${F - 32} = ${C}°C.`],
      (k) => `${C + k}°C`,
    );
  const a = rng.int(18, 34);
  const b = rng.int(5, 17);
  return mk(
    `At noon Kano was ${a}°C. At night it was ${b}°C. By how many degrees did it fall?`,
    `${a - b}°C`,
    [`${a + b}°C`, `${a - b + 1}°C`, `${b}°C`],
    [`Fall = ${a} − ${b} = ${a - b}°C.`],
    (k) => `${a - b + k + 2}°C`,
  );
};

/** Angles: complements, supplements, angles on a line, round a point, in a triangle. */
export const angleMaker =
  (kinds: readonly ("comp" | "supp" | "line" | "point" | "triangle" | "quad" | "type")[]): Maker =>
  (rng) => {
    const kind = rng.pick(kinds);
    if (kind === "type") {
      const a = rng.pick([35, 60, 90, 120, 150, 180, 210, 300]);
      const t =
        a < 90 ? "Acute" : a === 90 ? "Right angle" : a < 180 ? "Obtuse" : a === 180 ? "Straight angle" : "Reflex";
      return mk(
        `What type of angle is ${a}°?`,
        t,
        ["Acute", "Right angle", "Obtuse", "Straight angle", "Reflex"].filter((x) => x !== t).slice(0, 3),
        [
          `Acute < 90° = right < obtuse < 180° = straight < reflex < 360°.`,
          `${a}° is ${t === "Right angle" || t === "Straight angle" ? "a " : ""}${t.toLowerCase()}.`,
        ],
        () => "Round",
      );
    }
    if (kind === "comp" || kind === "supp") {
      const tot = kind === "comp" ? 90 : 180;
      const a = rng.int(10, tot - 10);
      return mk(
        `Find the ${kind === "comp" ? "complement" : "supplement"} of ${a}°.`,
        `${tot - a}°`,
        [
          `${(kind === "comp" ? 180 : 90) - a > 0 ? (kind === "comp" ? 180 : 90) - a : 360 - a}°`,
          `${a}°`,
          `${360 - a}°`,
        ],
        [
          `${kind === "comp" ? "Complementary angles add up to 90°" : "Supplementary angles add up to 180°"}.`,
          `${tot}° − ${a}° = ${tot - a}°.`,
        ],
        (k) => `${tot - a + k}°`,
      );
    }
    if (kind === "line" || kind === "point") {
      const tot = kind === "line" ? 180 : 360;
      const a = rng.int(20, kind === "line" ? 80 : 150);
      const b = rng.int(20, kind === "line" ? 80 : 150);
      const x = tot - a - b;
      return mk(
        `Angles ${a}°, ${b}° and x lie ${kind === "line" ? "together on a straight line" : "round a point"}. Find x.`,
        `${x}°`,
        [
          `${(kind === "line" ? 360 : 180) - a - b > 0 ? (kind === "line" ? 360 : 180) - a - b : x + 10}°`,
          `${a + b}°`,
          `${x + 10}°`,
        ],
        [
          `Angles ${kind === "line" ? "on a straight line add up to 180°" : "round a point add up to 360°"}.`,
          `x = ${tot} − ${a} − ${b} = ${x}°.`,
        ],
        (k) => `${x + k}°`,
      );
    }
    const tot = kind === "triangle" ? 180 : 360;
    const n = kind === "triangle" ? 2 : 3;
    const xs = Array.from({ length: n }, () => rng.int(40, kind === "triangle" ? 70 : 110));
    const x = tot - xs.reduce((p, q) => p + q, 0);
    return mk(
      `${kind === "triangle" ? "A triangle" : "A quadrilateral"} has angles ${xs.map((v) => `${v}°`).join(", ")} and x. Find x.`,
      `${x}°`,
      [
        `${(kind === "triangle" ? 360 : 180) - xs.reduce((p, q) => p + q, 0) > 0 ? (kind === "triangle" ? 360 : 180) - xs.reduce((p, q) => p + q, 0) : x + 20}°`,
        `${xs.reduce((p, q) => p + q, 0)}°`,
        `${x + 10}°`,
      ],
      [
        `The angles of ${kind === "triangle" ? "a triangle add up to 180°" : "a quadrilateral add up to 360°"}.`,
        `x = ${tot} − ${xs.join(" − ")} = ${x}°.`,
      ],
      (k) => `${x + k}°`,
    );
  };

/** Base two ↔ base ten, with the division ladder. */
/** Column-by-column working for binary addition or subtraction, units first. */
function binaryColumns(a: number, b: number, add: boolean): string[] {
  const A = a.toString(2).split("").reverse().map(Number);
  const B = b.toString(2).split("").reverse().map(Number);
  const out: string[] = [];
  let carry = 0;
  for (let i = 0; i < A.length || (add && (i < B.length || carry)); i++) {
    const x = A[i] ?? 0;
    const y = B[i] ?? 0;
    const col = `Column ${i + 1}`;
    if (add) {
      const s = x + y + carry;
      out.push(
        `${col}: ${x} + ${y}${carry ? " + 1 carried" : ""} = ${s.toString(2)}₂${s >= 2 ? `, write ${s % 2}, carry 1` : ""}.`,
      );
      carry = s >= 2 ? 1 : 0;
    } else {
      const need = x - carry < y;
      const r = x - carry + (need ? 2 : 0) - y;
      out.push(
        `${col}: ${x}${carry ? " − 1 (lent)" : ""}${need ? " + 2 (borrowed, since 10₂ = 2)" : ""} − ${y} = ${r}.`,
      );
      carry = need ? 1 : 0;
    }
  }
  return out;
}

export const binaryMaker =
  (kinds: readonly ("toBin" | "toDen" | "add" | "sub")[]): Maker =>
  (rng) => {
    const kind = rng.pick(kinds);
    const n = rng.int(5, 40);
    const bin = (v: number) => `${v.toString(2)}₂`;
    if (kind === "toBin")
      return {
        ...mk(
          `Change ${n} (base ten) to base two.`,
          bin(n),
          [bin(n + 1), `${n.toString(2).split("").reverse().join("")}₂`, bin(n - 1)].filter((v) => v !== bin(n)),
          [
            `Divide by 2 again and again, writing the remainders.`,
            `Read the remainders from the bottom up: ${bin(n)}.`,
          ],
          (k) => bin(n + k + 1),
          "Read the remainders from the bottom up.",
        ),
        board: { kind: "ladder", n, base: 2 },
      };
    if (kind === "toDen") {
      const ds = n.toString(2).split("");
      const terms = ds.map((d, i) => `${d} × 2${["⁰", "¹", "²", "³", "⁴", "⁵"][ds.length - 1 - i]}`);
      return mk(
        `Change ${bin(n)} to base ten.`,
        String(n),
        [String(n + 1), n.toString(2), String(n - 1)],
        [
          `${bin(n)} = ${terms.join(" + ")}.`,
          `= ${ds.map((d, i) => Number(d) * 2 ** (ds.length - 1 - i)).join(" + ")} = ${n}.`,
        ],
        (k) => String(n + k + 2),
        "Place values in base two: 1, 2, 4, 8, 16, 32 … from the right.",
      );
    }
    const a = rng.int(5, 30);
    const b = rng.int(2, kind === "sub" ? a - 1 : 30);
    const r = kind === "add" ? a + b : a - b;
    return mk(
      `Work out ${bin(a)} ${kind === "add" ? "+" : "−"} ${bin(b)}.`,
      bin(r),
      [bin(r + 1), bin(Math.max(1, r - 1)), bin(a ^ b)].filter((v) => v !== bin(r)),
      [
        ...binaryColumns(a, b, kind === "add"),
        `Answer: ${bin(r)}. Check in base ten: ${a} ${kind === "add" ? "+" : "−"} ${b} = ${r}.`,
      ],
      (k) => bin(r + k + 2),
    );
  };

/** Pie chart reading. */
export const pieChartMaker: Maker = (rng) => {
  const total = rng.pick([36, 72, 120, 180, 360]);
  const angs = rng.pick([
    [90, 120, 60, 90],
    [180, 90, 60, 30],
    [120, 120, 60, 60],
    [150, 90, 80, 40],
  ]);
  const items = ["Football", "Ludo", "Ayo", "Draughts"];
  const i = rng.int(0, 3);
  const n = (angs[i] / 360) * total;
  const chart = items.map((x, k) => `${x} ${angs[k]}°`).join(", ");
  return mk(
    `A pie chart of ${total} pupils' favourite games shows: ${chart}. How many pupils chose ${items[i]}?`,
    String(n),
    [String(angs[i]), String(Math.round((angs[i] / 100) * total)), String(n + total / 12)].filter(
      (v) => v !== String(n),
    ),
    [`Number = angle ÷ 360° × total.`, `= ${angs[i]}/360 × ${total} = ${n}.`],
    (k) => String(n + k),
    "The whole circle (360°) stands for everybody.",
  );
};

/** Tally marks. */
export const tallyMaker: Maker = (rng) => {
  const n = rng.int(6, 23);
  const marks = `${"卌 ".repeat(Math.floor(n / 5))}${"|".repeat(n % 5)}`.trim();
  return mk(
    `How many do these tally marks show? ${marks}`,
    String(n),
    [String(n + 1), String(Math.floor(n / 5) + (n % 5)), String(n - 1)],
    [
      `Each 卌 is a bundle of 5: ${Math.floor(n / 5)} × 5 = ${Math.floor(n / 5) * 5}.`,
      `Add the single marks: ${Math.floor(n / 5) * 5} + ${n % 5} = ${n}.`,
    ],
    (k) => String(n + k + 1),
    "Count tally marks in fives.",
  );
};
