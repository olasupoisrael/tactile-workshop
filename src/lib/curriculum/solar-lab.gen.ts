// src/lib/curriculum/solar-lab.gen.ts
// Tech Amina — Solar & Digital Lab: place value, sequences, comparing numbers, HCF/LCM,
// prime factors, Roman numerals, Base-2/Base-5, standard form, inequalities, Venn, probability,
// permutations/combinations, 2x2 matrices & logic across P1-3 to SSS 1-3.

import type { ClassBand, SecondaryFocus } from "@/lib/progress-storage";
import { buildChoices, type GeneratedProblem, type MathTrack, type Rng } from "./types";

function gcd(a: number, b: number): number {
  let x = a;
  let y = b;
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

export function generateSolarLabProblems(
  band: ClassBand,
  rng: Rng,
  requestedTopicId?: string,
  options?: { count?: number; secondaryFocus?: SecondaryFocus },
): GeneratedProblem[] {
  const hostId = "tech-amina";
  const worldId = "solar-lab";
  let seq = 0;
  const nextId = (tag: string) => `${tag}-${rng.int(1000, 9999)}-${++seq}`;

  const makeP1PlaceValue = (): GeneratedProblem => {
    const hundreds = rng.int(1, 3);
    const tens = rng.int(2, 7);
    const ones = rng.int(1, 8);
    const total = hundreds * 100 + tens * 10 + ones;
    const source = rng.pick([
      { en: "A robotics kit", pcm: "Robotics kit" },
      { en: "A coding lab rack", pcm: "Coding rack" },
      { en: "A home solar bank", pcm: "Home solar rack" },
    ] as const);
    return {
      instanceId: nextId("sl-pv"),
      worldId,
      hostId,
      band,
      topicId: "sl-place-value",
      nerdcTag: "NERDC P1-3 Place Value (H, T, U)",
      topicLabel: { en: "Tech kit place value", pcm: "Hundreds, tens, units" },
      prompt: {
        en: `${source.en} has ${hundreds} hundreds, ${tens} tens, ${ones} units. How many cells in total?`,
        pcm: `${source.pcm} get ${hundreds} hundred, ${tens} tens, ${ones} unit cells. How many cells total?`,
      },
      hint: {
        en: `Put Hundreds, Tens, and Units digits in order.`,
        pcm: `Join Hundred, Tens, Unit digits side by side.`,
      },
      workingSteps: {
        en: [
          `${hundreds}×100 = ${hundreds * 100}, ${tens}×10 = ${tens * 10}, + ${ones}.`,
          `Total = ${total}.`,
        ],
        pcm: [
          `${hundreds * 100} + ${tens * 10} + ${ones}.`,
          `Total = ${total}.`,
        ],
      },
      rightReaction: {
        en: `${total} cells logged. Solar panel readouts match.`,
        pcm: `${total} cells sharp! Meter reading clear.`,
      },
      wrongReaction: {
        en: `Keep ${hundreds} in hundreds, ${tens} in tens, ${ones} in ones.`,
        pcm: `Put ${hundreds} first, ${tens} middle, ${ones} last.`,
      },
      diagram: { kind: "place-blocks", hundreds, tens, ones },
      interaction: { kind: "keypad", answer: String(total) },
      displayAnswer: `${total}`,
    };
  };

  const makeP1Skip = (): GeneratedProblem => {
    const step = rng.pick([3, 4, 5, 10] as const);
    const start = rng.int(2, 12);
    const list = [start, start + step, start + 2 * step, start + 3 * step];
    const ans = start + 4 * step;
    const { options: opts, correctId } = buildChoices(
      rng,
      { en: `${ans}`, pcm: `${ans}` },
      [
        { en: `${ans + step}`, pcm: `${ans + step}` },
        { en: `${list[3]! + 1}`, pcm: `${list[3]! + 1}` },
        { en: `${ans + 2}`, pcm: `${ans + 2}` },
        { en: `${ans - 1}`, pcm: `${ans - 1}` },
        { en: `${ans + step + 1}`, pcm: `${ans + step + 1}` },
      ],
    );
    return {
      instanceId: nextId("sl-skip"),
      worldId,
      hostId,
      band,
      topicId: "sl-skip-pattern",
      nerdcTag: "NERDC P1-3 Number Patterns",
      topicLabel: { en: "Charge pulse pattern", pcm: "Number jump pattern" },
      prompt: {
        en: `Meter ticks: ${list.join(", ")}. What comes next?`,
        pcm: `Meter jump: ${list.join(", ")}. Which number follow next?`,
      },
      hint: {
        en: `Check how much adds each step (+${step}).`,
        pcm: `See how much dey add each jump (+${step}).`,
      },
      workingSteps: {
        en: [
          `Each step jumps +${step}.`,
          `${list[3]} + ${step} = ${ans}.`,
        ],
        pcm: [
          `Each jump add +${step}.`,
          `${list[3]} + ${step} = ${ans}.`,
        ],
      },
      rightReaction: {
        en: `${ans} on cue. Sequence locked in.`,
        pcm: `${ans} confirm! Pattern steady.`,
      },
      wrongReaction: {
        en: `Subtract two close tiles to find the jump (+${step}).`,
        pcm: `Check gap between two tile, add am give ${list[3]}.`,
      },
      diagram: { kind: "sequence-tiles", terms: [...list, "?"] },
      interaction: { kind: "choice", options: opts, correctId },
      displayAnswer: `${ans}`,
    };
  };

  const makeP1CompareNum = (): GeneratedProblem => {
    const d1 = rng.int(1, 3);
    const d2 = d1 + rng.int(1, 3);
    const d3 = d2 + rng.int(1, 3);
    const askLargest = rng.int(0, 1) === 0;
    const largest = d3 * 100 + d2 * 10 + d1;
    const smallest = d1 * 100 + d2 * 10 + d3;
    const midA = d3 * 100 + d1 * 10 + d2;
    const midB = d2 * 100 + d3 * 10 + d1;
    const ans = askLargest ? largest : smallest;
    const others = askLargest ? [midA, midB, smallest] : [midA, midB, largest];
    const tiles = rng.shuffle([ans, ...others]);
    const { options: opts, correctId } = buildChoices(
      rng,
      { en: `${ans}`, pcm: `${ans}` },
      others.map((v) => ({ en: `${v}`, pcm: `${v}` })),
    );
    return {
      instanceId: nextId("sl-cmp"),
      worldId,
      hostId,
      band,
      topicId: "sl-compare-num",
      nerdcTag: "NERDC P1-3 Comparing 3-Digit Numbers",
      topicLabel: { en: "Compare meter numbers", pcm: "Compare 3-digit numbers" },
      prompt: askLargest
        ? {
            en: `Pick the LARGEST solar reading shown on the tiles.`,
            pcm: `Pick the BIGGEST solar reading from tiles.`,
          }
        : {
            en: `Pick the SMALLEST solar reading shown on the tiles.`,
            pcm: `Pick the SMALLEST solar reading from tiles.`,
          },
      hint: {
        en: `Compare hundreds digit first, then tens digit.`,
        pcm: `Check first digit (hundreds) before tens.`,
      },
      workingSteps: askLargest
        ? {
            en: [
              `Compare hundreds: ${d3} is largest.`,
              `Between ${largest} and ${midA}, ${largest} has bigger tens.`,
            ],
            pcm: [
              `Check first digit: ${d3} big pass.`,
              `Between ${largest} and ${midA}, ${largest} big pass.`,
            ],
          }
        : {
            en: [
              `Compare hundreds: ${d1} is smallest.`,
              `Smallest reading is ${smallest}.`,
            ],
            pcm: [
              `Check first digit: ${d1} small pass.`,
              `Smallest reading na ${smallest}.`,
            ],
          },
      rightReaction: askLargest
        ? {
            en: `${ans} is biggest! Sharp number check.`,
            pcm: `${ans} big pass all! Eye sharp.`,
          }
        : {
            en: `${ans} is smallest! Sharp number check.`,
            pcm: `${ans} small pass all! Eye sharp.`,
          },
      wrongReaction: {
        en: `Look at the first digit on the left.`,
        pcm: `Look left-hand hundreds digit first.`,
      },
      diagram: { kind: "sequence-tiles", terms: tiles },
      interaction: { kind: "choice", options: opts, correctId },
      displayAnswer: `${ans}`,
    };
  };

  const makeP1OddEvenCode = (): GeneratedProblem => {
    const e1 = rng.pick([4, 6, 8, 12] as const);
    const e2 = rng.pick([10, 14, 16, 18] as const);
    const o1 = rng.pick([3, 5, 7, 9, 11] as const);
    const code = e1 + e2;
    const tiles = rng.shuffle([e1, o1, e2]);
    return {
      instanceId: nextId("sl-oe"),
      worldId,
      hostId,
      band,
      topicId: "sl-odd-even-code",
      nerdcTag: "NERDC P1-3 Odd & Even Numbers",
      topicLabel: { en: "Even-number relay code", pcm: "Even number pass code" },
      prompt: {
        en: `Add only the two EVEN numbers on the tiles.`,
        pcm: `Add only two EVEN number inside tiles.`,
      },
      hint: {
        en: `Even numbers end in 0, 2, 4, 6, or 8.`,
        pcm: `Even number end with 0, 2, 4, 6, 8.`,
      },
      workingSteps: {
        en: [
          `Even tiles are ${e1} and ${e2} (${o1} is odd).`,
          `${e1} + ${e2} = ${code}.`,
        ],
        pcm: [
          `Even numbers na ${e1} and ${e2}.`,
          `${e1} + ${e2} = ${code}.`,
        ],
      },
      rightReaction: {
        en: `${code} unlocks the relay! Good spot.`,
        pcm: `${code} open relay! Even number confirm.`,
      },
      wrongReaction: {
        en: `Skip the odd number ${o1}.`,
        pcm: `Leave odd number ${o1} comot.`,
      },
      diagram: { kind: "sequence-tiles", terms: tiles },
      interaction: { kind: "keypad", answer: String(code) },
      displayAnswer: `${code}`,
    };
  };

  const makeP4Lcm = (): GeneratedProblem => {
    const pairs = [
      [4, 6, 12],
      [3, 5, 15],
      [6, 8, 24],
      [4, 10, 20],
    ] as const;
    const [a, b, lcm] = rng.pick(pairs);
    return {
      instanceId: nextId("sl-lcm"),
      worldId,
      hostId,
      band,
      topicId: "sl-lcm-sync",
      nerdcTag: "NERDC P4-6 Lowest Common Multiple (LCM)",
      topicLabel: { en: "Inverter blink LCM", pcm: "Two light blink LCM" },
      prompt: {
        en: `Light A blinks every ${a} s and Light B every ${b} s. After how many seconds will they blink together again?`,
        pcm: `Light A blink every ${a} s, Light B every ${b} s. After how many seconds dem go blink together again?`,
      },
      hint: {
        en: `List multiples of ${a} and ${b} until you hit the first match.`,
        pcm: `Write times-table of ${a} and ${b}, pick first match.`,
      },
      workingSteps: {
        en: [
          `Multiples of ${b}: ${b}, ${b * 2}, ${b * 3}...`,
          `First shared multiple of ${a} and ${b} = LCM = ${lcm} s.`,
        ],
        pcm: [
          `${b} table: ${b}, ${b * 2}, ${b * 3}...`,
          `First match for ${a} & ${b} na ${lcm} s.`,
        ],
      },
      rightReaction: {
        en: `Synchronised at ${lcm} s. Zero phase drift.`,
        pcm: `${lcm} s match sharp! Two light blink same second.`,
      },
      wrongReaction: {
        en: `Do not multiply blindly when a smaller shared multiple exists.`,
        pcm: `Find smallest number wey ${a} and ${b} divide clean.`,
      },
      interaction: { kind: "keypad", answer: String(lcm), unit: "s" },
      displayAnswer: `${lcm} s`,
    };
  };

  const makeP4Hcf = (): GeneratedProblem => {
    const pairs = [
      [12, 18],
      [16, 24],
      [18, 27],
      [20, 30],
    ] as const;
    const [a, b] = rng.pick(pairs);
    const ans = gcd(a, b);
    const lcmVal = (a * b) / ans;
    const { options: opts, correctId } = buildChoices(
      rng,
      { en: `${ans} kits`, pcm: `${ans} pack` },
      [
        { en: `${Math.max(2, Math.floor(ans / 2))} kits`, pcm: `${Math.max(2, Math.floor(ans / 2))} pack` },
        { en: `${a} kits`, pcm: `${a} pack` },
        { en: `${b} kits`, pcm: `${b} pack` },
        { en: `${lcmVal} kits`, pcm: `${lcmVal} pack` },
      ],
    );
    return {
      instanceId: nextId("sl-hcf"),
      worldId,
      hostId,
      band,
      topicId: "sl-hcf-pack",
      nerdcTag: "NERDC P4-6 Highest Common Factor (HCF)",
      topicLabel: { en: "Pack solar kits (HCF)", pcm: "Largest pack (HCF)" },
      prompt: {
        en: `Pack ${a} bulbs and ${b} wires equally into identical kits with no spare. What is the greatest number of kits?`,
        pcm: `Share ${a} bulbs and ${b} wires inside equal kits, nothing remain. Wetin be the biggest kit count?`,
      },
      hint: {
        en: `Find the highest factor dividing both ${a} and ${b} cleanly.`,
        pcm: `Find biggest number wey fit divide ${a} and ${b} clean.`,
      },
      workingSteps: {
        en: [
          `Factors dividing ${a} and ${b}: 1, 2..., ${ans}.`,
          `Highest Common Factor (HCF) = ${ans}.`,
        ],
        pcm: [
          `Biggest number wey divide ${a} and ${b} = ${ans}.`,
          `HCF = ${ans}.`,
        ],
      },
      rightReaction: {
        en: `${ans} identical lab kits packed with zero waste.`,
        pcm: `${ans} kit complete! Nothing remain for table.`,
      },
      wrongReaction: {
        en: `Look for the biggest whole number dividing both ${a} and ${b}.`,
        pcm: `Find biggest number wey divide ${a} and ${b} no remainder.`,
      },
      interaction: { kind: "choice", options: opts, correctId },
      displayAnswer: `${ans}`,
    };
  };

  const makeP4PrimeFactor = (): GeneratedProblem => {
    const cases = [
      { n: 12, ans: "2 × 2 × 3", w: ["2 × 6", "2 × 3 × 3", "3 × 4"] },
      { n: 18, ans: "2 × 3 × 3", w: ["2 × 9", "2 × 2 × 3", "3 × 6"] },
      { n: 24, ans: "2 × 2 × 2 × 3", w: ["2 × 3 × 4", "2 × 2 × 6", "2 × 2 × 3 × 3"] },
      { n: 30, ans: "2 × 3 × 5", w: ["5 × 6", "2 × 3 × 3", "3 × 10"] },
      { n: 36, ans: "2 × 2 × 3 × 3", w: ["4 × 9", "2 × 2 × 3", "2 × 3 × 3 × 3"] },
      { n: 45, ans: "3 × 3 × 5", w: ["5 × 9", "3 × 5 × 5", "2 × 3 × 5"] },
    ] as const;
    const c = rng.pick(cases);
    const { options: opts, correctId } = buildChoices(
      rng,
      { en: c.ans, pcm: c.ans },
      c.w.map((v) => ({ en: v, pcm: v })),
    );
    return {
      instanceId: nextId("sl-pfac"),
      worldId,
      hostId,
      band,
      topicId: "sl-prime-factor",
      nerdcTag: "NERDC P4-6 Prime Factorisation",
      topicLabel: { en: "Prime factor product", pcm: "Break down prime factors" },
      prompt: {
        en: `Express ${c.n} as a product of prime factors.`,
        pcm: `Write ${c.n} as prime factors multiplying together.`,
      },
      hint: {
        en: `Every number in the product must be a prime (2, 3, 5, 7...).`,
        pcm: `Every number inside answer must be prime (2, 3, 5, 7).`,
      },
      workingSteps: {
        en: [
          `Divide ${c.n} repeatedly by primes 2, 3, 5.`,
          `${c.n} = ${c.ans}.`,
        ],
        pcm: [
          `Divide ${c.n} with small prime numbers 2, 3, 5.`,
          `${c.n} = ${c.ans}.`,
        ],
      },
      rightReaction: {
        en: `${c.n} = ${c.ans} factored down to pure primes!`,
        pcm: `${c.n} = ${c.ans} sharp! Prime tree confirm.`,
      },
      wrongReaction: {
        en: `Split composite numbers like 4, 6, 9 further into primes.`,
        pcm: `Break 4, 6, or 9 further so only prime numbers remain.`,
      },
      interaction: { kind: "choice", options: opts, correctId },
      displayAnswer: c.ans,
    };
  };

  const makeP4RomanNum = (): GeneratedProblem => {
    const cases = [
      { rom: "XIV", val: 14 },
      { rom: "XIX", val: 19 },
      { rom: "XXIV", val: 24 },
      { rom: "XXIX", val: 29 },
      { rom: "XLII", val: 42 },
      { rom: "XLIX", val: 49 },
      { rom: "LXVII", val: 67 },
      { rom: "LXXIV", val: 74 },
      { rom: "XCIV", val: 94 },
      { rom: "CXV", val: 115 },
    ] as const;
    const c = rng.pick(cases);
    return {
      instanceId: nextId("sl-rom"),
      worldId,
      hostId,
      band,
      topicId: "sl-roman-num",
      nerdcTag: "NERDC P4-6 Roman Numerals",
      topicLabel: { en: "Decode Roman numerals", pcm: "Read Roman numerals" },
      prompt: {
        en: `Circuit plate is stamped ${c.rom}. Write this Roman numeral as a standard number.`,
        pcm: `Circuit stamp show ${c.rom}. Write dis Roman numeral in normal number.`,
      },
      hint: {
        en: `I=1, V=5, X=10, L=50, C=100. Smaller before larger subtracts.`,
        pcm: `I=1, V=5, X=10, L=50, C=100. Small letter before big dey subtract.`,
      },
      workingSteps: {
        en: [
          `Break ${c.rom} into additive/subtractive chunks (IV=4, IX=9, XL=40, XC=90).`,
          `${c.rom} = ${c.val}.`,
        ],
        pcm: [
          `Read ${c.rom} piece by piece (IV=4, IX=9, XL=40, XC=90).`,
          `${c.rom} = ${c.val}.`,
        ],
      },
      rightReaction: {
        en: `${c.rom} = ${c.val} decoded cleanly!`,
        pcm: `${c.rom} = ${c.val} confirm! Roman dial read well.`,
      },
      wrongReaction: {
        en: `Check subtractive pairs like IV (4), IX (9), XL (40), XC (90).`,
        pcm: `Remember IV na 4, IX na 9, XL na 40, XC na 90.`,
      },
      diagram: { kind: "sequence-tiles", terms: c.rom.split("") },
      interaction: { kind: "keypad", answer: String(c.val) },
      displayAnswer: String(c.val),
    };
  };

  const makeJssBinary = (): GeneratedProblem => {
    const target = rng.int(5, 29);
    const bits = [16, 8, 4, 2, 1] as const;
    const binStr = target.toString(2).padStart(5, "0");
    return {
      instanceId: nextId("sl-bin"),
      worldId,
      hostId,
      band,
      topicId: "sl-binary-switch",
      nerdcTag: "NERDC JSS Number Bases (Base 10 to Base 2)",
      topicLabel: { en: "Solar Base-2 switches", pcm: "Base-2 switch board" },
      prompt: {
        en: `Power bus needs ${target} W. Toggle ON the Base-2 switches totaling ${target}.`,
        pcm: `Board need ${target} W. On the Base-2 switches wey add reach ${target}.`,
      },
      hint: {
        en: `Pick biggest power of 2 (16, 8, 4, 2, 1) inside ${target}, repeat.`,
        pcm: `Pick biggest switch inside ${target}, use what remain fill next.`,
      },
      workingSteps: {
        en: [
          `Split ${target} into powers of 2 from left [16, 8, 4, 2, 1].`,
          `Binary bits ${binStr}₂ equal ${target}₁₀.`,
        ],
        pcm: [
          `Break ${target} use [16, 8, 4, 2, 1].`,
          `Switch bits ${binStr}₂ = ${target}.`,
        ],
      },
      rightReaction: {
        en: `${binStr}₂ = ${target} W live on grid.`,
        pcm: `${binStr}₂ = ${target} W shine bright!`,
      },
      wrongReaction: {
        en: `Check total watts shown under your active switches vs ${target}.`,
        pcm: `Look total watts under switch compare with ${target}.`,
      },
      interaction: {
        kind: "binary-switches",
        bits,
        targetDecimal: target,
      },
      displayAnswer: `${binStr}₂`,
    };
  };

  const makeJssStdForm = (): GeneratedProblem => {
    if (rng.int(0, 1) === 1) {
      const smallCases = [
        { dec: "0.0024", coeff: 2.4, exp: -3 },
        { dec: "0.00036", coeff: 3.6, exp: -4 },
        { dec: "0.0045", coeff: 4.5, exp: -3 },
        { dec: "0.00072", coeff: 7.2, exp: -4 },
      ] as const;
      const sc = rng.pick(smallCases);
      const ans = `${sc.coeff} × 10^${sc.exp}`;
      const { options: opts, correctId } = buildChoices(
        rng,
        { en: ans, pcm: ans },
        [
          { en: `${sc.coeff} × 10^${Math.abs(sc.exp)}`, pcm: `${sc.coeff} × 10^${Math.abs(sc.exp)}` },
          { en: `${sc.coeff} × 10^${sc.exp - 1}`, pcm: `${sc.coeff} × 10^${sc.exp - 1}` },
          { en: `${sc.coeff} × 10^${sc.exp + 1}`, pcm: `${sc.coeff} × 10^${sc.exp + 1}` },
          { en: `${sc.coeff * 10} × 10^${sc.exp - 1}`, pcm: `${sc.coeff * 10} × 10^${sc.exp - 1}` },
        ],
      );
      return {
        instanceId: nextId("sl-stds"),
        worldId,
        hostId,
        band,
        topicId: "sl-std-form",
        nerdcTag: "NERDC JSS Standard Form (Small Decimals)",
        topicLabel: { en: "Standard form grid watts", pcm: "Write number in standard form" },
        prompt: {
          en: `Diode leakage current is ${sc.dec} A. Write ${sc.dec} in standard form.`,
          pcm: `Diode current na ${sc.dec} A. Write ${sc.dec} in standard form.`,
        },
        hint: {
          en: `Move the decimal point right until the first digit is between 1 and 10; use a negative power.`,
          pcm: `Shift dot go right stay between 1 and 10; count steps put minus power.`,
        },
        workingSteps: {
          en: [
            `A between 1 and 10 is ${sc.coeff}.`,
            `Decimal moves ${Math.abs(sc.exp)} places right -> ${ans}.`,
          ],
          pcm: [
            `First part na ${sc.coeff} (between 1 and 10).`,
            `Dot move ${Math.abs(sc.exp)} steps right -> ${ans}.`,
          ],
        },
        rightReaction: {
          en: `${ans} A! Negative index standard form nailed.`,
          pcm: `${ans} confirm! Small decimal standard form sharp.`,
        },
        wrongReaction: {
          en: `Decimals smaller than 1 have a negative exponent on 10.`,
          pcm: `Number wey small pass 1 dey get minus power on 10.`,
        },
        interaction: { kind: "choice", options: opts, correctId },
        displayAnswer: ans,
      };
    }

    const coeff = rng.pick([2.4, 3.6, 4.5, 7.2] as const);
    const exp = rng.pick([4, 5] as const);
    const num = Math.round(coeff * 10 ** exp);
    const numStr = num.toLocaleString("en-US");
    const { options: opts, correctId } = buildChoices(
      rng,
      { en: `${coeff} × 10^${exp}`, pcm: `${coeff} × 10^${exp}` },
      [
        { en: `${coeff} × 10^${exp - 1}`, pcm: `${coeff} × 10^${exp - 1}` },
        { en: `${coeff} × 10^${exp + 1}`, pcm: `${coeff} × 10^${exp + 1}` },
        { en: `${coeff * 10} × 10^${exp - 1}`, pcm: `${coeff * 10} × 10^${exp - 1}` },
        { en: `${coeff} × 10^${exp + 2}`, pcm: `${coeff} × 10^${exp + 2}` },
      ],
    );
    return {
      instanceId: nextId("sl-std"),
      worldId,
      hostId,
      band,
      topicId: "sl-std-form",
      nerdcTag: "NERDC JSS Standard Form",
      topicLabel: { en: "Standard form grid watts", pcm: "Write big number short" },
      prompt: {
        en: `Solar array yields ${numStr} W. Write ${numStr} in standard form.`,
        pcm: `Solar panel give ${numStr} W. Write ${numStr} in standard form.`,
      },
      hint: {
        en: `Move point until first number lies between 1 and 10; count steps.`,
        pcm: `Shift dot stay between 1 and 10, then count steps.`,
      },
      workingSteps: {
        en: [
          `Number A between 1 and 10 is ${coeff}.`,
          `Decimal shifts ${exp} places left -> ${coeff} × 10^${exp}.`,
        ],
        pcm: [
          `First digit stay ${coeff} (between 1 and 10).`,
          `Move ${exp} places -> ${coeff} × 10^${exp}.`,
        ],
      },
      rightReaction: {
        en: `${coeff} × 10^${exp} W compact and accurate.`,
        pcm: `${coeff} × 10^${exp} confirm! Neat standard form.`,
      },
      wrongReaction: {
        en: `Standard form requires 1 <= A < 10 before × 10^n.`,
        pcm: `Front number must dey between 1 and 10, count decimal shift.`,
      },
      interaction: { kind: "choice", options: opts, correctId },
      displayAnswer: `${coeff} × 10^${exp}`,
    };
  };

  const makeJssBaseConvert = (): GeneratedProblem => {
    const mode = rng.int(0, 2);
    if (mode === 0) {
      const dec = rng.int(17, 30);
      const bin = dec.toString(2);
      return {
        instanceId: nextId("sl-b2d"),
        worldId,
        hostId,
        band,
        topicId: "sl-base-convert",
        nerdcTag: "NERDC JSS Number Bases (Base 2 to Base 10)",
        topicLabel: { en: "Convert number bases", pcm: "Convert Base 2 & Base 5" },
        prompt: {
          en: `Convert the binary signal ${bin}₂ from Base 2 to Base 10.`,
          pcm: `Change binary ${bin}₂ from Base 2 go Base 10.`,
        },
        hint: {
          en: `Multiply each bit from right to left by 1, 2, 4, 8, 16 and sum.`,
          pcm: `Times each bit from right by 1, 2, 4, 8, 16 then add.`,
        },
        workingSteps: {
          en: [
            `Bits ${bin.split("").join(" ")} correspond to place values [16, 8, 4, 2, 1].`,
            `Sum of active weights = ${dec}₁₀.`,
          ],
          pcm: [
            `Place values [16, 8, 4, 2, 1] match ${bin}.`,
            `Add active ones = ${dec}.`,
          ],
        },
        rightReaction: {
          en: `${bin}₂ = ${dec}₁₀ decoded on the dot!`,
          pcm: `${bin}₂ = ${dec} confirm! Base-2 neat.`,
        },
        wrongReaction: {
          en: `Add powers of 2 only where the binary digit is 1.`,
          pcm: `Add powers of 2 only for position wey get 1.`,
        },
        diagram: { kind: "sequence-tiles", terms: bin.split("") },
        interaction: { kind: "keypad", answer: String(dec) },
        displayAnswer: `${dec}₁₀`,
      };
    }

    if (mode === 1) {
      const tens5 = rng.int(2, 4);
      const ones5 = rng.int(1, 4);
      const dec = tens5 * 5 + ones5;
      return {
        instanceId: nextId("sl-b5d"),
        worldId,
        hostId,
        band,
        topicId: "sl-base-convert",
        nerdcTag: "NERDC JSS Number Bases (Base 5 to Base 10)",
        topicLabel: { en: "Convert number bases", pcm: "Convert Base 2 & Base 5" },
        prompt: {
          en: `Convert ${tens5}${ones5}₅ from Base 5 to Base 10.`,
          pcm: `Change ${tens5}${ones5}₅ from Base 5 go Base 10.`,
        },
        hint: {
          en: `Expand using powers of 5: (${tens5} × 5¹) + (${ones5} × 5⁰).`,
          pcm: `Do (${tens5} × 5) + (${ones5} × 1).`,
        },
        workingSteps: {
          en: [
            `${tens5} × 5 = ${tens5 * 5}, ${ones5} × 1 = ${ones5}.`,
            `${tens5 * 5} + ${ones5} = ${dec}₁₀.`,
          ],
          pcm: [
            `${tens5} × 5 = ${tens5 * 5}.`,
            `${tens5 * 5} + ${ones5} = ${dec}.`,
          ],
        },
        rightReaction: {
          en: `${tens5}${ones5}₅ = ${dec}₁₀! Clean Base-5 conversion.`,
          pcm: `${tens5}${ones5}₅ = ${dec} confirm! Base-5 sharp.`,
        },
        wrongReaction: {
          en: `First digit counts 5s, not 10s: multiply ${tens5} by 5.`,
          pcm: `Front digit na 5s, no be 10s: do ${tens5} × 5 + ${ones5}.`,
        },
        interaction: { kind: "keypad", answer: String(dec) },
        displayAnswer: `${dec}₁₀`,
      };
    }

    const dec = rng.int(9, 15);
    const bin = dec.toString(2);
    return {
      instanceId: nextId("sl-d2b"),
      worldId,
      hostId,
      band,
      topicId: "sl-base-convert",
      nerdcTag: "NERDC JSS Number Bases (Base 10 to Base 2)",
      topicLabel: { en: "Convert number bases", pcm: "Convert Base 2 & Base 5" },
      prompt: {
        en: `Convert ${dec}₁₀ to Base 2 (enter the 4 binary digits only).`,
        pcm: `Change ${dec} from Base 10 go Base 2 (type the 4 binary digits).`,
      },
      hint: {
        en: `Divide ${dec} repeatedly by 2 and read remainders from bottom up.`,
        pcm: `Divide ${dec} by 2 step by step, read remainder from bottom up.`,
      },
      workingSteps: {
        en: [
          `Split ${dec} using [8, 4, 2, 1].`,
          `Binary digits = ${bin}₂.`,
        ],
        pcm: [
          `Break ${dec} with [8, 4, 2, 1].`,
          `Base-2 digits = ${bin}.`,
        ],
      },
      rightReaction: {
        en: `${dec}₁₀ = ${bin}₂! Clean binary encoding.`,
        pcm: `${dec} = ${bin}₂ confirm! Clean binary.`,
      },
      wrongReaction: {
        en: `Use 8, 4, 2, 1 weights; write 1 for used, 0 for unused.`,
        pcm: `Use 8, 4, 2, 1; put 1 if e enter, 0 if e no enter.`,
      },
      interaction: { kind: "keypad", answer: bin },
      displayAnswer: `${bin}₂`,
    };
  };

  const makeJssIneqGrid = (): GeneratedProblem => {
    const mode = rng.int(0, 2);
    if (mode === 0) {
      const a = rng.pick([2, 3] as const);
      const x0 = rng.pick([3, 4, 5, 6] as const);
      const c = rng.pick([2, 4, 5] as const);
      const rhs = a * x0 + c;
      const ans = `x >= ${x0}`;
      const { options: opts, correctId } = buildChoices(
        rng,
        { en: ans, pcm: ans },
        [
          { en: `x <= ${x0}`, pcm: `x <= ${x0}` },
          { en: `x >= ${x0 + a}`, pcm: `x >= ${x0 + a}` },
          { en: `x < ${x0}`, pcm: `x < ${x0}` },
          { en: `x >= ${rhs}`, pcm: `x >= ${rhs}` },
        ],
      );
      return {
        instanceId: nextId("sl-ineqc"),
        worldId,
        hostId,
        band,
        topicId: "sl-ineq-grid",
        nerdcTag: "NERDC JSS Linear Inequalities",
        topicLabel: { en: "Solve linear inequality", pcm: "Solve inequality" },
        prompt: {
          en: `Inverter load must obey ${a}x + ${c} >= ${rhs}. Solve for x.`,
          pcm: `Load obey ${a}x + ${c} >= ${rhs}. Solve for x.`,
        },
        hint: {
          en: `Subtract ${c} from both sides, then divide by ${a}.`,
          pcm: `Comot ${c} from both side first, divide by ${a}.`,
        },
        workingSteps: {
          en: [
            `${a}x >= ${rhs} − ${c} -> ${a}x >= ${a * x0}.`,
            `Divide by ${a}: x >= ${x0}.`,
          ],
          pcm: [
            `${a}x >= ${a * x0}.`,
            `Divide by ${a}: x >= ${x0}.`,
          ],
        },
        rightReaction: {
          en: `x >= ${x0} keeps the solar bus stable!`,
          pcm: `x >= ${x0} confirm! Grid stable.`,
        },
        wrongReaction: {
          en: `Keep the >= sign pointing the same way when dividing by positive ${a}.`,
          pcm: `Sign >= no dey flip when you divide by positive ${a}.`,
        },
        interaction: { kind: "choice", options: opts, correctId },
        displayAnswer: ans,
      };
    }

    if (mode === 1) {
      // Negative coefficient inequality: sign flips when dividing by -a
      const a = rng.pick([2, 3] as const);
      const x0 = rng.pick([2, 3, 4, 5] as const);
      const c = rng.pick([14, 16, 18, 20] as const);
      const rhs = c - a * x0;
      const ans = `x <= ${x0}`;
      const { options: opts, correctId } = buildChoices(
        rng,
        { en: ans, pcm: ans },
        [
          { en: `x >= ${x0}`, pcm: `x >= ${x0}` },
          { en: `x <= -${x0}`, pcm: `x <= -${x0}` },
          { en: `x >= -${x0}`, pcm: `x >= -${x0}` },
          { en: `x < ${x0 + 2}`, pcm: `x < ${x0 + 2}` },
        ],
      );
      return {
        instanceId: nextId("sl-ineqn"),
        worldId,
        hostId,
        band,
        topicId: "sl-ineq-grid",
        nerdcTag: "NERDC JSS Linear Inequalities (Negative Coefficient)",
        topicLabel: { en: "Solve linear inequality", pcm: "Solve inequality" },
        prompt: {
          en: `Solve the inequality ${c} − ${a}x >= ${rhs} for x.`,
          pcm: `Solve inequality ${c} − ${a}x >= ${rhs} for x.`,
        },
        hint: {
          en: `Subtract ${c} from both sides, then reverse the inequality sign when dividing by −${a}.`,
          pcm: `Comot ${c} first; remember sign >= go turn <= when you divide by −${a}.`,
        },
        workingSteps: {
          en: [
            `−${a}x >= ${rhs} − ${c} => −${a}x >= −${a * x0}.`,
            `Divide by −${a} and flip sign: x <= ${x0}.`,
          ],
          pcm: [
            `−${a}x >= −${a * x0}.`,
            `Divide by −${a}, flip sign: x <= ${x0}.`,
          ],
        },
        rightReaction: {
          en: `${ans} exact! Inequality sign flipped cleanly on negative division.`,
          pcm: `${ans} sharp! Sign turn well when dividing by minus.`,
        },
        wrongReaction: {
          en: `Dividing both sides by negative −${a} reverses >= into <=.`,
          pcm: `When you divide by −${a}, sign >= must flip to <=.`,
        },
        interaction: { kind: "choice", options: opts, correctId },
        displayAnswer: ans,
      };
    }

    const c = rng.pick([1, 3, 5] as const);
    const k = rng.pick([4, 5, 6, 7] as const);
    const rhs = 2 * k + c + 1;
    return {
      instanceId: nextId("sl-ineqk"),
      worldId,
      hostId,
      band,
      topicId: "sl-ineq-grid",
      nerdcTag: "NERDC JSS Integer Solutions to Inequalities",
      topicLabel: { en: "Solve linear inequality", pcm: "Solve inequality" },
      prompt: {
        en: `Find the LARGEST whole number x satisfying 2x + ${c} < ${rhs}.`,
        pcm: `Find BIGGEST whole number x wey satisfy 2x + ${c} < ${rhs}.`,
      },
      hint: {
        en: `Subtract ${c} from ${rhs}, divide by 2, then pick the largest whole integer strictly below that bound.`,
        pcm: `Comot ${c} from ${rhs}, divide by 2, then pick biggest whole number under that limit.`,
      },
      workingSteps: {
        en: [
          `2x < ${rhs} − ${c} -> 2x < ${2 * k + 1} -> x < ${k}.5.`,
          `Largest whole number below ${k}.5 is ${k}.`,
        ],
        pcm: [
          `2x < ${2 * k + 1} -> x < ${k}.5.`,
          `Biggest whole number = ${k}.`,
        ],
      },
      rightReaction: {
        en: `x = ${k} checks out (2×${k} + ${c} = ${2 * k + c} < ${rhs}).`,
        pcm: `x = ${k} confirm! Highest valid whole number.`,
      },
      wrongReaction: {
        en: `Isolate x first by solving 2x < ${rhs - c}, then step down to the whole integer.`,
        pcm: `Solve 2x < ${rhs - c} first, then pick whole number under that limit.`,
      },
      interaction: { kind: "keypad", answer: String(k) },
      displayAnswer: String(k),
    };
  };

  const makeSssVenn = (): GeneratedProblem => {
    const both = rng.int(6, 14);
    const onlyA = rng.int(8, 16);
    const onlyB = rng.int(7, 15);
    const countA = onlyA + both;
    const countB = onlyB + both;
    if (rng.int(0, 1) === 1) {
      const neither = rng.int(3, 7);
      const total = onlyA + both + onlyB + neither;
      const union = total - neither;
      return {
        instanceId: nextId("sl-venno"),
        worldId,
        hostId,
        band,
        track: "core",
        topicId: "sl-venn-sets",
        nerdcTag: "NERDC SSS Sets & Universal Complement",
        topicLabel: { en: "Venn overlap n(A ∩ B)", pcm: "Venn intersection" },
        prompt: {
          en: `In a class of ${total}, ${countA} learn Python, ${countB} learn Solar, and ${neither} learn neither. How many learn both?`,
          pcm: `Out of ${total} students, ${countA} do Python, ${countB} do Solar, and ${neither} no do any. Find both.`,
        },
        hint: {
          en: `First find n(P ∪ S) = total − neither, then compute n(P) + n(S) − n(P ∪ S).`,
          pcm: `Comot ${neither} from ${total} first get union, then do n(P) + n(S) minus union.`,
        },
        workingSteps: {
          en: [
            `n(P ∪ S) = ${total} − ${neither} = ${union}.`,
            `Both = ${countA} + ${countB} − ${union} = ${both}.`,
          ],
          pcm: [
            `At least one = ${total} − ${neither} = ${union}.`,
            `Both = ${countA} + ${countB} − ${union} = ${both}.`,
          ],
        },
        rightReaction: {
          en: `${both} students take both! Complement and overlap balanced.`,
          pcm: `${both} students confirm! Venn circle and outside balance.`,
        },
        wrongReaction: {
          en: `Subtract ${neither} outside students from ${total} before applying the overlap formula.`,
          pcm: `Comot ${neither} wey dey outside from ${total} first.`,
        },
        diagram: {
          kind: "venn-2",
          setALabel: `Python (${countA})`,
          setBLabel: `Solar (${countB})`,
          onlyA: "?",
          both: "x",
          onlyB: "?",
          outside: `${neither}`,
        },
        interaction: { kind: "keypad", answer: String(both) },
        displayAnswer: `${both}`,
      };
    }

    const total = onlyA + both + onlyB;
    return {
      instanceId: nextId("sl-venn"),
      worldId,
      hostId,
      band,
      track: "core",
      topicId: "sl-venn-sets",
      nerdcTag: "NERDC SSS Sets & 2-Circle Venn Diagrams",
      topicLabel: { en: "Venn overlap n(A ∩ B)", pcm: "Venn intersection" },
      prompt: {
        en: `Out of ${total} coding students, ${countA} learn Python and ${countB} learn Solar. All study at least one. Find both.`,
        pcm: `Inside ${total} students, ${countA} do Python, ${countB} do Solar. All do at least one. Find both.`,
      },
      hint: {
        en: `Use n(A ∩ B) = n(A) + n(B) − n(A ∪ B).`,
        pcm: `Add Python and Solar counts, then subtract total students.`,
      },
      workingSteps: {
        en: [
          `Double-counted sum = ${countA} + ${countB} = ${countA + countB}.`,
          `Overlap n(P ∩ S) = ${countA + countB} − ${total} = ${both}.`,
        ],
        pcm: [
          `Add dem = ${countA} + ${countB} = ${countA + countB}.`,
          `Both = ${countA + countB} − ${total} = ${both}.`,
        ],
      },
      rightReaction: {
        en: `${both} students take both tracks. Venn rings sum to ${total}.`,
        pcm: `${both} student dey do two of dem! Venn circle balance.`,
      },
      wrongReaction: {
        en: `Any excess above ${total} comes from students counted in both circles.`,
        pcm: `Subtract ${total} from (${countA} + ${countB}) to find middle.`,
      },
      diagram: {
        kind: "venn-2",
        setALabel: `Python (${countA})`,
        setBLabel: `Solar (${countB})`,
        onlyA: "?",
        both: "x",
        onlyB: "?",
      },
      interaction: { kind: "keypad", answer: String(both) },
      displayAnswer: `${both}`,
    };
  };

  const makeSssMatrix = (): GeneratedProblem => {
    if (rng.int(0, 1) === 1) {
      // Singular matrix (|M| = 0) -> find unknown entry k
      const b = rng.pick([2, 3, 4] as const);
      const mult = rng.pick([-2, 2, 3] as const);
      const a = b * mult;
      const d = rng.pick([2, 3, 4, 5] as const);
      const k = d * mult;
      return {
        instanceId: nextId("sl-mats"),
        worldId,
        hostId,
        band,
        track: "core",
        topicId: "sl-matrix-det",
        nerdcTag: "NERDC SSS Singular 2x2 Matrix",
        topicLabel: { en: "2x2 matrix determinant", pcm: "2x2 determinant" },
        prompt: {
          en: `Matrix M = [[${a}, ${b}], [k, ${d}]] is singular (determinant |M| = 0). Find k.`,
          pcm: `Matrix M = [[${a}, ${b}], [k, ${d}]] get determinant |M| = 0. Find k.`,
        },
        hint: {
          en: `A singular matrix has ad − bc = 0. Set (${a})(${d}) − (${b})k = 0.`,
          pcm: `Singular matrix mean ad − bc = 0. Solve (${a})(${d}) − (${b})k = 0.`,
        },
        workingSteps: {
          en: [
            `Set |M| = (${a})(${d}) − (${b})k = 0 => ${a * d} − ${b}k = 0.`,
            `k = ${a * d} / ${b} = ${k}.`,
          ],
          pcm: [
            `${a * d} − ${b}k = 0.`,
            `k = ${a * d} / ${b} = ${k}.`,
          ],
        },
        rightReaction: {
          en: `k = ${k} makes |M| = 0! Singular matrix condition nailed.`,
          pcm: `k = ${k} confirm! Determinant equal zero.`,
        },
        wrongReaction: {
          en: `Equate main diagonal product ${a * d} to anti-diagonal product ${b}k.`,
          pcm: `Set ${b}k = ${a * d}, then divide by ${b}.`,
        },
        interaction: { kind: "keypad", answer: String(k), allowNegative: true },
        displayAnswer: String(k),
      };
    }

    const a = rng.int(2, 6);
    const d = rng.int(2, 6);
    const b = rng.int(1, 5);
    const c = rng.int(-2, 4);
    const det = a * d - b * c;
    return {
      instanceId: nextId("sl-mat"),
      worldId,
      hostId,
      band,
      track: "core",
      topicId: "sl-matrix-det",
      nerdcTag: "NERDC SSS 2x2 Matrix Determinant",
      topicLabel: { en: "2x2 matrix determinant", pcm: "2x2 determinant" },
      prompt: {
        en: `Compute the determinant |M| = ad − bc of the circuit matrix.`,
        pcm: `Find determinant |M| = ad − bc of this 2×2 matrix.`,
      },
      hint: {
        en: `Multiply main diagonal (top-left × bottom-right) minus anti-diagonal (top-right × bottom-left).`,
        pcm: `Multiply main diagonal (a × d) minus other diagonal (b × c).`,
      },
      workingSteps: {
        en: [
          `Main ad = ${a} × ${d} = ${a * d}. Anti-diagonal bc = ${b} × ${c} = ${b * c}.`,
          `|M| = ${a * d} − (${b * c}) = ${det}.`,
        ],
        pcm: [
          `ad = ${a * d}, bc = ${b * c}.`,
          `|M| = ${a * d} − (${b * c}) = ${det}.`,
        ],
      },
      rightReaction: {
        en: `Determinant |M| = ${det}. Signal matrix solved.`,
        pcm: `Determinant ${det} confirm! WAEC matrix clean.`,
      },
      wrongReaction: {
        en: `Watch signs carefully: subtract b × c from a × d.`,
        pcm: `Check minus sign: do (${a}×${d}) − (${b}×${c}).`,
      },
      diagram: { kind: "matrix-2x2", a, b, c, d },
      interaction: {
        kind: "keypad",
        answer: String(det),
        allowNegative: true,
      },
      displayAnswer: `${det}`,
    };
  };

  const makeSssProbGrid = (): GeneratedProblem => {
    const cases = [
      { k: 3, n: 8 },
      { k: 2, n: 5 },
      { k: 3, n: 5 },
      { k: 4, n: 7 },
      { k: 5, n: 8 },
      { k: 3, n: 10 },
      { k: 7, n: 10 },
      { k: 5, n: 12 },
      { k: 7, n: 12 },
    ] as const;
    const c = rng.pick(cases);
    const other = c.n - c.k;
    const ans = `${c.k}/${c.n}`;
    return {
      instanceId: nextId("sl-prob"),
      worldId,
      hostId,
      band,
      track: "core",
      topicId: "sl-prob-grid",
      nerdcTag: "NERDC SSS Probability as Exact Fraction",
      topicLabel: { en: "Probability fraction", pcm: "Chance fraction (a/b)" },
      prompt: {
        en: `A crate holds ${c.k} 12V cells and ${other} 24V cells. What is the probability of picking a 12V cell? (Enter a/b)`,
        pcm: `Crate get ${c.k} 12V cells and ${other} 24V cells. Wetin be the probability to pick 12V cell? (Type a/b)`,
      },
      hint: {
        en: `Add both groups to find total cells, then write favourable over total.`,
        pcm: `Add both group find total cells first, then put 12V count over total.`,
      },
      workingSteps: {
        en: [
          `Total cells = ${c.k} + ${other} = ${c.n}.`,
          `P(12V) = ${c.k} / ${c.n}.`,
        ],
        pcm: [
          `All cells = ${c.k} + ${other} = ${c.n}.`,
          `P(12V) = ${ans}.`,
        ],
      },
      rightReaction: {
        en: `P = ${ans} exact! Clean probability fraction.`,
        pcm: `P = ${ans} confirm! Probability sharp.`,
      },
      wrongReaction: {
        en: `Divide target count (${c.k}) by TOTAL (${c.n}), not by ${other}.`,
        pcm: `Put ${c.k} over TOTAL ${c.n}, no be over ${other}.`,
      },
      diagram: {
        kind: "market-crate",
        items: [
          { label: { en: "12V cells", pcm: "12V cells" }, value: `${c.k}`, accent: "leaf" },
          { label: { en: "24V cells", pcm: "24V cells" }, value: `${other}`, accent: "adire" },
        ],
      },
      interaction: { kind: "keypad", answer: ans, allowFraction: true },
      displayAnswer: ans,
    };
  };

  const makeSssPermComb = (): GeneratedProblem => {
    const mode = rng.int(0, 3);
    if (mode === 0) {
      const perms = [
        { n: 4, r: 2, ans: 12 },
        { n: 5, r: 2, ans: 20 },
        { n: 5, r: 3, ans: 60 },
        { n: 6, r: 2, ans: 30 },
        { n: 4, r: 3, ans: 24 },
      ] as const;
      const p = rng.pick(perms);
      return {
        instanceId: nextId("sl-perm"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "sl-perm-comb",
        nerdcTag: "NERDC Further Maths — Permutations (ⁿPᵣ)",
        topicLabel: { en: "Permutations & combinations", pcm: "Further: ⁿPᵣ & ⁿCᵣ" },
        prompt: {
          en: `Arrange ${p.r} out of ${p.n} distinct solar relays in a row. Compute ⁿPᵣ = ^${p.n}P_${p.r}.`,
          pcm: `Arrange ${p.r} from ${p.n} different relays in line. Calculate ^${p.n}P_${p.r}.`,
        },
        hint: {
          en: `Use ⁿPᵣ = n! / (n − r)!. Multiply ${p.r} factors down from ${p.n}.`,
          pcm: `Use ⁿPᵣ = n! / (n − r)!. Multiply ${p.r} numbers down from ${p.n}.`,
        },
        workingSteps: {
          en: [
            `^${p.n}P_${p.r} = ${p.n}! / (${p.n} − ${p.r})!`,
            `Equals ${p.ans} ordered arrangements.`,
          ],
          pcm: [
            `^${p.n}P_${p.r} = ${p.n}! / ${p.n - p.r}!`,
            `Total ways = ${p.ans}.`,
          ],
        },
        rightReaction: {
          en: `${p.ans} ordered sequences! Permutation nailed.`,
          pcm: `${p.ans} ways confirm! Permutation sharp.`,
        },
        wrongReaction: {
          en: `Order matters here, so do NOT divide by ${p.r}!.`,
          pcm: `Order matter for ⁿPᵣ, no divide by ${p.r}!.`,
        },
        diagram: {
          kind: "sequence-tiles",
          terms: [`n = ${p.n}`, `r = ${p.r}`, "Order matters"],
        },
        interaction: { kind: "keypad", answer: String(p.ans) },
        displayAnswer: String(p.ans),
      };
    }

    if (mode === 1) {
      const combs = [
        { n: 5, r: 2, ans: 10 },
        { n: 6, r: 2, ans: 15 },
        { n: 6, r: 3, ans: 20 },
        { n: 7, r: 2, ans: 21 },
        { n: 5, r: 3, ans: 10 },
        { n: 8, r: 2, ans: 28 },
      ] as const;
      const c = rng.pick(combs);
      return {
        instanceId: nextId("sl-comb"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "sl-perm-comb",
        nerdcTag: "NERDC Further Maths — Combinations (ⁿCᵣ)",
        topicLabel: { en: "Permutations & combinations", pcm: "Further: ⁿPᵣ & ⁿCᵣ" },
        prompt: {
          en: `Select a team of ${c.r} sensors from ${c.n} (order does not matter). Compute ^${c.n}C_${c.r}.`,
          pcm: `Pick ${c.r} sensors from ${c.n} (order no matter). Find ^${c.n}C_${c.r}.`,
        },
        hint: {
          en: `Use ⁿCᵣ = n! / (r!(n − r)!). Divide ^${c.n}P_${c.r} by ${c.r}!.`,
          pcm: `Use ⁿCᵣ = n! / (r!(n − r)!). Divide permutation by ${c.r}!.`,
        },
        workingSteps: {
          en: [
            `^${c.n}C_${c.r} = ${c.n}! / (${c.r}! × ${c.n - c.r}!).`,
            `Result = ${c.ans} teams.`,
          ],
          pcm: [
            `^${c.n}C_${c.r} = ${c.n}! / (${c.r}! × ${c.n - c.r}!).`,
            `Answer = ${c.ans}.`,
          ],
        },
        rightReaction: {
          en: `${c.ans} sensor combinations! Counting theory sharp.`,
          pcm: `${c.ans} teams confirm! Combination clean.`,
        },
        wrongReaction: {
          en: `Since order does not matter, remember to divide by r! = ${c.r}!.`,
          pcm: `Order no matter here, divide by ${c.r}! too.`,
        },
        diagram: {
          kind: "sequence-tiles",
          terms: [`n = ${c.n}`, `r = ${c.r}`, "Any order"],
        },
        interaction: { kind: "keypad", answer: String(c.ans) },
        displayAnswer: String(c.ans),
      };
    }

    if (mode === 2) {
      // Committee selection with role restriction (^mC_2 * ^kC_2)
      const commCases = [
        { m: 4, k: 3, cm: 6, ck: 3, ans: 18 },
        { m: 5, k: 3, cm: 10, ck: 3, ans: 30 },
        { m: 5, k: 4, cm: 10, ck: 6, ans: 60 },
        { m: 6, k: 3, cm: 15, ck: 3, ans: 45 },
      ] as const;
      const cc = rng.pick(commCases);
      return {
        instanceId: nextId("sl-comm"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "sl-perm-comb",
        nerdcTag: "NERDC Further Maths — Restricted Combinations",
        topicLabel: { en: "Permutations & combinations", pcm: "Further: ⁿPᵣ & ⁿCᵣ" },
        prompt: {
          en: `Form a 4-person solar crew of 2 engineers from ${cc.m} and 2 technicians from ${cc.k}. How many ways?`,
          pcm: `Pick 4-person crew: 2 engineers from ${cc.m} AND 2 technicians from ${cc.k}. How many ways?`,
        },
        hint: {
          en: `Compute ^${cc.m}C₂ and ^${cc.k}C₂ separately, then multiply them together.`,
          pcm: `Find ^${cc.m}C₂ and ^${cc.k}C₂ first, then multiply the two answers.`,
        },
        workingSteps: {
          en: [
            `Engineers: ^${cc.m}C₂ = ${cc.cm}. Technicians: ^${cc.k}C₂ = ${cc.ck}.`,
            `Total crews = ${cc.cm} × ${cc.ck} = ${cc.ans}.`,
          ],
          pcm: [
            `^${cc.m}C₂ = ${cc.cm}, ^${cc.k}C₂ = ${cc.ck}.`,
            `Total = ${cc.cm} × ${cc.ck} = ${cc.ans}.`,
          ],
        },
        rightReaction: {
          en: `${cc.ans} valid crews! Multiplication rule of combinations mastered.`,
          pcm: `${cc.ans} crews confirm! Restricted combination sharp.`,
        },
        wrongReaction: {
          en: `Multiply ^${cc.m}C₂ (${cc.cm}) by ^${cc.k}C₂ (${cc.ck}); do not add them.`,
          pcm: `Multiply ${cc.cm} × ${cc.ck}, no add dem.`,
        },
        diagram: {
          kind: "sequence-tiles",
          terms: [`^${cc.m}C₂`, "×", `^${cc.k}C₂`],
        },
        interaction: { kind: "keypad", answer: String(cc.ans) },
        displayAnswer: String(cc.ans),
      };
    }

    // Word arrangements with restriction / repeated letters
    const wordCases = [
      {
        promptEn: `How many 5-letter arrangements of "LAGOS" begin with a vowel (A or O)?`,
        promptPcm: `How many ways to arrange "LAGOS" make vowel (A or O) stay first?`,
        hintEn: `Pick 1 of the 2 vowels for the first spot, then arrange the remaining 4 letters in 4! ways.`,
        hintPcm: `2 choices for first letter (A or O), then 4! ways for the rest 4 letters.`,
        s1: `First spot has 2 vowel choices; remaining 4 letters arrange in 4! = 24 ways.`,
        s2: `Total arrangements = 2 × 24 = 48.`,
        ans: 48,
        tiles: ["A/O (2)", "4!", "= ?"],
      },
      {
        promptEn: `How many distinct 5-letter arrangements can be made from all letters of "ROTOR"?`,
        promptPcm: `How many different ways to arrange all 5 letters of "ROTOR"?`,
        hintEn: `Divide 5! by 2! × 2! for the repeated R's and O's.`,
        hintPcm: `Divide 5! by (2! × 2!) because R show twice and O show twice.`,
        s1: `5! = 120; divide by 2! × 2! = 4 for two R's and two O's.`,
        s2: `Distinct arrangements = 120 / 4 = 30.`,
        ans: 30,
        tiles: ["5!", "÷ (2!2!)", "= ?"],
      },
      {
        promptEn: `How many distinct 5-letter arrangements can be made from all letters of "LEVEL"?`,
        promptPcm: `How many different ways to arrange all 5 letters of "LEVEL"?`,
        hintEn: `Divide 5! by 2! × 2! for the repeated L's and E's.`,
        hintPcm: `Divide 5! by (2! × 2!) because L show twice and E show twice.`,
        s1: `5! = 120; divide by 2! × 2! = 4 for two L's and two E's.`,
        s2: `Distinct arrangements = 120 / 4 = 30.`,
        ans: 30,
        tiles: ["5!", "÷ (2!2!)", "= ?"],
      },
      {
        promptEn: `In how many ways can all letters of "CABLE" be arranged if vowels A and E stay together?`,
        promptPcm: `How many ways to arrange "CABLE" if vowels A and E must stay together?`,
        hintEn: `Bundle (AE) as 1 unit with C, B, L (4! ways), then multiply by 2! internal vowel orders.`,
        hintPcm: `Join (AE) as 1 block -> 4! ways, then times by 2! for AE vs EA.`,
        s1: `4 units [(AE), C, B, L] arrange in 4! = 24 ways; A and E swap in 2! = 2 ways.`,
        s2: `Total = 24 × 2 = 48.`,
        ans: 48,
        tiles: ["4! blocks", "× 2!", "= ?"],
      },
    ] as const;
    const wc = rng.pick(wordCases);
    return {
      instanceId: nextId("sl-wordp"),
      worldId,
      hostId,
      band,
      track: "further",
      topicId: "sl-perm-comb",
      nerdcTag: "NERDC Further Maths — Permutations with Restrictions",
      topicLabel: { en: "Permutations & combinations", pcm: "Further: ⁿPᵣ & ⁿCᵣ" },
      prompt: { en: wc.promptEn, pcm: wc.promptPcm },
      hint: { en: wc.hintEn, pcm: wc.hintPcm },
      workingSteps: {
        en: [wc.s1, wc.s2],
        pcm: [wc.s1, wc.s2],
      },
      rightReaction: {
        en: `${wc.ans} arrangements exact! Paper 1 combinatorics mastered.`,
        pcm: `${wc.ans} ways confirm! Further Maths permutation sharp.`,
      },
      wrongReaction: {
        en: wc.s1,
        pcm: wc.s1,
      },
      diagram: {
        kind: "sequence-tiles",
        terms: wc.tiles,
      },
      interaction: { kind: "keypad", answer: String(wc.ans) },
      displayAnswer: String(wc.ans),
    };
  };

  const makeSssMatrixInv = (): GeneratedProblem => {
    const matrices = [
      { a: 2, b: 1, c: 1, d: 1, det: 1 },
      { a: 3, b: 2, c: 1, d: 1, det: 1 },
      { a: 3, b: 1, c: 1, d: 1, det: 2 },
      { a: 4, b: 1, c: 2, d: 1, det: 2 },
      { a: 3, b: 1, c: 3, d: 2, det: 3 },
      { a: 2, b: 3, c: 2, d: 2, det: -2 },
    ] as const;
    const m = rng.pick(matrices);
    const x = rng.pick([-2, 1, 2, 3, 4] as const);
    const y = rng.pick([-2, 1, 2, 3, 4] as const);
    const p = m.a * x + m.b * y;
    const q = m.c * x + m.d * y;
    const askX = rng.int(0, 1) === 0;
    const ans = askX ? x : y;
    const targetVar = askX ? "x" : "y";
    const numX = m.d * p - m.b * q;
    const numY = -m.c * p + m.a * q;
    return {
      instanceId: nextId("sl-minv"),
      worldId,
      hostId,
      band,
      track: "further",
      topicId: "sl-matrix-inv",
      nerdcTag: "NERDC Further Maths — Matrix Inverse AX = B",
      topicLabel: { en: "Matrix inverse AX = B", pcm: "Further: Matrix A⁻¹" },
      prompt: {
        en: `Matrix M satisfies M [x, y]ᵀ = [${p}, ${q}]ᵀ. Use M⁻¹ to find ${targetVar}.`,
        pcm: `Matrix M give M [x, y]ᵀ = [${p}, ${q}]ᵀ. Use M⁻¹ find ${targetVar}.`,
      },
      hint: {
        en: `Find det(M) = ad − bc, form adj(M) by swapping (a, d) and negating (b, c), then divide by det(M).`,
        pcm: `Find det(M) = ad − bc first, swap (a, d) and negate (b, c), then divide by det(M).`,
      },
      workingSteps: askX
        ? {
            en: [
              `det(M) = (${m.a})(${m.d}) − (${m.b})(${m.c}) = ${m.det}.`,
              `x = [(${m.d})(${p}) − (${m.b})(${q})] / ${m.det} = ${numX} / ${m.det} = ${x}.`,
            ],
            pcm: [
              `det(M) = ${m.det}.`,
              `x = (${m.d}×${p} − ${m.b}×${q}) / ${m.det} = ${x}.`,
            ],
          }
        : {
            en: [
              `det(M) = (${m.a})(${m.d}) − (${m.b})(${m.c}) = ${m.det}.`,
              `y = [(−${m.c})(${p}) + (${m.a})(${q})] / ${m.det} = ${numY} / ${m.det} = ${y}.`,
            ],
            pcm: [
              `det(M) = ${m.det}.`,
              `y = (−${m.c}×${p} + ${m.a}×${q}) / ${m.det} = ${y}.`,
            ],
          },
      rightReaction: {
        en: `${targetVar} = ${ans} exact via M⁻¹ (det = ${m.det})!`,
        pcm: `${targetVar} = ${ans} confirm! Inverse matrix clean.`,
      },
      wrongReaction: {
        en: `Swap main diagonal (${m.a}, ${m.d}), negate (${m.b}, ${m.c}), and divide by det(M) = ${m.det}.`,
        pcm: `Swap ${m.a} with ${m.d}, negate ${m.b} and ${m.c}, divide by det = ${m.det}.`,
      },
      diagram: { kind: "matrix-2x2", a: m.a, b: m.b, c: m.c, d: m.d },
      interaction: { kind: "keypad", answer: String(ans), allowNegative: true },
      displayAnswer: `${targetVar} = ${ans}`,
    };
  };

  const makeSssLogicTruth = (): GeneratedProblem => {
    const mode = rng.int(0, 4);
    if (mode === 0) {
      const ans = "If not q, then not p";
      const { options: opts, correctId } = buildChoices(
        rng,
        { en: ans, pcm: ans },
        [
          { en: "If q, then p", pcm: "If q, then p" },
          { en: "If not p, then not q", pcm: "If not p, then not q" },
          { en: "Both p and not q", pcm: "Both p and not q" },
          { en: "Both not p and q", pcm: "Both not p and q" },
        ],
      );
      return {
        instanceId: nextId("sl-logc"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "sl-logic-truth",
        nerdcTag: "NERDC Further Maths — Logical Contrapositive",
        topicLabel: { en: "Logic & contrapositive", pcm: "Further: Logic truth" },
        prompt: {
          en: `Which statement is the CONTRAPOSITIVE (always equivalent) of "If p, then q"?`,
          pcm: `Which statement be CONTRAPOSITIVE (same truth) of "If p, then q"?`,
        },
        hint: {
          en: `Contrapositive of (p ⇒ q) flips AND negates both: (¬q ⇒ ¬p).`,
          pcm: `Contrapositive flip two side AND add "not": (not q ⇒ not p).`,
        },
        workingSteps: {
          en: [
            `Converse flips: q ⇒ p. Inverse negates: ¬p ⇒ ¬q.`,
            `Contrapositive flips and negates: If not q, then not p.`,
          ],
          pcm: [
            `Converse na q ⇒ p; Inverse na ¬p ⇒ ¬q.`,
            `Contrapositive na: If not q, then not p.`,
          ],
        },
        rightReaction: {
          en: `Exact! Contrapositive ¬q ⇒ ¬p shares the exact truth table of p ⇒ q.`,
          pcm: `Sharp! Contrapositive get exact same truth as p ⇒ q.`,
        },
        wrongReaction: {
          en: `Both swap p with q AND negate both sides.`,
          pcm: `Swap p and q, then put "not" for both.`,
        },
        interaction: { kind: "choice", options: opts, correctId },
        displayAnswer: ans,
      };
    }

    if (mode === 1) {
      const ans = "p is true, q is false";
      const { options: opts, correctId } = buildChoices(
        rng,
        { en: ans, pcm: ans },
        [
          { en: "p is false, q is true", pcm: "p is false, q is true" },
          { en: "p is false, q is false", pcm: "p is false, q is false" },
          { en: "p is true, q is true", pcm: "p is true, q is true" },
          { en: "Never false", pcm: "Never false" },
        ],
      );
      return {
        instanceId: nextId("sl-logf"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "sl-logic-truth",
        nerdcTag: "NERDC Further Maths — Implication Truth Table",
        topicLabel: { en: "Logic & contrapositive", pcm: "Further: Logic truth" },
        prompt: {
          en: `In propositional logic, when is the implication "p ⇒ q" FALSE?`,
          pcm: `Inside logic, when statement "p ⇒ q" go be FALSE?`,
        },
        hint: {
          en: `An "If p, then q" promise only breaks when p holds yet q fails.`,
          pcm: `Promise "If p, then q" only break when p true but q false.`,
        },
        workingSteps: {
          en: [
            `If p is false, p ⇒ q is vacuously true.`,
            `p ⇒ q is false ONLY when p is true and q is false.`,
          ],
          pcm: [
            `Once p false, p ⇒ q remain true.`,
            `E only false when p is true, q is false.`,
          ],
        },
        rightReaction: {
          en: `Truth table mastered! Only T ⇒ F yields F.`,
          pcm: `Truth table confirm! Only T ⇒ F dey give False.`,
        },
        wrongReaction: {
          en: `Think of a broken promise: condition p happened, outcome q did not.`,
          pcm: `Check promise: p happen, q no happen.`,
        },
        interaction: { kind: "choice", options: opts, correctId },
        displayAnswer: ans,
      };
    }

    if (mode === 2) {
      // De Morgan's Law
      const isAnd = rng.int(0, 1) === 0;
      const expr = isAnd ? "¬(p ∧ q)" : "¬(p ∨ q)";
      const ans = isAnd ? "¬p ∨ ¬q" : "¬p ∧ ¬q";
      const wrongSameOp = isAnd ? "¬p ∧ ¬q" : "¬p ∨ ¬q";
      const { options: opts, correctId } = buildChoices(
        rng,
        { en: ans, pcm: ans },
        [
          { en: wrongSameOp, pcm: wrongSameOp },
          { en: "p ⇒ ¬q", pcm: "p ⇒ ¬q" },
          { en: "¬p ⇒ ¬q", pcm: "¬p ⇒ ¬q" },
          { en: isAnd ? "p ∨ q" : "p ∧ q", pcm: isAnd ? "p ∨ q" : "p ∧ q" },
        ],
      );
      return {
        instanceId: nextId("sl-logdm"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "sl-logic-truth",
        nerdcTag: "NERDC Further Maths — De Morgan's Laws",
        topicLabel: { en: "Logic & contrapositive", pcm: "Further: Logic truth" },
        prompt: {
          en: `By De Morgan's law, which expression is logically equivalent to ${expr}?`,
          pcm: `By De Morgan law, which one get same truth as ${expr}?`,
        },
        hint: {
          en: `Distribute negation ¬ across both variables AND flip ∧ to ∨ (or ∨ to ∧).`,
          pcm: `Put ¬ on p and q, then flip ∧ to ∨ (or ∨ to ∧).`,
        },
        workingSteps: {
          en: [
            `Negating a ${isAnd ? "conjunction (∧)" : "disjunction (∨)"} flips the connective.`,
            `${expr} ≡ ${ans}.`,
          ],
          pcm: [
            `Negation flip the middle sign.`,
            `${expr} ≡ ${ans}.`,
          ],
        },
        rightReaction: {
          en: `${expr} ≡ ${ans}! De Morgan's law nailed.`,
          pcm: `${ans} confirm! De Morgan law sharp.`,
        },
        wrongReaction: {
          en: `De Morgan's law both negates p and q AND flips ∧ and ∨.`,
          pcm: `Remember to flip ∧ and ∨ when you distribute ¬.`,
        },
        interaction: { kind: "choice", options: opts, correctId },
        displayAnswer: ans,
      };
    }

    if (mode === 3) {
      // Negation of conditional ¬(p ⇒ q) ≡ p ∧ ¬q
      const ans = "p ∧ ¬q";
      const { options: opts, correctId } = buildChoices(
        rng,
        { en: ans, pcm: ans },
        [
          { en: "¬p ⇒ ¬q", pcm: "¬p ⇒ ¬q" },
          { en: "¬q ⇒ ¬p", pcm: "¬q ⇒ ¬p" },
          { en: "¬p ∨ q", pcm: "¬p ∨ q" },
          { en: "¬p ∧ ¬q", pcm: "¬p ∧ ¬q" },
        ],
      );
      return {
        instanceId: nextId("sl-logneg"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "sl-logic-truth",
        nerdcTag: "NERDC Further Maths — Negation of Implication",
        topicLabel: { en: "Logic & contrapositive", pcm: "Further: Logic truth" },
        prompt: {
          en: `Which symbolic statement is the logical NEGATION of "p ⇒ q", i.e. ¬(p ⇒ q)?`,
          pcm: `Which expression be the exact NEGATION of "p ⇒ q", i.e. ¬(p ⇒ q)?`,
        },
        hint: {
          en: `Recall p ⇒ q is false ONLY when p holds and q is false.`,
          pcm: `Remember p ⇒ q only false when p true and q false.`,
        },
        workingSteps: {
          en: [
            `Since (p ⇒ q) ≡ (¬p ∨ q), apply De Morgan's law to ¬(¬p ∨ q).`,
            `¬(¬p ∨ q) ≡ p ∧ ¬q.`,
          ],
          pcm: [
            `p ⇒ q only fail when p hold and q fail.`,
            `So ¬(p ⇒ q) ≡ p ∧ ¬q.`,
          ],
        },
        rightReaction: {
          en: `¬(p ⇒ q) ≡ p ∧ ¬q! Classic Paper 1 logic trap avoided.`,
          pcm: `p ∧ ¬q sharp! Negation of implication confirm.`,
        },
        wrongReaction: {
          en: `The negation of an implication is NOT another implication; it is p ∧ ¬q.`,
          pcm: `Negation of p ⇒ q no be another arrow; na p ∧ ¬q.`,
        },
        interaction: { kind: "choice", options: opts, correctId },
        displayAnswer: ans,
      };
    }

    const ans = "If lamp is off, switch is off";
    const { options: opts, correctId } = buildChoices(
      rng,
      { en: ans, pcm: ans },
      [
        { en: "If lamp is on, switch is on", pcm: "If lamp is on, switch is on" },
        { en: "If switch is off, lamp is off", pcm: "If switch is off, lamp is off" },
        { en: "Switch is on and lamp is off", pcm: "Switch is on and lamp is off" },
        { en: "Switch is off and lamp is on", pcm: "Switch is off and lamp is on" },
      ],
    );
    return {
      instanceId: nextId("sl-logr"),
      worldId,
      hostId,
      band,
      track: "further",
      topicId: "sl-logic-truth",
      nerdcTag: "NERDC Further Maths — Applied Contrapositive",
      topicLabel: { en: "Logic & contrapositive", pcm: "Further: Logic truth" },
      prompt: {
        en: `Rule: "If switch is on, lamp is on." Which conclusion MUST also be true?`,
        pcm: `Rule: "If switch dey on, lamp go on." Which statement must be true?`,
      },
      hint: {
        en: `Pick the contrapositive: negate the result first, then negate the cause.`,
        pcm: `Pick contrapositive: negate lamp first, then negate switch.`,
      },
      workingSteps: {
        en: [
          `Given p ⇒ q: (switch on) ⇒ (lamp on).`,
          `Contrapositive ¬q ⇒ ¬p: If lamp is off, switch is off.`,
        ],
        pcm: [
          `Given: (switch on) ⇒ (lamp on).`,
          `Contrapositive: If lamp is off, switch is off.`,
        ],
      },
      rightReaction: {
        en: `Logical equivalence spot-on! Contrapositive holds.`,
        pcm: `Logic sharp! Contrapositive always hold.`,
      },
      wrongReaction: {
        en: `Watch out for the converse; only the contrapositive is guaranteed equivalent.`,
        pcm: `Converse fit lie; na only contrapositive dey always true.`,
      },
      interaction: { kind: "choice", options: opts, correctId },
      displayAnswer: ans,
    };
  };

  const makeSssDataSuff = (): GeneratedProblem => {
    const OPT_1 = {
      en: "(1) alone is sufficient, (2) alone is not",
      pcm: "(1) alone reach, (2) alone no reach",
    };
    const OPT_2 = {
      en: "(2) alone is sufficient, (1) alone is not",
      pcm: "(2) alone reach, (1) alone no reach",
    };
    const OPT_BOTH = {
      en: "Both (1) and (2) together are sufficient",
      pcm: "Both (1) and (2) join together reach",
    };
    const OPT_NEITHER = {
      en: "Neither statement is sufficient, even together",
      pcm: "Even if you join both, dem still no reach",
    };

    const mode = rng.int(0, 3);
    if (mode === 0) {
      const k = rng.pick([4, 5, 6, 7] as const);
      const { options: opts, correctId } = buildChoices(rng, OPT_1, [
        OPT_2,
        OPT_BOTH,
        OPT_NEITHER,
      ]);
      return {
        instanceId: nextId("sl-ds1"),
        worldId,
        hostId,
        band,
        track: "core",
        topicId: "sl-data-suff",
        nerdcTag: "WAEC / GMAT / SAT — Data Sufficiency Reasoning",
        topicLabel: { en: "GMAT data sufficiency", pcm: "Data sufficiency logic" },
        prompt: {
          en: `Data Sufficiency — What is the exact value of x? (1) 2x + 3 = ${2 * k + 3}. (2) x² = ${k * k}.`,
          pcm: `Data Sufficiency — Wetin be the exact value of x? (1) 2x + 3 = ${2 * k + 3}. (2) x² = ${k * k}.`,
        },
        hint: {
          en: `Test each statement separately: does x² = ${k * k} give ONE unique value, or both +${k} and −${k}?`,
          pcm: `Check each one alone: x² = ${k * k} fit be +${k} or −${k}, so e no give single answer.`,
        },
        workingSteps: {
          en: [
            `Statement (1) gives 2x = ${2 * k} => x = ${k} uniquely (sufficient).`,
            `Statement (2) gives x = ${k} or x = −${k} (two values, not sufficient).`,
          ],
          pcm: [
            `(1) give single answer x = ${k} (sufficient).`,
            `(2) give +${k} or −${k} (no reach alone).`,
          ],
        },
        rightReaction: {
          en: `Spot-on GMAT logic! x² = ${k * k} hides ±${k}, whereas (1) pins down x = ${k}.`,
          pcm: `GMAT logic sharp! (1) alone lock x = ${k} clean.`,
        },
        wrongReaction: {
          en: `Watch the classic GMAT trap: x² = ${k * k} allows BOTH +${k} and −${k}, so (2) alone is insufficient.`,
          pcm: `Watch trap: x² = ${k * k} fit be +${k} or −${k}, so (2) alone no reach.`,
        },
        interaction: { kind: "choice", options: opts, correctId },
        displayAnswer: OPT_1.en,
      };
    }

    if (mode === 1) {
      const a = rng.pick([3, 4, 5] as const);
      const b = rng.pick([6, 7, 8] as const);
      const { options: opts, correctId } = buildChoices(rng, OPT_2, [
        OPT_1,
        OPT_BOTH,
        OPT_NEITHER,
      ]);
      return {
        instanceId: nextId("sl-ds2"),
        worldId,
        hostId,
        band,
        track: "core",
        topicId: "sl-data-suff",
        nerdcTag: "WAEC / GMAT / SAT — Data Sufficiency Linear Bundles",
        topicLabel: { en: "GMAT data sufficiency", pcm: "Data sufficiency logic" },
        prompt: {
          en: `Data Sufficiency — Find p + q. (1) 2p = ${2 * a}. (2) 3p + 3q = ${3 * (a + b)}.`,
          pcm: `Data Sufficiency — Find p + q. (1) 2p = ${2 * a}. (2) 3p + 3q = ${3 * (a + b)}.`,
        },
        hint: {
          en: `Can you divide Statement (2) directly by 3 to get p + q without needing p alone?`,
          pcm: `Divide (2) by 3 straight — e give p + q = ${a + b} without needing (1)!`,
        },
        workingSteps: {
          en: [
            `Statement (1) gives p = ${a} but tells nothing about q (not sufficient).`,
            `Statement (2) divided by 3 gives p + q = ${a + b} directly (sufficient alone).`,
          ],
          pcm: [
            `(1) no mention q at all.`,
            `Divide (2) by 3 => p + q = ${a + b} straight!`,
          ],
        },
        rightReaction: {
          en: `Clean GMAT deduction! Statement (2) alone yields p + q = ${a + b} by dividing by 3.`,
          pcm: `Deduction sharp! (2) alone give p + q = ${a + b}.`,
        },
        wrongReaction: {
          en: `You do NOT need both statements — dividing 3p + 3q = ${3 * (a + b)} by 3 already gives p + q!`,
          pcm: `No join both when (2) alone divide by 3 don give p + q!`,
        },
        interaction: { kind: "choice", options: opts, correctId },
        displayAnswer: OPT_2.en,
      };
    }

    if (mode === 2) {
      const x = rng.pick([6, 7, 9] as const);
      const y = rng.pick([2, 3, 4] as const);
      const { options: opts, correctId } = buildChoices(rng, OPT_BOTH, [
        OPT_1,
        OPT_2,
        OPT_NEITHER,
      ]);
      return {
        instanceId: nextId("sl-dsb"),
        worldId,
        hostId,
        band,
        track: "core",
        topicId: "sl-data-suff",
        nerdcTag: "WAEC / GMAT / SAT — Data Sufficiency Simultaneous Systems",
        topicLabel: { en: "GMAT data sufficiency", pcm: "Data sufficiency logic" },
        prompt: {
          en: `Data Sufficiency — What is current x? (1) x + y = ${x + y}. (2) x − y = ${x - y}.`,
          pcm: `Data Sufficiency — Wetin be current x? (1) x + y = ${x + y}. (2) x − y = ${x - y}.`,
        },
        hint: {
          en: `Each equation alone has two unknowns, while adding (1) and (2) eliminates y.`,
          pcm: `One line alone get two unknowns, but adding (1) + (2) comot y.`,
        },
        workingSteps: {
          en: [
            `Neither (1) nor (2) alone fixes x because y can vary.`,
            `Together: add (1) + (2) => 2x = ${2 * x} => x = ${x} uniquely.`,
          ],
          pcm: [
            `Alone, each line get two letters.`,
            `Join both: 2x = ${2 * x} => x = ${x}.`,
          ],
        },
        rightReaction: {
          en: `Both together sufficient! Two independent linear equations fix x = ${x}.`,
          pcm: `Both join together reach! x = ${x} lock.`,
        },
        wrongReaction: {
          en: `One equation with two variables cannot fix x alone, while both independent lines solve x = ${x}.`,
          pcm: `One line alone no fit solve two letters; join (1) and (2) together.`,
        },
        interaction: { kind: "choice", options: opts, correctId },
        displayAnswer: OPT_BOTH.en,
      };
    }

    const s = rng.pick([10, 12, 15] as const);
    const { options: opts, correctId } = buildChoices(rng, OPT_NEITHER, [
      OPT_1,
      OPT_2,
      OPT_BOTH,
    ]);
    return {
      instanceId: nextId("sl-dsn"),
      worldId,
      hostId,
      band,
      track: "core",
      topicId: "sl-data-suff",
      nerdcTag: "WAEC / GMAT / SAT — Data Sufficiency Dependent Equations",
      topicLabel: { en: "GMAT data sufficiency", pcm: "Data sufficiency logic" },
      prompt: {
        en: `Data Sufficiency — What is the value of x? (1) x + y = ${s}. (2) 2x + 2y = ${2 * s}.`,
        pcm: `Data Sufficiency — Wetin be x? (1) x + y = ${s}. (2) 2x + 2y = ${2 * s}.`,
      },
      hint: {
        en: `Divide Statement (2) by 2 — does it give new information, or the exact same equation as (1)?`,
        pcm: `Divide (2) by 2 — na the exact same line as (1)!`,
      },
      workingSteps: {
        en: [
          `Dividing (2) by 2 gives x + y = ${s}, identical to Statement (1).`,
          `Even together, infinitely many pairs (x, y) satisfy x + y = ${s}.`,
        ],
        pcm: [
          `(2) na just 2 × (1), no new info.`,
          `Plenty x and y still fit, so neither reach.`,
        ],
      },
      rightReaction: {
        en: `Sharp eye! Dependent equations carry zero new information, so neither is sufficient.`,
        pcm: `Eye sharp! Same equation twice no fit lock x.`,
      },
      wrongReaction: {
        en: `Always check if two equations are multiples of each other: 2x + 2y = ${2 * s} is just 2(x + y = ${s}).`,
        pcm: `2x + 2y = ${2 * s} na just double of x + y = ${s}, so e no solve x.`,
      },
      interaction: { kind: "choice", options: opts, correctId },
      displayAnswer: OPT_NEITHER.en,
    };
  };

  const bank: Record<ClassBand, Record<string, () => GeneratedProblem>> = {
    p1_3: {
      "sl-place-value": makeP1PlaceValue,
      "sl-skip-pattern": makeP1Skip,
      "sl-compare-num": makeP1CompareNum,
      "sl-odd-even-code": makeP1OddEvenCode,
    },
    p4_6: {
      "sl-lcm-sync": makeP4Lcm,
      "sl-hcf-pack": makeP4Hcf,
      "sl-prime-factor": makeP4PrimeFactor,
      "sl-roman-num": makeP4RomanNum,
    },
    jss: {
      "sl-binary-switch": makeJssBinary,
      "sl-std-form": makeJssStdForm,
      "sl-base-convert": makeJssBaseConvert,
      "sl-ineq-grid": makeJssIneqGrid,
    },
    sss: {
      "sl-venn-sets": makeSssVenn,
      "sl-matrix-det": makeSssMatrix,
      "sl-prob-grid": makeSssProbGrid,
      "sl-data-suff": makeSssDataSuff,
      "sl-perm-comb": makeSssPermComb,
      "sl-matrix-inv": makeSssMatrixInv,
      "sl-logic-truth": makeSssLogicTruth,
    },
  };

  const sssTracks: Record<string, MathTrack> = {
    "sl-venn-sets": "core",
    "sl-matrix-det": "core",
    "sl-prob-grid": "core",
    "sl-data-suff": "core",
    "sl-perm-comb": "further",
    "sl-matrix-inv": "further",
    "sl-logic-truth": "further",
  };

  const builders = bank[band];
  if (requestedTopicId && builders[requestedTopicId]) {
    return [builders[requestedTopicId]!()];
  }

  let entries = Object.entries(builders);
  if (band === "sss") {
    if (options?.secondaryFocus === "core") {
      entries = entries.filter(([id]) => sssTracks[id] === "core");
    } else if (options?.secondaryFocus === "further") {
      entries = entries.filter(([id]) => sssTracks[id] === "further");
    }
  }

  const count = options?.count ?? 5;
  const pool = rng.shuffle(entries.map(([, fn]) => fn));
  return Array.from({ length: count }, (_, idx) => pool[idx % pool.length]!());
}
