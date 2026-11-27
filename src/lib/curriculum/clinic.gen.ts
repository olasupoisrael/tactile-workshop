// src/lib/curriculum/clinic.gen.ts
// Nurse Funke — Community Clinic: temperatures, dosage rates, metric liquids,
// immunization %, inverse & partial variation, grouped statistics, cumulative
// frequency, hire purchase/tax, quartiles/IQR, standard deviation, exponential
// half-life decay, binomial expansion & partial fractions.

import type { ClassBand, SecondaryFocus } from "@/lib/progress-storage";
import { buildChoices, type GeneratedProblem, type MathTrack, type Rng } from "./types";

export function generateClinicProblems(
  band: ClassBand,
  rng: Rng,
  requestedTopicId?: string,
  options?: { count?: number; secondaryFocus?: SecondaryFocus },
): GeneratedProblem[] {
  const hostId = "nurse-funke";
  const worldId = "clinic";
  let seq = 0;
  const nextId = (tag: string) => `${tag}-${rng.int(1000, 9999)}-${++seq}`;

  // ---------- P1-3 (max 12 words per line) ----------
  const makeP1Temp = (): GeneratedProblem => {
    const start = rng.int(36, 38);
    const delta = rng.int(1, 3);
    const isRise = rng.int(0, 1) === 0;
    const ans = isRise ? start + delta : start + delta - delta;
    if (isRise) {
      return {
        instanceId: nextId("cl-temp"),
        worldId,
        hostId,
        band,
        topicId: "cl-temp-read",
        nerdcTag: "NERDC P1-3 Temperature Reading",
        topicLabel: { en: "Clinic thermometer", pcm: "Check fever meter" },
        prompt: {
          en: `Body temperature starts at ${start}°C and rises by ${delta}°C. What is the new reading?`,
          pcm: `Body heat start at ${start}°C, e climb by ${delta}°C. Wetin be the new reading?`,
        },
        hint: {
          en: `Add ${start} + ${delta}.`,
          pcm: `Add ${start} plus ${delta}.`,
        },
        workingSteps: {
          en: [`Start at ${start}°C.`, `${start} + ${delta} = ${ans}°C.`],
          pcm: [`${start} + ${delta} = ${ans}°C.`],
        },
        rightReaction: {
          en: `${ans}°C logged cleanly on the chart.`,
          pcm: `${ans}°C! Reading clear well.`,
        },
        wrongReaction: {
          en: `Count up ${delta} steps from ${start}.`,
          pcm: `Add ${delta} join ${start}.`,
        },
        interaction: { kind: "keypad", answer: String(ans), unit: "°C" },
        displayAnswer: `${ans}°C`,
      };
    }
    const fever = start + delta;
    return {
      instanceId: nextId("cl-temp"),
      worldId,
      hostId,
      band,
      topicId: "cl-temp-read",
      nerdcTag: "NERDC P1-3 Temperature Drop",
      topicLabel: { en: "Clinic thermometer", pcm: "Check fever drop" },
      prompt: {
        en: `A patient's fever is ${fever}°C and drops by ${delta}°C. What is the new reading?`,
        pcm: `Fever na ${fever}°C, e drop by ${delta}°C. Wetin be the new reading?`,
      },
      hint: {
        en: `Subtract ${delta} from ${fever}.`,
        pcm: `Remove ${delta} from ${fever}.`,
      },
      workingSteps: {
        en: [`${fever} − ${delta} = ${start}°C.`],
        pcm: [`${fever} − ${delta} = ${start}°C.`],
      },
      rightReaction: {
        en: `Back to ${start}°C! Patient is cooling down.`,
        pcm: `${start}°C! Fever don calm down.`,
      },
      wrongReaction: {
        en: `Take away ${delta} from ${fever}.`,
        pcm: `Minus ${delta} from ${fever}.`,
      },
      interaction: { kind: "keypad", answer: String(start), unit: "°C" },
      displayAnswer: `${start}°C`,
    };
  };

  const makeP1DoseMl = (): GeneratedProblem => {
    const dose = rng.pick([5, 10] as const);
    const times = rng.int(2, 4);
    const total = dose * times;
    return {
      instanceId: nextId("cl-dose"),
      worldId,
      hostId,
      band,
      topicId: "cl-dose-ml",
      nerdcTag: "NERDC P1-3 Liquid Dosage (mL)",
      topicLabel: { en: "Daily syrup spoons", pcm: "Syrup dose (mL)" },
      prompt: {
        en: `A child takes ${dose} mL of syrup ${times} times today. How many mL is that in total?`,
        pcm: `Pikin drink ${dose} mL syrup ${times} times today. How many mL be the total?`,
      },
      hint: {
        en: `Multiply ${dose} × ${times}.`,
        pcm: `Count ${dose} for ${times} times.`,
      },
      workingSteps: {
        en: [`${times} doses of ${dose} mL.`, `${dose} × ${times} = ${total} mL.`],
        pcm: [`${dose} × ${times} = ${total} mL.`],
      },
      rightReaction: {
        en: `${total} mL daily dose verified safely.`,
        pcm: `${total} mL sharp! Safe dose.`,
      },
      wrongReaction: {
        en: `Add ${dose} mL for each of the ${times} times.`,
        pcm: `Add ${dose} for ${times} times.`,
      },
      interaction: { kind: "keypad", answer: String(total), unit: "mL" },
      displayAnswer: `${total} mL`,
    };
  };

  const makeP1MassKg = (): GeneratedProblem => {
    const a = rng.int(4, 14);
    const b = rng.int(3, 11);
    const total = a + b;
    return {
      instanceId: nextId("cl-mass"),
      worldId,
      hostId,
      band,
      topicId: "cl-mass-g",
      nerdcTag: "NERDC P1-3 Mass Addition (kg)",
      topicLabel: { en: "Clinic supply weights", pcm: "Weigh clinic packs" },
      prompt: {
        en: `Two clinic supply packs weigh ${a} kg and ${b} kg. What is their total weight in kg?`,
        pcm: `Two clinic box weigh ${a} kg and ${b} kg. Wetin be the total weight in kg?`,
      },
      hint: {
        en: `Add ${a} + ${b}.`,
        pcm: `Join ${a} and ${b}.`,
      },
      workingSteps: {
        en: [`Add both pack weights.`, `${a} + ${b} = ${total} kg.`],
        pcm: [`${a} + ${b} = ${total} kg.`],
      },
      rightReaction: {
        en: `${total} kg checked on the clinic scale.`,
        pcm: `${total} kg exact on scale.`,
      },
      wrongReaction: {
        en: `Count ${a} + ${b} carefully.`,
        pcm: `Add ${a} plus ${b} again.`,
      },
      interaction: { kind: "keypad", answer: String(total), unit: "kg" },
      displayAnswer: `${total} kg`,
    };
  };

  const makeP1WardTally = (): GeneratedProblem => {
    const w1 = rng.int(3, 9);
    const w2 = rng.int(4, 10);
    const w3 = rng.int(2, 8);
    const total = w1 + w2 + w3;
    return {
      instanceId: nextId("cl-ward"),
      worldId,
      hostId,
      band,
      topicId: "cl-tally-ward",
      nerdcTag: "NERDC P1-3 Reading Bar Charts",
      topicLabel: { en: "Clinic ward chart", pcm: "Ward patient chart" },
      prompt: {
        en: `Count all patients seen across the 3 clinic wards.`,
        pcm: `Add all patients across the 3 wards.`,
      },
      hint: {
        en: `Add ${w1} + ${w2} + ${w3}.`,
        pcm: `Join ${w1} + ${w2} + ${w3}.`,
      },
      workingSteps: {
        en: [`${w1} + ${w2} = ${w1 + w2}.`, `${w1 + w2} + ${w3} = ${total} patients.`],
        pcm: [`${w1} + ${w2} + ${w3} = ${total}.`],
      },
      rightReaction: {
        en: `${total} patients recorded cleanly.`,
        pcm: `${total} patients! Chart clear.`,
      },
      wrongReaction: {
        en: `Add all three ward bars together.`,
        pcm: `Add all 3 bars join together.`,
      },
      diagram: {
        kind: "bar-chart",
        unit: "pts",
        bars: [
          { label: "Ward A", value: w1 },
          { label: "Ward B", value: w2 },
          { label: "Ward C", value: w3 },
        ],
      },
      interaction: { kind: "keypad", answer: String(total), unit: "patients" },
      displayAnswer: `${total}`,
    };
  };

  // ---------- P4-6 (max 18 words per line) ----------
  const makeP4LitreMl = (): GeneratedProblem => {
    const l = rng.int(1, 5);
    const ml = rng.pick([150, 250, 400, 500, 750] as const);
    const total = l * 1000 + ml;
    const vessel = rng.pick([
      { en: "Sports water jug", pcm: "Sports water jug" },
      { en: "Science lab beaker", pcm: "Science lab jug" },
      { en: "Pharmacy saline bottle", pcm: "Pharmacy bottle" },
    ] as const);
    return {
      instanceId: nextId("cl-ml"),
      worldId,
      hostId,
      band,
      topicId: "cl-litre-ml",
      nerdcTag: "NERDC P4-6 Litres to Millilitres",
      topicLabel: { en: "Litres to millilitres", pcm: "Convert L to mL" },
      prompt: {
        en: `${vessel.en} holds ${l} L ${ml} mL. Convert this volume into millilitres.`,
        pcm: `${vessel.pcm} hold ${l} L ${ml} mL. Change am to mL.`,
      },
      hint: {
        en: `1 L = 1000 mL, so ${l} L = ${l * 1000} mL.`,
        pcm: `1 L na 1000 mL. Add ${ml} mL join.`,
      },
      workingSteps: {
        en: [`${l} L = ${l * 1000} mL.`, `${l * 1000} + ${ml} = ${total} mL.`],
        pcm: [`${l} × 1000 = ${l * 1000}.`, `${l * 1000} + ${ml} = ${total} mL.`],
      },
      rightReaction: {
        en: `${total} mL! Metric conversion verified.`,
        pcm: `${total} mL sharp!`,
      },
      wrongReaction: {
        en: `Multiply litres by 1000 before adding the extra mL.`,
        pcm: `Multiply litres by 1000 first.`,
      },
      interaction: { kind: "keypad", answer: String(total), unit: "mL" },
      displayAnswer: `${total} mL`,
    };
  };

  const makeP4UnitDose = (): GeneratedProblem => {
    const rate = rng.pick([5, 10, 15, 20] as const);
    const weight = rng.int(12, 26);
    const ans = rate * weight;
    return {
      instanceId: nextId("cl-udose"),
      worldId,
      hostId,
      band,
      topicId: "cl-unit-dose",
      nerdcTag: "NERDC P4-6 Dosage Unit Rate",
      topicLabel: { en: "Weight-based dosage", pcm: "Dose per kg weight" },
      prompt: {
        en: `Medicine dose is ${rate} mg per kg. What dose fits a ${weight} kg child?`,
        pcm: `Dose na ${rate} mg per kg. Wetin go fit ${weight} kg child?`,
      },
      hint: {
        en: `Multiply ${rate} mg/kg by ${weight} kg.`,
        pcm: `Times ${rate} by ${weight} kg.`,
      },
      workingSteps: {
        en: [`Dose = ${rate} × ${weight} mg.`, `Total = ${ans} mg.`],
        pcm: [`${rate} × ${weight} = ${ans} mg.`],
      },
      rightReaction: {
        en: `${ans} mg safe dose calculated cleanly.`,
        pcm: `${ans} mg! Safe dose correct.`,
      },
      wrongReaction: {
        en: `Multiply the per-kg dose by the child's weight.`,
        pcm: `Check ${rate} × ${weight} again.`,
      },
      interaction: { kind: "keypad", answer: String(ans), unit: "mg" },
      displayAnswer: `${ans} mg`,
    };
  };

  const makeP4TimeDose = (): GeneratedProblem => {
    const startH = rng.int(6, 11);
    const stepH = rng.pick([4, 6, 8] as const);
    const nextH = startH + stepH;
    const fmt = (h: number) => `${String(h).padStart(2, "0")}:00`;
    const ans = fmt(nextH);
    const { options, correctId } = buildChoices(
      rng,
      { en: ans, pcm: ans },
      [
        { en: fmt(nextH - 1), pcm: fmt(nextH - 1) },
        { en: fmt(nextH + 1), pcm: fmt(nextH + 1) },
        { en: fmt(nextH + 2), pcm: fmt(nextH + 2) },
        { en: fmt(startH + 2), pcm: fmt(startH + 2) },
      ],
    );
    return {
      instanceId: nextId("cl-time"),
      worldId,
      hostId,
      band,
      topicId: "cl-time-dose",
      nerdcTag: "NERDC P4-6 24-Hour Time Intervals",
      topicLabel: { en: "Medicine schedule clock", pcm: "Next dose time" },
      prompt: {
        en: `The first tablet is taken at ${fmt(startH)}, and the next dose is ${stepH} hours later. At what time is the next dose?`,
        pcm: `First tablet na ${fmt(startH)}, and next dose na after ${stepH} hours. Which time next dose go be?`,
      },
      hint: {
        en: `Add ${stepH} hours onto ${fmt(startH)}.`,
        pcm: `Add ${stepH} join ${startH}:00.`,
      },
      workingSteps: {
        en: [`${startH} + ${stepH} = ${nextH}.`, `Next dose time = ${ans}.`],
        pcm: [`${startH} + ${stepH} = ${nextH} → ${ans}.`],
      },
      rightReaction: {
        en: `${ans} reminder set on the ward sheet.`,
        pcm: `${ans}! Reminder set clean.`,
      },
      wrongReaction: {
        en: `Add ${stepH} hours to ${startH}:00 on the 24-hour clock.`,
        pcm: `Count ${stepH} hours forward from ${fmt(startH)}.`,
      },
      interaction: { kind: "choice", options, correctId },
      displayAnswer: ans,
    };
  };

  const makeP4PctVax = (): GeneratedProblem => {
    const total = rng.pick([20, 25, 50, 100] as const);
    const mult = 100 / total;
    const k = rng.int(Math.floor(total * 0.4), total - 2);
    const pct = k * mult;
    return {
      instanceId: nextId("cl-vax"),
      worldId,
      hostId,
      band,
      topicId: "cl-pct-vax",
      nerdcTag: "NERDC P4-6 Percentage Coverage",
      topicLabel: { en: "Clinic immunization %", pcm: "Immunization %" },
      prompt: {
        en: `${k} of ${total} children received polio drops today. What percentage is that?`,
        pcm: `${k} out of ${total} pikin get polio drops today. How many percent?`,
      },
      hint: {
        en: `Compute (${k} ÷ ${total}) × 100%.`,
        pcm: `Multiply ${k}/${total} by 100%.`,
      },
      workingSteps: {
        en: [
          `Fraction = ${k}/${total}.`,
          `(${k} ÷ ${total}) × 100 = ${pct}%.`,
        ],
        pcm: [`${k} × (100 ÷ ${total}) = ${pct}%.`],
      },
      rightReaction: {
        en: `${pct}% coverage logged on the outreach board.`,
        pcm: `${pct}%! Outreach count sharp.`,
      },
      wrongReaction: {
        en: `Scale ${total} up to 100 by multiplying by ${mult}.`,
        pcm: `Multiply ${k} by ${mult} to get percent.`,
      },
      interaction: { kind: "keypad", answer: String(pct), unit: "%" },
      displayAnswer: `${pct}%`,
    };
  };

  // ---------- JSS 1-3 (max 25 words per line) ----------
  const makeJssInverseVar = (): GeneratedProblem => {
    const cases = [
      { n1: 3, h1: 8, n2: 6, h2: 4 },
      { n1: 4, h1: 9, n2: 6, h2: 6 },
      { n1: 5, h1: 6, n2: 3, h2: 10 },
      { n1: 4, h1: 12, n2: 8, h2: 6 },
      { n1: 6, h1: 5, n2: 3, h2: 10 },
      { n1: 2, h1: 15, n2: 5, h2: 6 },
    ] as const;
    const c = rng.pick(cases);
    const k = c.n1 * c.h1;
    return {
      instanceId: nextId("cl-inv"),
      worldId,
      hostId,
      band,
      topicId: "cl-inverse-var",
      nerdcTag: "NERDC JSS Inverse Variation",
      topicLabel: { en: "Inverse variation shift", pcm: "Inverse variation" },
      prompt: {
        en: `${c.n1} nurses sort clinic files in ${c.h1} hours. At the same rate, how many hours will ${c.n2} nurses take?`,
        pcm: `${c.n1} nurses sort files in ${c.h1} hours. At same rate, how many hours ${c.n2} nurses go take?`,
      },
      hint: {
        en: `More nurses take less time: keep product n × h = ${k} constant.`,
        pcm: `Inverse rule: n₁ × h₁ = n₂ × h₂ = ${k}.`,
      },
      workingSteps: {
        en: [
          `Total nurse-hours k = ${c.n1} × ${c.h1} = ${k}.`,
          `Hours for ${c.n2} nurses = ${k} ÷ ${c.n2} = ${c.h2} hours.`,
        ],
        pcm: [`k = ${c.n1} × ${c.h1} = ${k}.`, `${k} ÷ ${c.n2} = ${c.h2} hours.`],
      },
      rightReaction: {
        en: `${c.h2} hours! Clean inverse proportion.`,
        pcm: `${c.h2} hours sharp! Inverse rule work.`,
      },
      wrongReaction: {
        en: `This is inverse variation: multiply ${c.n1} × ${c.h1}, then divide by ${c.n2}.`,
        pcm: `No use direct ratio — multiply ${c.n1} × ${c.h1}, then divide by ${c.n2}.`,
      },
      interaction: { kind: "keypad", answer: String(c.h2), unit: "hours" },
      displayAnswer: `${c.h2} hours`,
    };
  };

  const makeJssGroupedMean = (): GeneratedProblem => {
    // 3 symmetric classes around midpoint m2 with equal edge frequencies -> exact mean = m2,
    // or clean asymmetric integer mean!
    const cases = [
      { labels: ["1-5", "6-10", "11-15"], mids: [3, 8, 13], freqs: [2, 5, 3], mean: 8.5 },
      { labels: ["1-5", "6-10", "11-15"], mids: [3, 8, 13], freqs: [3, 4, 3], mean: 8 },
      { labels: ["2-6", "7-11", "12-16"], mids: [4, 9, 14], freqs: [4, 2, 4], mean: 9 },
      { labels: ["0-4", "5-9", "10-14"], mids: [2, 7, 12], freqs: [1, 3, 6], mean: 9.5 },
      { labels: ["1-5", "6-10", "11-15"], mids: [3, 8, 13], freqs: [5, 2, 3], mean: 7 },
    ] as const;
    // Use only exact-integer mean sets for clean keypad entry
    const cleanCases = cases.filter((c) => Number.isInteger(c.mean));
    const c = rng.pick(cleanCases);
    const totalF = c.freqs[0] + c.freqs[1] + c.freqs[2];
    const sumFx = c.mids[0] * c.freqs[0] + c.mids[1] * c.freqs[1] + c.mids[2] * c.freqs[2];
    return {
      instanceId: nextId("cl-gmean"),
      worldId,
      hostId,
      band,
      topicId: "cl-grouped-mean",
      nerdcTag: "NERDC JSS Mean of Grouped Data",
      topicLabel: { en: "Grouped frequency mean", pcm: "Grouped table mean" },
      prompt: {
        en: `Age groups have midpoints ${c.mids.join(", ")} with frequencies shown. Estimate mean age.`,
        pcm: `Age groups get midpoints ${c.mids.join(", ")} and chart count. Find mean age.`,
      },
      hint: {
        en: `Multiply each midpoint by its frequency, add Σfx, then divide by Σf = ${totalF}.`,
        pcm: `Find Σ(midpoint × count) then divide by total ${totalF}.`,
      },
      workingSteps: {
        en: [
          `Σfx = ${c.mids[0]}×${c.freqs[0]} + ${c.mids[1]}×${c.freqs[1]} + ${c.mids[2]}×${c.freqs[2]} = ${sumFx}.`,
          `Mean = ${sumFx} ÷ ${totalF} = ${c.mean}.`,
        ],
        pcm: [`Σfx = ${sumFx}, total f = ${totalF}.`, `Mean = ${sumFx} ÷ ${totalF} = ${c.mean}.`],
      },
      rightReaction: {
        en: `Mean age ${c.mean} computed cleanly from Σfx / Σf.`,
        pcm: `${c.mean} exact! Grouped mean clear.`,
      },
      wrongReaction: {
        en: `Use class midpoints × frequency, then divide by total frequency ${totalF}.`,
        pcm: `Divide total Σfx by total people ${totalF}.`,
      },
      diagram: {
        kind: "bar-chart",
        unit: "pts",
        bars: c.labels.map((lbl, idx) => ({ label: lbl, value: c.freqs[idx]! })),
      },
      interaction: { kind: "keypad", answer: String(c.mean) },
      displayAnswer: `${c.mean}`,
    };
  };

  const makeJssCumFreq = (): GeneratedProblem => {
    const f1 = rng.int(4, 10);
    const f2 = rng.int(6, 12);
    const f3 = rng.int(5, 11);
    const f4 = rng.int(3, 8);
    const useThree = rng.int(0, 1) === 0;
    const cutoff = useThree ? "30 min" : "20 min";
    const ans = useThree ? f1 + f2 + f3 : f1 + f2;
    return {
      instanceId: nextId("cl-cf"),
      worldId,
      hostId,
      band,
      topicId: "cl-cum-freq",
      nerdcTag: "NERDC JSS Cumulative Frequency",
      topicLabel: { en: "Cumulative frequency", pcm: "Cumulative total" },
      prompt: {
        en: `Chart shows clinic waiting times. Find cumulative frequency for ${cutoff} or less.`,
        pcm: `Chart show waiting time. Find cumulative total for ${cutoff} or less.`,
      },
      hint: {
        en: useThree
          ? `Add the first 3 bars: ${f1} + ${f2} + ${f3}.`
          : `Add the first 2 bars: ${f1} + ${f2}.`,
        pcm: useThree ? `Add first 3 bars together.` : `Add first 2 bars together.`,
      },
      workingSteps: {
        en: [
          `Cumulative frequency adds every group up to ${cutoff}.`,
          useThree ? `${f1} + ${f2} + ${f3} = ${ans} patients.` : `${f1} + ${f2} = ${ans} patients.`,
        ],
        pcm: [`Add bars up to ${cutoff} = ${ans} patients.`],
      },
      rightReaction: {
        en: `${ans} patients seen within ${cutoff}.`,
        pcm: `${ans} patients! Cumulative count solid.`,
      },
      wrongReaction: {
        en: `Cumulative means running total from the first class up to ${cutoff}.`,
        pcm: `Add from first bar reach ${cutoff}, no pick one bar alone.`,
      },
      diagram: {
        kind: "bar-chart",
        unit: "pts",
        bars: [
          { label: "0-10m", value: f1 },
          { label: "11-20m", value: f2 },
          { label: "21-30m", value: f3 },
          { label: "31-40m", value: f4 },
        ],
      },
      interaction: { kind: "keypad", answer: String(ans), unit: "patients" },
      displayAnswer: `${ans}`,
    };
  };

  const makeJssHireTax = (): GeneratedProblem => {
    const isHire = rng.int(0, 1) === 0;
    if (isHire) {
      const cash = rng.pick([40000, 50000, 60000, 80000] as const);
      const deposit = Math.round(cash * 0.25);
      const months = 6;
      const monthly = Math.round((cash * 0.9) / months);
      const hpTotal = deposit + months * monthly;
      const extra = hpTotal - cash;
      return {
        instanceId: nextId("cl-hp"),
        worldId,
        hostId,
        band,
        topicId: "cl-hire-tax",
        nerdcTag: "NERDC JSS Hire Purchase",
        topicLabel: { en: "Hire purchase & tax", pcm: "Hire purchase & tax" },
        prompt: {
          en: `A clinic monitor costs ₦${cash} cash, or ₦${deposit} deposit plus ${months} × ₦${monthly} on hire purchase. How much extra is paid?`,
          pcm: `Monitor cash price na ₦${cash}, or ₦${deposit} deposit plus ${months} × ₦${monthly} on hire purchase. How much extra dem pay?`,
        },
        hint: {
          en: `Find Hire Purchase = deposit + (${months} × ₦${monthly}), then subtract ₦${cash}.`,
          pcm: `Total hire pay = ₦${deposit} + ${months} × ₦${monthly}, then minus ₦${cash}.`,
        },
        workingSteps: {
          en: [
            `HP total = ₦${deposit} + ₦${months * monthly} = ₦${hpTotal}.`,
            `Extra paid = ₦${hpTotal} − ₦${cash} = ₦${extra}.`,
          ],
          pcm: [`HP total = ₦${hpTotal}.`, `Extra = ₦${hpTotal} − ₦${cash} = ₦${extra}.`],
        },
        rightReaction: {
          en: `₦${extra} hire-purchase charge spotted cleanly.`,
          pcm: `₦${extra}! You spot the extra charge.`,
        },
        wrongReaction: {
          en: `Include the deposit before subtracting the cash price.`,
          pcm: `Add deposit + installments first, then minus cash price.`,
        },
        interaction: { kind: "keypad", answer: String(extra), unit: "₦" },
        displayAnswer: `₦${extra}`,
      };
    }
    const taxable = rng.pick([20000, 30000, 40000, 50000] as const);
    const rate = rng.pick([5, 10, 15] as const);
    const tax = (taxable * rate) / 100;
    return {
      instanceId: nextId("cl-tax"),
      worldId,
      hostId,
      band,
      topicId: "cl-hire-tax",
      nerdcTag: "NERDC JSS Income Tax Calculation",
      topicLabel: { en: "Hire purchase & tax", pcm: "Clinic PAYE tax" },
      prompt: {
        en: `Taxable clinic allowance is ₦${taxable} at a ${rate}% tax rate. Find tax paid.`,
        pcm: `Taxable pay na ₦${taxable} at ${rate}% tax rate. How much tax?`,
      },
      hint: {
        en: `Tax = (${rate} ÷ 100) × ₦${taxable}.`,
        pcm: `Find ${rate}% of ₦${taxable}.`,
      },
      workingSteps: {
        en: [`Tax = (${rate}/100) × ₦${taxable} = ₦${tax}.`],
        pcm: [`${rate}% of ₦${taxable} = ₦${tax}.`],
      },
      rightReaction: {
        en: `₦${tax} tax calculated cleanly.`,
        pcm: `₦${tax}! Tax ledger straight.`,
      },
      wrongReaction: {
        en: `Multiply ₦${taxable} by ${rate} then divide by 100.`,
        pcm: `Remember divide by 100 for percent.`,
      },
      interaction: { kind: "keypad", answer: String(tax), unit: "₦" },
      displayAnswer: `₦${tax}`,
    };
  };

  // ---------- SSS 1-3 (Core + Further, max 25 words per line) ----------
  const makeSssQuartilesIqr = (): GeneratedProblem => {
    const start = rng.int(10, 22);
    const d1 = rng.int(2, 4);
    const d2 = rng.int(2, 5);
    const d3 = rng.int(2, 5);
    const arr = [
      start,
      start + d1, // Q1 (index 1 of 7)
      start + d1 + 2,
      start + d1 + 2 + d2, // Q2 median (index 3)
      start + d1 + 2 + d2 + 2,
      start + d1 + 2 + d2 + 2 + d3, // Q3 (index 5)
      start + d1 + 2 + d2 + 2 + d3 + 3,
    ];
    const q1 = arr[1]!;
    const q3 = arr[5]!;
    const iqr = q3 - q1;
    return {
      instanceId: nextId("cl-iqr"),
      worldId,
      hostId,
      band,
      track: "core" as MathTrack,
      topicId: "cl-quartile-iqr",
      nerdcTag: "WAEC Core Quartiles & Interquartile Range",
      topicLabel: { en: "Quartiles & IQR", pcm: "Quartiles & IQR" },
      prompt: {
        en: `7 sorted pulse-recovery times are shown. Find the interquartile range (Q₃ − Q₁).`,
        pcm: `7 sorted recovery times dey board. Find interquartile range (Q₃ − Q₁).`,
      },
      hint: {
        en: `For 7 sorted values, Q₁ is the 2nd value (${q1}) and Q₃ is the 6th value (${q3}).`,
        pcm: `2nd value na Q₁, 6th value na Q₃. Minus Q₁ from Q₃.`,
      },
      workingSteps: {
        en: [
          `Lower quartile Q₁ = ${q1}, upper quartile Q₃ = ${q3}.`,
          `IQR = Q₃ − Q₁ = ${q3} − ${q1} = ${iqr}.`,
        ],
        pcm: [`Q₁ = ${q1}, Q₃ = ${q3}.`, `IQR = ${q3} − ${q1} = ${iqr}.`],
      },
      rightReaction: {
        en: `IQR = ${iqr}! Clean middle-50% spread.`,
        pcm: `IQR = ${iqr} sharp!`,
      },
      wrongReaction: {
        en: `Do not use max − min (that is range); use Q₃ − Q₁.`,
        pcm: `IQR na Q₃ minus Q₁, no be full range.`,
      },
      diagram: { kind: "sequence-tiles", terms: arr },
      interaction: { kind: "keypad", answer: String(iqr) },
      displayAnswer: `${iqr}`,
    };
  };

  const makeSssStdDev = (): GeneratedProblem => {
    const useFive = rng.int(0, 1) === 0;
    if (useFive) {
      // Deviations (-3k, -k, 0, +k, +3k) -> sum sq = 20k^2 -> var = 4k^2 -> sigma = 2k
      const m = rng.int(12, 24);
      const k = rng.int(1, 3);
      const vals = [m - 3 * k, m - k, m, m + k, m + 3 * k];
      const variance = 4 * k * k;
      const sigma = 2 * k;
      return {
        instanceId: nextId("cl-sd"),
        worldId,
        hostId,
        band,
        track: "core" as MathTrack,
        topicId: "cl-std-dev",
        nerdcTag: "WAEC Core Standard Deviation",
        topicLabel: { en: "Standard deviation σ", pcm: "Standard deviation σ" },
        prompt: {
          en: `Clinic readings are ${vals.join(", ")} (mean ${m}). Find standard deviation σ.`,
          pcm: `Clinic scores na ${vals.join(", ")} (mean ${m}). Find standard deviation σ.`,
        },
        hint: {
          en: `Square each (x − ${m}), average them to get variance σ², then take √.`,
          pcm: `Find variance first: average of (x − ${m})², then square root.`,
        },
        workingSteps: {
          en: [
            `Deviations: ${-3 * k}, ${-k}, 0, ${k}, ${3 * k}; sum of squares = ${20 * k * k}.`,
            `Variance σ² = ${20 * k * k} ÷ 5 = ${variance}, so σ = √${variance} = ${sigma}.`,
          ],
          pcm: [`Variance = ${variance}.`, `σ = √${variance} = ${sigma}.`],
        },
        rightReaction: {
          en: `σ = ${sigma}! You remembered the final square root.`,
          pcm: `σ = ${sigma}! Standard deviation lock.`,
        },
        wrongReaction: {
          en: `Standard deviation σ is the square root of variance (${variance}).`,
          pcm: `No stop at variance ${variance} — take square root to get σ.`,
        },
        diagram: { kind: "sequence-tiles", terms: vals },
        interaction: { kind: "keypad", answer: String(sigma) },
        displayAnswer: `${sigma}`,
      };
    }
    const m = rng.int(10, 22);
    const d = rng.int(2, 6);
    const vals = [m - d, m - d, m + d, m + d];
    return {
      instanceId: nextId("cl-sd"),
      worldId,
      hostId,
      band,
      track: "core" as MathTrack,
      topicId: "cl-std-dev",
      nerdcTag: "WAEC Core Standard Deviation",
      topicLabel: { en: "Standard deviation σ", pcm: "Standard deviation σ" },
      prompt: {
        en: `4 blood-sugar readings are ${vals.join(", ")} (mean ${m}). Find standard deviation σ.`,
        pcm: `4 readings na ${vals.join(", ")} (mean ${m}). Find standard deviation σ.`,
      },
      hint: {
        en: `Every reading is ${d} away from mean ${m}, so variance = ${d}².`,
        pcm: `Each number stay ${d} far from ${m}. Square root of ${d * d} na σ.`,
      },
      workingSteps: {
        en: [
          `Variance σ² = (${d}² + ${d}² + ${d}² + ${d}²) ÷ 4 = ${d * d}.`,
          `Standard deviation σ = √${d * d} = ${d}.`,
        ],
        pcm: [`Variance = ${d * d}, so σ = ${d}.`],
      },
      rightReaction: {
        en: `σ = ${d}! Exact spread around the mean.`,
        pcm: `σ = ${d} sharp!`,
      },
      wrongReaction: {
        en: `Remember σ = √variance, not variance itself.`,
        pcm: `Take square root of variance ${d * d}.`,
      },
      diagram: { kind: "sequence-tiles", terms: vals },
      interaction: { kind: "keypad", answer: String(d) },
      displayAnswer: `${d}`,
    };
  };

  const makeSssPartialVar = (): GeneratedProblem => {
    const a = rng.pick([200, 300, 400, 500] as const);
    const b = rng.pick([50, 80, 100, 120] as const);
    const n1 = 2;
    const n2 = 5;
    const n3 = rng.pick([8, 10] as const);
    const c1 = a + b * n1;
    const c2 = a + b * n2;
    const c3 = a + b * n3;
    return {
      instanceId: nextId("cl-pvar"),
      worldId,
      hostId,
      band,
      track: "core" as MathTrack,
      topicId: "cl-partial-var",
      nerdcTag: "WAEC Core Partial Variation",
      topicLabel: { en: "Partial variation cost", pcm: "Partial variation" },
      prompt: {
        en: `Bill C = a + bN. For N=${n1}, C=₦${c1}; for N=${n2}, C=₦${c2}. Find C when N=${n3}.`,
        pcm: `Bill C = a + bN. For N=${n1}, C=₦${c1}; for N=${n2}, C=₦${c2}. Find C when N=${n3}.`,
      },
      hint: {
        en: `Subtract equations: (${c2} − ${c1}) ÷ (${n2} − ${n1}) gives b = ${b}, then find fixed a.`,
        pcm: `Find b = (${c2} − ${c1}) ÷ (${n2} − ${n1}) = ${b}, then find a.`,
      },
      workingSteps: {
        en: [
          `3b = ${c2} − ${c1} = ${c2 - c1} ⇒ b = ${b}; a = ${c1} − ${b * n1} = ${a}.`,
          `For N = ${n3}: C = ${a} + ${b}(${n3}) = ₦${c3}.`,
        ],
        pcm: [`b = ${b}, fixed fee a = ${a}.`, `C = ${a} + ${b}×${n3} = ₦${c3}.`],
      },
      rightReaction: {
        en: `₦${c3}! Both fixed fee and per-patient rate locked.`,
        pcm: `₦${c3}! Partial variation clean.`,
      },
      wrongReaction: {
        en: `Solve for b from the difference first, then back-substitute for fixed constant a.`,
        pcm: `Find rate b first, then find fixed fee a.`,
      },
      interaction: { kind: "keypad", answer: String(c3), unit: "₦" },
      displayAnswer: `₦${c3}`,
    };
  };

  const makeSssExpDecay = (): GeneratedProblem => {
    const isDecay = rng.int(0, 1) === 0;
    const steps = rng.int(2, 4);
    const period = rng.pick([2, 3, 4] as const);
    const totalT = steps * period;
    if (isDecay) {
      const rem = rng.pick([10, 15, 20, 25] as const);
      const n0 = rem * 2 ** steps;
      return {
        instanceId: nextId("cl-exp"),
        worldId,
        hostId,
        band,
        track: "further" as MathTrack,
        topicId: "cl-exp-decay",
        nerdcTag: "WAEC Further Maths: Exponential Half-Life Decay",
        topicLabel: { en: "Exponential half-life", pcm: "Further: Half-life decay" },
        prompt: {
          en: `${n0} mg drug has half-life ${period} h. How many mg remain active after ${totalT} h?`,
          pcm: `${n0} mg medicine halve every ${period} h. How many mg remain after ${totalT} h?`,
        },
        hint: {
          en: `Number of half-lives k = ${totalT} ÷ ${period} = ${steps}. Compute ${n0} × (1/2)^${steps}.`,
          pcm: `Divide ${n0} by 2 for ${steps} times.`,
        },
        workingSteps: {
          en: [
            `Half-life cycles k = ${totalT} ÷ ${period} = ${steps}.`,
            `N = ${n0} ÷ 2^${steps} = ${n0} ÷ ${2 ** steps} = ${rem} mg.`,
          ],
          pcm: [`${steps} half-lives pass.`, `${n0} ÷ ${2 ** steps} = ${rem} mg.`],
        },
        rightReaction: {
          en: `${rem} mg left after ${steps} half-lives.`,
          pcm: `${rem} mg! Exponential decay exact.`,
        },
        wrongReaction: {
          en: `Halve the amount ${steps} times, do not subtract linearly.`,
          pcm: `Divide by 2 repeatedly (${steps} times).`,
        },
        interaction: { kind: "keypad", answer: String(rem), unit: "mg" },
        displayAnswer: `${rem} mg`,
      };
    }
    const base = rng.pick([5, 10, 15, 20] as const);
    const finalPop = base * 2 ** steps;
    return {
      instanceId: nextId("cl-exp"),
      worldId,
      hostId,
      band,
      track: "further" as MathTrack,
      topicId: "cl-exp-decay",
      nerdcTag: "WAEC Further Maths: Exponential Growth",
      topicLabel: { en: "Exponential growth/decay", pcm: "Further: Exp growth" },
      prompt: {
        en: `A lab culture of ${base} cells doubles every ${period} h. What is the cell count after ${totalT} h?`,
        pcm: `${base} lab cells double every ${period} h. Wetin be the cell count after ${totalT} h?`,
      },
      hint: {
        en: `Doubling cycles k = ${totalT} ÷ ${period} = ${steps}. Compute ${base} × 2^${steps}.`,
        pcm: `Times ${base} by 2^${steps} = ${2 ** steps}.`,
      },
      workingSteps: {
        en: [
          `Cycles k = ${totalT} ÷ ${period} = ${steps}.`,
          `N = ${base} × 2^${steps} = ${base} × ${2 ** steps} = ${finalPop}.`,
        ],
        pcm: [`${steps} doublings: ${base} × ${2 ** steps} = ${finalPop}.`],
      },
      rightReaction: {
        en: `${finalPop} cells predicted cleanly.`,
        pcm: `${finalPop} cells sharp!`,
      },
      wrongReaction: {
        en: `Use N = N₀ × 2^k with k = ${steps}.`,
        pcm: `Multiply by 2^${steps}, not just ${steps}.`,
      },
      interaction: { kind: "keypad", answer: String(finalPop) },
      displayAnswer: `${finalPop}`,
    };
  };

  const makeSssBinomialPartial = (): GeneratedProblem => {
    const isBinomial = rng.int(0, 1) === 0;
    if (isBinomial) {
      const n = rng.pick([4, 5, 6] as const);
      const k = rng.pick([1, 2, 3] as const);
      const nC2 = (n * (n - 1)) / 2;
      const coeff = nC2 * k * k;
      return {
        instanceId: nextId("cl-bin"),
        worldId,
        hostId,
        band,
        track: "further" as MathTrack,
        topicId: "cl-binomial-exp",
        nerdcTag: "WAEC Further Maths: Binomial Theorem",
        topicLabel: { en: "Binomial & partial fractions", pcm: "Further: Binomial x²" },
        prompt: {
          en: `Find the coefficient of x² in the binomial expansion of (1 + ${k === 1 ? "" : k}x)^${n}.`,
          pcm: `Find coefficient of x² inside (1 + ${k === 1 ? "" : k}x)^${n}.`,
        },
        hint: {
          en: `Term in x² is ⁿC₂ · (${k}x)² where ⁿC₂ = ${nC2}.`,
          pcm: `Use ⁿC₂ × ${k}² = ${nC2} × ${k * k}.`,
        },
        workingSteps: {
          en: [
            `${n}C₂ = (${n} × ${n - 1}) ÷ 2 = ${nC2}.`,
            `Coefficient = ${nC2} × ${k}² = ${coeff}.`,
          ],
          pcm: [`${n}C₂ = ${nC2}.`, `${nC2} × ${k * k} = ${coeff}.`],
        },
        rightReaction: {
          en: `${coeff}! Crisp binomial expansion coefficient.`,
          pcm: `${coeff} sharp! Binomial rule lock.`,
        },
        wrongReaction: {
          en: `Remember to square ${k} as well as multiplying by ${n}C₂.`,
          pcm: `No forget square ${k}: ${nC2} × ${k}².`,
        },
        interaction: { kind: "keypad", answer: String(coeff) },
        displayAnswer: `${coeff}`,
      };
    }
    // Partial fractions cover-up: P / ((x - a)(x - b)) = A/(x - a) + B/(x - b), a > b
    const b = rng.int(1, 3);
    const diff = rng.int(2, 4);
    const a = b + diff;
    const ansA = rng.int(2, 6);
    const pVal = ansA * diff;
    return {
      instanceId: nextId("cl-pf"),
      worldId,
      hostId,
      band,
      track: "further" as MathTrack,
      topicId: "cl-binomial-exp",
      nerdcTag: "WAEC Further Maths: Partial Fractions",
      topicLabel: { en: "Binomial & partial fractions", pcm: "Further: Partial frac" },
      prompt: {
        en: `Split ${pVal} / ((x − ${a})(x − ${b})) = A/(x − ${a}) + B/(x − ${b}). Find A.`,
        pcm: `Split ${pVal} / ((x − ${a})(x − ${b})) = A/(x − ${a}) + B/(x − ${b}). Find A.`,
      },
      hint: {
        en: `Cover up (x − ${a}) and substitute x = ${a}: A = ${pVal} ÷ (${a} − ${b}).`,
        pcm: `Put x = ${a} inside ${pVal} ÷ (x − ${b}).`,
      },
      workingSteps: {
        en: [
          `Multiply through: ${pVal} = A(x − ${b}) + B(x − ${a}).`,
          `Set x = ${a}: ${pVal} = A(${diff}) ⇒ A = ${ansA}.`,
        ],
        pcm: [`Set x = ${a}: ${pVal} = ${diff}A.`, `A = ${pVal} ÷ ${diff} = ${ansA}.`],
      },
      rightReaction: {
        en: `A = ${ansA}! Cover-up rule makes partial fractions fast.`,
        pcm: `A = ${ansA} sharp!`,
      },
      wrongReaction: {
        en: `Substitute x = ${a} into ${pVal} = A(x − ${b}) + B(x − ${a}).`,
        pcm: `Put x = ${a} so B part turn zero, then divide.`,
      },
      interaction: { kind: "keypad", answer: String(ansA) },
      displayAnswer: `${ansA}`,
    };
  };

  const makeJssWorkRate = (): GeneratedProblem => {
    const mode = rng.int(0, 1);
    if (mode === 0) {
      const pairs = [
        { a: 3, b: 6, ans: 2 },
        { a: 4, b: 12, ans: 3 },
        { a: 6, b: 12, ans: 4 },
        { a: 5, b: 20, ans: 4 },
        { a: 10, b: 15, ans: 6 },
        { a: 6, b: 3, ans: 2 },
      ] as const;
      const c = rng.pick(pairs);
      return {
        instanceId: nextId("cl-wrate"),
        worldId,
        hostId,
        band,
        topicId: "cl-work-rate",
        nerdcTag: "NERDC JSS / WAEC / GMAT / SAT — Combined Work Rate",
        topicLabel: { en: "Combined work & pipe rates", pcm: "Work & tank rate" },
        prompt: {
          en: `Nurse A prepares a ward in ${c.a} hours alone, while Nurse B takes ${c.b} hours alone. Working together, how many hours will they take?`,
          pcm: `Nurse A arrange ward in ${c.a} hours alone, while Nurse B take ${c.b} hours alone. If dem work together, how many hours e go take?`,
        },
        hint: {
          en: `Add their hourly work rates: 1/t = 1/${c.a} + 1/${c.b}, or compute (${c.a} × ${c.b}) ÷ (${c.a} + ${c.b}).`,
          pcm: `Add rate per hour: 1/t = 1/${c.a} + 1/${c.b}, so t = (${c.a}×${c.b}) ÷ (${c.a}+${c.b}).`,
        },
        workingSteps: {
          en: [
            `Combined rate per hour = 1/${c.a} + 1/${c.b} = (${c.a + c.b}) / (${c.a * c.b}) = 1/${c.ans}.`,
            `Time together t = ${c.ans} hours.`,
          ],
          pcm: [
            `1/t = 1/${c.a} + 1/${c.b} = 1/${c.ans}.`,
            `Together time t = ${c.ans} hours.`,
          ],
        },
        rightReaction: {
          en: `${c.ans} hours! Adding hourly rates beats adding times every time.`,
          pcm: `${c.ans} hours sharp! Combined rate formula lock.`,
        },
        wrongReaction: {
          en: `Never add or average ${c.a} and ${c.b} — working together must take LESS than ${Math.min(c.a, c.b)} hours!`,
          pcm: `No add ${c.a} + ${c.b} — two people together must finish faster than ${Math.min(c.a, c.b)} hours!`,
        },
        interaction: { kind: "keypad", answer: String(c.ans), unit: "hours" },
        displayAnswer: `${c.ans} hours`,
      };
    }

    const tanks = [
      { fill: 4, drain: 12, ans: 6 },
      { fill: 3, drain: 6, ans: 6 },
      { fill: 4, drain: 6, ans: 12 },
      { fill: 6, drain: 18, ans: 9 },
      { fill: 8, drain: 24, ans: 12 },
    ] as const;
    const c = rng.pick(tanks);
    return {
      instanceId: nextId("cl-pipe"),
      worldId,
      hostId,
      band,
      topicId: "cl-work-rate",
      nerdcTag: "NERDC JSS / WAEC / GMAT — Inlet & Drain Tank Rates",
      topicLabel: { en: "Combined work & pipe rates", pcm: "Work & tank rate" },
      prompt: {
        en: `A tap fills a clinic tank in ${c.fill} hours, while an open drain empties it in ${c.drain} hours. With both open, how many hours to fill the tank?`,
        pcm: `Tap fill clinic tank in ${c.fill} hours, while open drain empty am in ${c.drain} hours. If both open, how many hours tank go take full?`,
      },
      hint: {
        en: `Subtract the drain rate from the fill rate: 1/t = 1/${c.fill} − 1/${c.drain}.`,
        pcm: `Minus drain rate from fill rate: 1/t = 1/${c.fill} − 1/${c.drain}.`,
      },
      workingSteps: {
        en: [
          `Net hourly fill fraction = 1/${c.fill} − 1/${c.drain} = 1/${c.ans}.`,
          `Time to fill tank = ${c.ans} hours.`,
        ],
        pcm: [
          `Net rate = 1/${c.fill} − 1/${c.drain} = 1/${c.ans}.`,
          `Full tank time = ${c.ans} hours.`,
        ],
      },
      rightReaction: {
        en: `${c.ans} hours! Net rate 1/${c.fill} − 1/${c.drain} handled cleanly.`,
        pcm: `${c.ans} hours confirm! Tap minus drain rate clean.`,
      },
      wrongReaction: {
        en: `Since the drain removes water, subtract rates: 1/t = 1/${c.fill} − 1/${c.drain}.`,
        pcm: `Drain dey comot water, so use 1/${c.fill} − 1/${c.drain}.`,
      },
      interaction: { kind: "keypad", answer: String(c.ans), unit: "hours" },
      displayAnswer: `${c.ans} hours`,
    };
  };

  const makersByBand: Record<ClassBand, Record<string, () => GeneratedProblem>> = {
    p1_3: {
      "cl-temp-read": makeP1Temp,
      "cl-dose-ml": makeP1DoseMl,
      "cl-mass-g": makeP1MassKg,
      "cl-tally-ward": makeP1WardTally,
    },
    p4_6: {
      "cl-litre-ml": makeP4LitreMl,
      "cl-unit-dose": makeP4UnitDose,
      "cl-time-dose": makeP4TimeDose,
      "cl-pct-vax": makeP4PctVax,
    },
    jss: {
      "cl-inverse-var": makeJssInverseVar,
      "cl-work-rate": makeJssWorkRate,
      "cl-grouped-mean": makeJssGroupedMean,
      "cl-cum-freq": makeJssCumFreq,
      "cl-hire-tax": makeJssHireTax,
    },
    sss: {
      "cl-quartile-iqr": makeSssQuartilesIqr,
      "cl-std-dev": makeSssStdDev,
      "cl-partial-var": makeSssPartialVar,
      "cl-exp-decay": makeSssExpDecay,
      "cl-binomial-exp": makeSssBinomialPartial,
    },
  };

  const makers = makersByBand[band];
  if (requestedTopicId && makers[requestedTopicId]) {
    return [makers[requestedTopicId]!()];
  }

  let keys = Object.keys(makers);
  if (band === "sss" && options?.secondaryFocus === "core") {
    keys = ["cl-quartile-iqr", "cl-std-dev", "cl-partial-var"];
  } else if (band === "sss" && options?.secondaryFocus === "further") {
    keys = ["cl-exp-decay", "cl-binomial-exp"];
  }

  const count = options?.count ?? 5;
  const shuffled = rng.shuffle(keys);
  const out: GeneratedProblem[] = [];
  for (let i = 0; i < count; i++) {
    const key = shuffled[i % shuffled.length]!;
    out.push(makers[key]!());
  }
  return out;
}
