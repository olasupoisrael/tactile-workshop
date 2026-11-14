// src/lib/curriculum/solar-lab.gen.ts
// Tech Amina — Solar & Digital Lab: place value, skip sequences, LCM/HCF,
// Base-2 binary switches, standard form, Venn intersections & 2x2 determinants.

import type { ClassBand } from "@/lib/progress-storage";
import { buildChoices, type GeneratedProblem, type Rng } from "./types";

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
): GeneratedProblem[] {
  const hostId = "tech-amina";
  const worldId = "solar-lab";

  const makeP1PlaceValue = (): GeneratedProblem => {
    const hundreds = rng.int(1, 3);
    const tens = rng.int(2, 7);
    const ones = rng.int(1, 8);
    const total = hundreds * 100 + tens * 10 + ones;
    return {
      instanceId: `sl-pv-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "sl-place-value",
      nerdcTag: "NERDC P1-3 Place Value (H, T, U)",
      topicLabel: { en: "Battery cell place value", pcm: "Hundreds, tens, units" },
      prompt: {
        en: `${hundreds} hundreds, ${tens} tens, ${ones} units of cells. Total cells?`,
        pcm: `${hundreds} hundred, ${tens} tens, ${ones} unit cells. Write total number.`,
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
    const seq = [start, start + step, start + 2 * step, start + 3 * step];
    const ans = start + 4 * step;
    const { options, correctId } = buildChoices(
      rng,
      { en: `${ans}`, pcm: `${ans}` },
      [
        { en: `${ans + step}`, pcm: `${ans + step}` },
        { en: `${seq[3]! + 1}`, pcm: `${seq[3]! + 1}` },
        { en: `${ans + 2}`, pcm: `${ans + 2}` },
      ],
    );
    return {
      instanceId: `sl-skip-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "sl-skip-pattern",
      nerdcTag: "NERDC P1-3 Number Patterns",
      topicLabel: { en: "Charge pulse pattern", pcm: "Number jump pattern" },
      prompt: {
        en: `Meter ticks: ${seq.join(", ")}. What comes next?`,
        pcm: `Meter jump: ${seq.join(", ")}. Which number follow next?`,
      },
      hint: {
        en: `Check how much adds each step (+${step}).`,
        pcm: `See how much dey add each jump (+${step}).`,
      },
      workingSteps: {
        en: [
          `Each step jumps +${step}.`,
          `${seq[3]} + ${step} = ${ans}.`,
        ],
        pcm: [
          `Each jump add +${step}.`,
          `${seq[3]} + ${step} = ${ans}.`,
        ],
      },
      rightReaction: {
        en: `${ans} on cue. Sequence locked in.`,
        pcm: `${ans} confirm! Pattern steady.`,
      },
      wrongReaction: {
        en: `Subtract two close tiles to find the jump (+${step}).`,
        pcm: `Check gap between two tile, add am give ${seq[3]}.`,
      },
      diagram: { kind: "sequence-tiles", terms: [...seq, "?"] },
      interaction: { kind: "choice", options, correctId },
      displayAnswer: `${ans}`,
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
      instanceId: `sl-lcm-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "sl-lcm-sync",
      nerdcTag: "NERDC P4-6 Lowest Common Multiple (LCM)",
      topicLabel: { en: "Inverter blink LCM", pcm: "Two light blink LCM" },
      prompt: {
        en: `Light A blinks every ${a} s and Light B every ${b} s. Together again in?`,
        pcm: `Light A blink every ${a} s, Light B every ${b} s. When two light blink same time again?`,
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
    const { options, correctId } = buildChoices(
      rng,
      { en: `${ans} kits`, pcm: `${ans} pack` },
      [
        { en: `${Math.max(1, ans - 2)} kits`, pcm: `${Math.max(1, ans - 2)} pack` },
        { en: `${a} kits`, pcm: `${a} pack` },
        { en: `${ans + 2} kits`, pcm: `${ans + 2} pack` },
      ],
    );
    return {
      instanceId: `sl-hcf-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "sl-hcf-pack",
      nerdcTag: "NERDC P4-6 Highest Common Factor (HCF)",
      topicLabel: { en: "Pack solar kits (HCF)", pcm: "Largest pack (HCF)" },
      prompt: {
        en: `Pack ${a} bulbs and ${b} wires equally with no spare. Greatest pack count?`,
        pcm: `Share ${a} bulb and ${b} wire inside equal pack, nothing remain. Biggest pack count?`,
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
      interaction: { kind: "choice", options, correctId },
      displayAnswer: `${ans}`,
    };
  };

  const makeJssBinary = (): GeneratedProblem => {
    const target = rng.int(5, 29);
    const bits = [16, 8, 4, 2, 1] as const;
    const binStr = target.toString(2).padStart(5, "0");
    return {
      instanceId: `sl-bin-${rng.int(1000, 9999)}`,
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
    const coeff = rng.pick([2.4, 3.6, 4.5, 7.2] as const);
    const exp = rng.pick([4, 5] as const);
    const num = Math.round(coeff * 10 ** exp);
    const numStr = num.toLocaleString("en-US");
    const { options, correctId } = buildChoices(
      rng,
      { en: `${coeff} × 10^${exp}`, pcm: `${coeff} × 10^${exp}` },
      [
        { en: `${coeff} × 10^${exp - 1}`, pcm: `${coeff} × 10^${exp - 1}` },
        { en: `${coeff} × 10^${exp + 1}`, pcm: `${coeff} × 10^${exp + 1}` },
        { en: `${coeff * 10} × 10^${exp - 1}`, pcm: `${coeff * 10} × 10^${exp - 1}` },
      ],
    );
    return {
      instanceId: `sl-std-${rng.int(1000, 9999)}`,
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
        pcm: `Shift dot stay between 1 and 10 (${coeff}), count steps.`,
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
      interaction: { kind: "choice", options, correctId },
      displayAnswer: `${coeff} × 10^${exp}`,
    };
  };

  const makeSssVenn = (): GeneratedProblem => {
    const both = rng.int(6, 14);
    const onlyA = rng.int(8, 16);
    const onlyB = rng.int(7, 15);
    const total = onlyA + both + onlyB;
    const countA = onlyA + both;
    const countB = onlyB + both;
    return {
      instanceId: `sl-venn-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "sl-venn-sets",
      nerdcTag: "NERDC SSS Sets & 2-Circle Venn Diagrams",
      topicLabel: { en: "Venn overlap n(A ∩ B)", pcm: "Venn intersection" },
      prompt: {
        en: `Out of ${total} coding students, ${countA} learn Python and ${countB} learn Solar. All study at least one. Find both.`,
        pcm: `Inside ${total} students, ${countA} do Python, ${countB} do Solar. All do at least one. Find how many do both.`,
      },
      hint: {
        en: `n(A ∩ B) = n(A) + n(B) − n(A ∪ B).`,
        pcm: `Use both = ${countA} + ${countB} − ${total}.`,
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
    const a = rng.int(2, 6);
    const d = rng.int(2, 6);
    const b = rng.int(1, 5);
    const c = rng.int(-2, 4);
    const det = a * d - b * c;
    return {
      instanceId: `sl-mat-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "sl-matrix-det",
      nerdcTag: "NERDC SSS 2x2 Matrix Determinant",
      topicLabel: { en: "2x2 matrix determinant", pcm: "2x2 determinant" },
      prompt: {
        en: `Compute the determinant |M| = ad − bc of the circuit matrix.`,
        pcm: `Find determinant |M| = ad − bc of this 2×2 matrix.`,
      },
      hint: {
        en: `Multiply main diagonal (${a} × ${d}) minus other diagonal (${b} × ${c}).`,
        pcm: `Do (${a} × ${d}) minus (${b} × ${c}).`,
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

  const bank: Record<ClassBand, Record<string, () => GeneratedProblem>> = {
    p1_3: { "sl-place-value": makeP1PlaceValue, "sl-skip-pattern": makeP1Skip },
    p4_6: { "sl-lcm-sync": makeP4Lcm, "sl-hcf-pack": makeP4Hcf },
    jss: { "sl-binary-switch": makeJssBinary, "sl-std-form": makeJssStdForm },
    sss: { "sl-venn-sets": makeSssVenn, "sl-matrix-det": makeSssMatrix },
  };

  const builders = bank[band];
  if (requestedTopicId && builders[requestedTopicId]) {
    return [builders[requestedTopicId]!()];
  }
  const fns = Object.values(builders);
  return Array.from({ length: 5 }, (_, idx) => fns[idx % fns.length]!());
}
