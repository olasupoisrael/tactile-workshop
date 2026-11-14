// src/lib/curriculum/football.gen.ts
// Coach Musa — Football Field: bar charts, missing-value balance equations,
// mean & median stats, quadratic roots, and AP sequences across P1-3 to SSS 1-3.

import type { ClassBand } from "@/lib/progress-storage";
import { buildChoices, type GeneratedProblem, type Rng } from "./types";

export function generateFootballProblems(
  band: ClassBand,
  rng: Rng,
  requestedTopicId?: string,
): GeneratedProblem[] {
  const hostId = "coach-musa";
  const worldId = "football";

  const makeP1Chart = (): GeneratedProblem => {
    const e = rng.int(2, 6);
    const l = e + rng.int(2, 4);
    const f = Math.max(1, e - rng.int(1, 2));
    const total = e + l + f;
    return {
      instanceId: `fb-chart-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "fb-tally-bar",
      nerdcTag: "NERDC P1-3 Pictograms & Bar Addition",
      topicLabel: { en: "Match goal chart", pcm: "Goal tally chart" },
      prompt: {
        en: `Read the chart. How many goals did all 3 teams score?`,
        pcm: `Check bar chart. How many goals all 3 house score?`,
      },
      hint: {
        en: `Add Eagles (${e}), Lions (${l}), and Falcons (${f}).`,
        pcm: `Add ${e} + ${l} + ${f} join together.`,
      },
      workingSteps: {
        en: [
          `Eagles = ${e}, Lions = ${l}, Falcons = ${f}.`,
          `Total = ${e} + ${l} + ${f} = ${total}.`,
        ],
        pcm: [
          `Eagles = ${e}, Lions = ${l}, Falcons = ${f}.`,
          `All goals = ${e} + ${l} + ${f} = ${total}.`,
        ],
      },
      rightReaction: {
        en: `${total} goals counted clean! Good reading of the bars.`,
        pcm: `${total} goals confirm! Your eye sharp for chart.`,
      },
      wrongReaction: {
        en: `Read the height of every bar on the pitch chart.`,
        pcm: `Count height of all 3 bar join together.`,
      },
      diagram: {
        kind: "bar-chart",
        bars: [
          { label: "Eagles", value: e },
          { label: "Lions", value: l },
          { label: "Falcons", value: f },
        ],
        unit: "goals",
      },
      interaction: { kind: "keypad", answer: String(total), unit: "goals" },
      displayAnswer: `${total}`,
    };
  };

  const makeP1Balance = (): GeneratedProblem => {
    const onPitch = rng.int(4, 7);
    const needed = rng.int(3, 6);
    const fullSide = onPitch + needed;
    const startGuess = Math.max(1, needed - 2);
    return {
      instanceId: `fb-bal1-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "fb-team-balance",
      nerdcTag: "NERDC P1-3 Open Sentences",
      topicLabel: { en: "Balance team sides", pcm: "Make two side equal" },
      prompt: {
        en: `Side A has ${onPitch} + k to match ${fullSide}. Balance k.`,
        pcm: `Side A get ${onPitch} + k to equal ${fullSide}. Balance k.`,
      },
      hint: {
        en: `Slide k until left pan matches ${fullSide}.`,
        pcm: `Adjust k until left pan balance ${fullSide}.`,
      },
      workingSteps: {
        en: [
          `${onPitch} + k = ${fullSide}.`,
          `k = ${fullSide} − ${onPitch} = ${needed}.`,
        ],
        pcm: [
          `${onPitch} + k = ${fullSide}.`,
          `k = ${fullSide} − ${onPitch} = ${needed}.`,
        ],
      },
      rightReaction: {
        en: `Both squads at ${fullSide}. Whistle blows, game on!`,
        pcm: `Two side equal ${fullSide}. Kickoff ready!`,
      },
      wrongReaction: {
        en: `Watch which side tips heavy and adjust k step by step.`,
        pcm: `Watch side wey heavy for scale, adjust k.`,
      },
      interaction: {
        kind: "balance-scale",
        coeffLeft: 1,
        fixedLeft: onPitch,
        variableLabel: "k",
        fixedRight: fullSide,
        startGuess,
        minGuess: 0,
        maxGuess: fullSide,
        step: 1,
        answer: needed,
        unit: "players",
      },
      displayAnswer: `${needed}`,
    };
  };

  const makeP4Mean = (): GeneratedProblem => {
    const targetMean = rng.int(3, 6);
    const d = rng.int(1, 2);
    const s1 = targetMean - d;
    const s2 = targetMean;
    const s3 = targetMean + d;
    return {
      instanceId: `fb-mean-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "fb-mean-goals",
      nerdcTag: "NERDC P4-6 Mean Average",
      topicLabel: { en: "Mean goals per match", pcm: "Average goal per game" },
      prompt: {
        en: `Team scored ${s1}, ${s2}, ${s3} across 3 matches. Find the mean score.`,
        pcm: `Team score ${s1}, ${s2}, ${s3} for 3 match. Find average per match.`,
      },
      hint: {
        en: `Sum all 3 bar scores and divide by 3 matches.`,
        pcm: `Add all 3 score together, divide by 3.`,
      },
      workingSteps: {
        en: [
          `Sum = ${s1} + ${s2} + ${s3} = ${targetMean * 3}.`,
          `Mean = ${targetMean * 3} / 3 = ${targetMean}.`,
        ],
        pcm: [
          `Total = ${s1} + ${s2} + ${s3} = ${targetMean * 3}.`,
          `Mean = ${targetMean * 3} / 3 = ${targetMean}.`,
        ],
      },
      rightReaction: {
        en: `${targetMean} goals per match average. Steady strike force.`,
        pcm: `${targetMean} goal average per match! Sharp striker.`,
      },
      wrongReaction: {
        en: `Add all 3 values first, then divide by 3.`,
        pcm: `Join the 3 score first, divide by 3.`,
      },
      diagram: {
        kind: "bar-chart",
        bars: [
          { label: "M1", value: s1 },
          { label: "M2", value: s2 },
          { label: "M3", value: s3 },
        ],
        unit: "goals",
      },
      interaction: { kind: "keypad", answer: String(targetMean) },
      displayAnswer: `${targetMean}`,
    };
  };

  const makeP4Balance = (): GeneratedProblem => {
    const x = rng.int(3, 8);
    const fixed = rng.int(2, 6);
    const total = 2 * x + fixed;
    return {
      instanceId: `fb-bal2-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "fb-balance-eq",
      nerdcTag: "NERDC P4-6 Simple Linear Equations",
      topicLabel: { en: "Two-half drill balance", pcm: "Balance 2x + c" },
      prompt: {
        en: `Solve 2x + ${fixed} = ${total}. Balance the training scale for x.`,
        pcm: `Balance scale: 2x + ${fixed} = ${total}. Find x.`,
      },
      hint: {
        en: `Subtract ${fixed} from ${total}, then split the rest by 2.`,
        pcm: `Comot ${fixed} from ${total} first, then divide by 2.`,
      },
      workingSteps: {
        en: [
          `2x = ${total} − ${fixed} = ${2 * x}.`,
          `x = ${2 * x} / 2 = ${x}.`,
        ],
        pcm: [
          `2x = ${total} − ${fixed} = ${2 * x}.`,
          `x = ${2 * x} / 2 = ${x}.`,
        ],
      },
      rightReaction: {
        en: `Scale is dead level at x = ${x}. Good drill.`,
        pcm: `Scale balance straight! x = ${x} confirm.`,
      },
      wrongReaction: {
        en: `Use the tilt beam: heavy left means x is too big.`,
        pcm: `Look how beam tilt: reduce or increase x till e level.`,
      },
      interaction: {
        kind: "balance-scale",
        coeffLeft: 2,
        fixedLeft: fixed,
        variableLabel: "x",
        fixedRight: total,
        startGuess: x > 4 ? 2 : x + 3,
        minGuess: 0,
        maxGuess: 12,
        step: 1,
        answer: x,
      },
      displayAnswer: `x = ${x}`,
    };
  };

  const makeJssMedian = (): GeneratedProblem => {
    const mid = rng.int(3, 7);
    const raw = rng.shuffle([mid - 2, mid - 1, mid, mid + 2, mid + 4]);
    return {
      instanceId: `fb-med-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "fb-median-mode",
      nerdcTag: "NERDC JSS Statistics — Median",
      topicLabel: { en: "Match-day median", pcm: "Middle score (median)" },
      prompt: {
        en: `Five match points: ${raw.join(", ")}. Sort them and find the median.`,
        pcm: `Match point na ${raw.join(", ")}. Arrange am from small, find middle one.`,
      },
      hint: {
        en: `Sort smallest to largest first, then pick the 3rd value.`,
        pcm: `Arrange small-to-big first, pick number 3 inside middle.`,
      },
      workingSteps: {
        en: [
          `Sorted: ${[...raw].sort((a, b) => a - b).join(", ")}.`,
          `Middle (3rd of 5) = ${mid}.`,
        ],
        pcm: [
          `Arrange am: ${[...raw].sort((a, b) => a - b).join(", ")}.`,
          `Middle number = ${mid}.`,
        ],
      },
      rightReaction: {
        en: `Median = ${mid}. Sorting first keeps you out of trouble.`,
        pcm: `Median na ${mid}! Once you sort first, e clean.`,
      },
      wrongReaction: {
        en: `Never pick the middle without sorting small-to-big first.`,
        pcm: `Sort from small go big before you pick middle.`,
      },
      diagram: {
        kind: "sequence-tiles",
        terms: raw,
      },
      interaction: { kind: "keypad", answer: String(mid) },
      displayAnswer: `${mid}`,
    };
  };

  const makeJssLinear = (): GeneratedProblem => {
    const x = rng.int(2, 8);
    const c = rng.pick([3, 5, 7] as const);
    const coeff = 3;
    const total = coeff * x + c;
    return {
      instanceId: `fb-bal3-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "fb-linear-balance",
      nerdcTag: "NERDC JSS Linear Equations in One Variable",
      topicLabel: { en: "3-term equation scale", pcm: "Solve 3x + c" },
      prompt: {
        en: `Balance ${coeff}x + ${c} = ${total}. Find x.`,
        pcm: `Balance scale for x: ${coeff}x + ${c} = ${total}.`,
      },
      hint: {
        en: `Remove ${c} from both sides: ${coeff}x = ${coeff * x}.`,
        pcm: `Comot ${c} from both side: ${coeff}x = ${coeff * x}.`,
      },
      workingSteps: {
        en: [
          `Subtract ${c}: ${coeff}x = ${total} − ${c} = ${coeff * x}.`,
          `Divide by ${coeff}: x = ${x}.`,
        ],
        pcm: [
          `Comot ${c}: ${coeff}x = ${coeff * x}.`,
          `Divide by ${coeff}: x = ${x}.`,
        ],
      },
      rightReaction: {
        en: `Clean solution x = ${x}. BECE algebra ready.`,
        pcm: `x = ${x} sharp! BECE algebra confirm.`,
      },
      wrongReaction: {
        en: `Test x = ${Math.round((total - c) / coeff)}? Watch the beam tilt.`,
        pcm: `Check beam tilt, remove ${c} from ${total} then divide by ${coeff}.`,
      },
      interaction: {
        kind: "balance-scale",
        coeffLeft: coeff,
        fixedLeft: c,
        variableLabel: "x",
        fixedRight: total,
        startGuess: x > 5 ? 2 : x + 4,
        minGuess: 0,
        maxGuess: 12,
        step: 1,
        answer: x,
      },
      displayAnswer: `x = ${x}`,
    };
  };

  const makeSssQuadratic = (): GeneratedProblem => {
    const r1 = rng.int(1, 4);
    const r2 = r1 + rng.int(2, 4);
    const sum = r1 + r2;
    const prod = r1 * r2;
    const { options, correctId } = buildChoices(
      rng,
      { en: `x = ${r1} or x = ${r2}`, pcm: `x = ${r1} or x = ${r2}` },
      [
        { en: `x = -${r1} or x = -${r2}`, pcm: `x = -${r1} or x = -${r2}` },
        { en: `x = ${r1} or x = ${r2 + 2}`, pcm: `x = ${r1} or x = ${r2 + 2}` },
        { en: `x = ${sum} or x = ${prod}`, pcm: `x = ${sum} or x = ${prod}` },
      ],
    );
    return {
      instanceId: `fb-quad-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "fb-quad-root",
      nerdcTag: "NERDC SSS Quadratic Equations",
      topicLabel: { en: "Quadratic roots", pcm: "Quadratic roots" },
      prompt: {
        en: `Solve trajectory x² − ${sum}x + ${prod} = 0 by factorising.`,
        pcm: `Solve ball curve x² − ${sum}x + ${prod} = 0 by factorising.`,
      },
      hint: {
        en: `Find two numbers adding to -${sum} and multiplying to +${prod}.`,
        pcm: `Find two number wey add reach -${sum} and multiply give +${prod}.`,
      },
      workingSteps: {
        en: [
          `Factors of +${prod} adding to -${sum} are -${r1} and -${r2}.`,
          `(x − ${r1})(x − ${r2}) = 0 -> x = ${r1} or ${r2}.`,
        ],
        pcm: [
          `Two number na -${r1} and -${r2}.`,
          `(x − ${r1})(x − ${r2}) = 0 -> x = ${r1} or ${r2}.`,
        ],
      },
      rightReaction: {
        en: `Both roots x = ${r1} and x = ${r2}. Straight top-corner finish.`,
        pcm: `x = ${r1} and ${r2} goal! Top corner strike.`,
      },
      wrongReaction: {
        en: `Set (x − ${r1})(x − ${r2}) = 0; signs flip when solving x.`,
        pcm: `When (x − a) = 0, x na +a, sign dey flip.`,
      },
      interaction: { kind: "choice", options, correctId },
      displayAnswer: `${r1}, ${r2}`,
    };
  };

  const makeSssAp = (): GeneratedProblem => {
    const a = rng.int(4, 12);
    const d = rng.pick([3, 4, 5, 6] as const);
    const n = rng.pick([8, 10, 12] as const);
    const tn = a + (n - 1) * d;
    return {
      instanceId: `fb-ap-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "fb-ap-term",
      nerdcTag: "NERDC SSS Arithmetic Progression (A.P.)",
      topicLabel: { en: "A.P. nth term sprint", pcm: "A.P. nth term" },
      prompt: {
        en: `Sprint drill metres: ${a}, ${a + d}, ${a + 2 * d}, ... Find the ${n}th term.`,
        pcm: `Training sprint metres: ${a}, ${a + d}, ${a + 2 * d}, ... Find number ${n} term.`,
      },
      hint: {
        en: `Use Tₙ = a + (n − 1)d with a = ${a}, d = ${d}, n = ${n}.`,
        pcm: `Use Tₙ = a + (n − 1)d: a = ${a}, d = ${d}, n = ${n}.`,
      },
      workingSteps: {
        en: [
          `First term a = ${a}, common difference d = ${d}.`,
          `T_${n} = ${a} + (${n} − 1)×${d} = ${a} + ${(n - 1) * d} = ${tn}.`,
        ],
        pcm: [
          `a = ${a}, d = ${d}.`,
          `T_${n} = ${a} + ${n - 1}×${d} = ${tn}.`,
        ],
      },
      rightReaction: {
        en: `T_${n} = ${tn} metres clocked clean.`,
        pcm: `T_${n} = ${tn} metres confirm! WAEC A.P. sharp.`,
      },
      wrongReaction: {
        en: `Remember to use (n − 1) = ${n - 1}, not n, before multiplying d.`,
        pcm: `Use (n − 1) = ${n - 1} times ${d}, then add ${a}.`,
      },
      diagram: {
        kind: "sequence-tiles",
        terms: [a, a + d, a + 2 * d, "...", "?"],
      },
      interaction: { kind: "keypad", answer: String(tn) },
      displayAnswer: `${tn}`,
    };
  };

  const bank: Record<ClassBand, Record<string, () => GeneratedProblem>> = {
    p1_3: { "fb-tally-bar": makeP1Chart, "fb-team-balance": makeP1Balance },
    p4_6: { "fb-mean-goals": makeP4Mean, "fb-balance-eq": makeP4Balance },
    jss: { "fb-median-mode": makeJssMedian, "fb-linear-balance": makeJssLinear },
    sss: { "fb-quad-root": makeSssQuadratic, "fb-ap-term": makeSssAp },
  };

  const builders = bank[band];
  if (requestedTopicId && builders[requestedTopicId]) {
    return [builders[requestedTopicId]!()];
  }
  const fns = Object.values(builders);
  return Array.from({ length: 5 }, (_, idx) => fns[idx % fns.length]!());
}
