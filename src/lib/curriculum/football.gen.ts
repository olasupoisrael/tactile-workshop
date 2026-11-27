// src/lib/curriculum/football.gen.ts
// Coach Musa — Football Field: bar charts, balance equations, inequalities,
// simultaneous systems, quadratics, A.P./G.P., remainder theorem & calculus across P1-3 to SSS 1-3.

import type { ClassBand, SecondaryFocus } from "@/lib/progress-storage";
import { buildChoices, type GeneratedProblem, type MathTrack, type Rng } from "./types";

export function generateFootballProblems(
  band: ClassBand,
  rng: Rng,
  requestedTopicId?: string,
  options?: { count?: number; secondaryFocus?: SecondaryFocus },
): GeneratedProblem[] {
  const hostId = "coach-musa";
  const worldId = "football";
  let seq = 0;
  const nextId = (tag: string) => `${tag}-${rng.int(1000, 9999)}-${++seq}`;

  const makeP1Chart = (): GeneratedProblem => {
    const e = rng.int(2, 6);
    const l = e + rng.int(2, 4);
    const f = Math.max(1, e - rng.int(1, 2));
    const total = e + l + f;
    const event = rng.pick([
      {
        labelEn: "Sports score chart",
        promptEn: "Read the sports chart. How many points did all 3 houses score?",
        promptPcm: "Check sports chart. How many points all 3 house score?",
        unit: "points",
        bars: ["Blue", "Green", "Gold"] as const,
      },
      {
        labelEn: "Match goal chart",
        promptEn: "Read the chart. How many goals did all 3 teams score?",
        promptPcm: "Check bar chart. How many goals all 3 team score?",
        unit: "goals",
        bars: ["Eagles", "Lions", "Falcons"] as const,
      },
    ] as const);
    return {
      instanceId: nextId("fb-chart"),
      worldId,
      hostId,
      band,
      topicId: "fb-tally-bar",
      nerdcTag: "NERDC P1-3 Pictograms & Bar Addition",
      topicLabel: { en: event.labelEn, pcm: "Score tally chart" },
      prompt: {
        en: event.promptEn,
        pcm: event.promptPcm,
      },
      hint: {
        en: `Read each bar height on the chart, then add all 3.`,
        pcm: `Check height of each bar for chart, add all 3.`,
      },
      workingSteps: {
        en: [
          `${event.bars[0]} = ${e}, ${event.bars[1]} = ${l}, ${event.bars[2]} = ${f}.`,
          `Total = ${e} + ${l} + ${f} = ${total}.`,
        ],
        pcm: [
          `${event.bars[0]} = ${e}, ${event.bars[1]} = ${l}, ${event.bars[2]} = ${f}.`,
          `Total = ${e} + ${l} + ${f} = ${total}.`,
        ],
      },
      rightReaction: {
        en: `${total} ${event.unit} counted cleanly!`,
        pcm: `${total} ${event.unit} confirm! Eye sharp for chart.`,
      },
      wrongReaction: {
        en: `Read the height of every bar on the arena chart.`,
        pcm: `Count height of all 3 bar join together.`,
      },
      diagram: {
        kind: "bar-chart",
        bars: [
          { label: event.bars[0], value: e },
          { label: event.bars[1], value: l },
          { label: event.bars[2], value: f },
        ],
        unit: event.unit,
      },
      interaction: { kind: "keypad", answer: String(total), unit: event.unit },
      displayAnswer: `${total}`,
    };
  };

  const makeP1Balance = (): GeneratedProblem => {
    const onPitch = rng.int(4, 7);
    const needed = rng.int(3, 6);
    const fullSide = onPitch + needed;
    const startGuess = Math.max(1, needed - 2);
    return {
      instanceId: nextId("fb-bal1"),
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

  const makeP1MissingAddend = (): GeneratedProblem => {
    const onPitch = rng.int(4, 8);
    const needed = rng.int(3, 7);
    const total = onPitch + needed;
    return {
      instanceId: nextId("fb-madd"),
      worldId,
      hostId,
      band,
      topicId: "fb-missing-addend",
      nerdcTag: "NERDC P1-3 Missing Addends",
      topicLabel: { en: "Missing squad players", pcm: "Players wey remain" },
      prompt: {
        en: `Squad needs ${total} players. ${onPitch} on pitch now. How many more players are needed?`,
        pcm: `Team need ${total} players. ${onPitch} don ready on pitch. How many players remain?`,
      },
      hint: {
        en: `Count from ${onPitch} up to ${total}.`,
        pcm: `Comot ${onPitch} from ${total}.`,
      },
      workingSteps: {
        en: [
          `${onPitch} + ? = ${total}.`,
          `${total} − ${onPitch} = ${needed} more players.`,
        ],
        pcm: [
          `${onPitch} + ? = ${total}.`,
          `${total} − ${onPitch} = ${needed}.`,
        ],
      },
      rightReaction: {
        en: `${needed} players join! Full squad ready.`,
        pcm: `${needed} players enter! Squad complete.`,
      },
      wrongReaction: {
        en: `Subtract ${onPitch} from ${total} to find missing players.`,
        pcm: `Subtract ${onPitch} from ${total} get missing players.`,
      },
      interaction: { kind: "keypad", answer: String(needed), unit: "players" },
      displayAnswer: `${needed}`,
    };
  };

  const makeP1GoalDiff = (): GeneratedProblem => {
    const e = rng.int(2, 5);
    const diff = rng.int(2, 6);
    const l = e + diff;
    const f = rng.int(1, e);
    return {
      instanceId: nextId("fb-gdiff"),
      worldId,
      hostId,
      band,
      topicId: "fb-goal-diff",
      nerdcTag: "NERDC P1-3 Comparing Bar Data",
      topicLabel: { en: "Goal difference chart", pcm: "Compare team goals" },
      prompt: {
        en: `Read the chart. How many more goals did the Lions score than the Eagles?`,
        pcm: `Check the bar chart. How many goals Lions score pass Eagles?`,
      },
      hint: {
        en: `Subtract Eagles (${e}) from Lions (${l}).`,
        pcm: `Comot Eagles (${e}) from Lions (${l}).`,
      },
      workingSteps: {
        en: [
          `Lions = ${l}, Eagles = ${e}.`,
          `Difference = ${l} − ${e} = ${diff}.`,
        ],
        pcm: [
          `Lions = ${l}, Eagles = ${e}.`,
          `Gap = ${l} − ${e} = ${diff}.`,
        ],
      },
      rightReaction: {
        en: `${diff} more goals! Sharp pitch reading.`,
        pcm: `${diff} goals gap! You sabi chart.`,
      },
      wrongReaction: {
        en: `Compare Lions (${l}) and Eagles (${e}) bars.`,
        pcm: `Subtract Eagles (${e}) from Lions (${l}) bar.`,
      },
      diagram: {
        kind: "bar-chart",
        bars: [
          { label: "Lions", value: l },
          { label: "Eagles", value: e },
          { label: "Falcons", value: f },
        ],
        unit: "goals",
      },
      interaction: { kind: "keypad", answer: String(diff), unit: "goals" },
      displayAnswer: `${diff}`,
    };
  };

  const makeP4Mean = (): GeneratedProblem => {
    const targetMean = rng.int(5, 7);
    const skews = [
      [-2, -1, 3],
      [-3, 1, 2],
      [-4, 1, 3],
      [-2, -2, 4],
      [-3, 0, 3],
    ] as const;
    const [o1, o2, o3] = rng.pick(skews);
    const [s1, s2, s3] = rng.shuffle([targetMean + o1, targetMean + o2, targetMean + o3]);
    return {
      instanceId: nextId("fb-mean"),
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
      instanceId: nextId("fb-bal2"),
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
        en: `Scale is dead level at x = ${x}. Solid drill.`,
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

  const makeP4IneqPick = (): GeneratedProblem => {
    const c = rng.pick([1, 3, 5] as const);
    const x0 = rng.pick([4, 5, 6] as const);
    const threshold = 2 * x0 + c;
    const ans = x0 + 2;
    const { options: opts, correctId } = buildChoices(
      rng,
      { en: `x = ${ans}`, pcm: `x = ${ans}` },
      [
        { en: `x = ${x0}`, pcm: `x = ${x0}` },
        { en: `x = ${x0 - 1}`, pcm: `x = ${x0 - 1}` },
        { en: `x = ${x0 - 2}`, pcm: `x = ${x0 - 2}` },
        { en: `x = ${x0 - 3}`, pcm: `x = ${x0 - 3}` },
      ],
    );
    return {
      instanceId: nextId("fb-ineq"),
      worldId,
      hostId,
      band,
      topicId: "fb-ineq-pick",
      nerdcTag: "NERDC P4-6 Inequalities Check",
      topicLabel: { en: "Pick valid inequality score", pcm: "Pick number wey pass" },
      prompt: {
        en: `Which value of x makes 2x + ${c} > ${threshold} true?`,
        pcm: `Which x make 2x + ${c} > ${threshold} true?`,
      },
      hint: {
        en: `Test x: 2x + ${c} must be strictly larger than ${threshold}.`,
        pcm: `Put x inside: 2x + ${c} must big pass ${threshold}.`,
      },
      workingSteps: {
        en: [
          `If x = ${x0}: 2(${x0}) + ${c} = ${threshold} (equal, not greater).`,
          `If x = ${ans}: 2(${ans}) + ${c} = ${2 * ans + c} > ${threshold}.`,
        ],
        pcm: [
          `If x = ${x0}: 2(${x0}) + ${c} = ${threshold} (no big pass).`,
          `If x = ${ans}: 2(${ans}) + ${c} = ${2 * ans + c} > ${threshold}.`,
        ],
      },
      rightReaction: {
        en: `x = ${ans} clears ${threshold} cleanly!`,
        pcm: `x = ${ans} pass bar! Sharp check.`,
      },
      wrongReaction: {
        en: `Remember ">" means strictly greater, not equal to ${threshold}.`,
        pcm: `">" mean strictly big pass ${threshold}, no equal.`,
      },
      interaction: { kind: "choice", options: opts, correctId },
      displayAnswer: `x = ${ans}`,
    };
  };

  const makeP4RatioShots = (): GeneratedProblem => {
    const g = rng.pick([2, 3] as const);
    const m = rng.pick([4, 5, 7] as const);
    const mult = rng.pick([2, 3, 4] as const);
    const totalG = g * mult;
    const totalM = m * mult;
    return {
      instanceId: nextId("fb-rshot"),
      worldId,
      hostId,
      band,
      topicId: "fb-ratio-shots",
      nerdcTag: "NERDC P4-6 Equivalent Ratios",
      topicLabel: { en: "Shots-to-goals ratio", pcm: "Goals & misses ratio" },
      prompt: {
        en: `Ratio of goals to misses is ${g}:${m}. With ${totalG} goals, how many misses?`,
        pcm: `Goals to misses ratio na ${g}:${m}. If team score ${totalG} goals, how many misses?`,
      },
      hint: {
        en: `Multiply both ratio parts by ${mult} since ${g} × ${mult} = ${totalG}.`,
        pcm: `Multiply both side by ${mult} because ${g} × ${mult} = ${totalG}.`,
      },
      workingSteps: {
        en: [
          `Scale factor = ${totalG} ÷ ${g} = ${mult}.`,
          `Misses = ${m} × ${mult} = ${totalM}.`,
        ],
        pcm: [
          `Multiplier = ${totalG} ÷ ${g} = ${mult}.`,
          `Misses = ${m} × ${mult} = ${totalM}.`,
        ],
      },
      rightReaction: {
        en: `${totalM} misses matched to ${totalG} goals (${g}:${m}).`,
        pcm: `${totalM} misses confirm! Ratio ${g}:${m} balance.`,
      },
      wrongReaction: {
        en: `Find how many times ${g} fits in ${totalG}, then multiply ${m} by that.`,
        pcm: `Divide ${totalG} by ${g} first, multiply ${m} by answer.`,
      },
      interaction: { kind: "keypad", answer: String(totalM) },
      displayAnswer: String(totalM),
    };
  };

  const makeJssMedian = (): GeneratedProblem => {
    if (rng.int(0, 1) === 0) {
      const mid = rng.int(3, 7);
      const raw = rng.shuffle([mid - 2, mid - 1, mid, mid + 2, mid + 4]);
      return {
        instanceId: nextId("fb-med"),
        worldId,
        hostId,
        band,
        topicId: "fb-median-mode",
        nerdcTag: "NERDC JSS Statistics — Median from Chart",
        topicLabel: { en: "Match-day median & mode", pcm: "Median & mode score" },
        prompt: {
          en: `Five match points are shown on the chart. Sort them and find the median.`,
          pcm: `Check 5 match points for bar chart. Arrange small-to-big, find middle one.`,
        },
        hint: {
          en: `Sort all 5 bar heights smallest to largest, then pick the 3rd value.`,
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
          pcm: `Median na ${mid}! Once you sort first, it is clean.`,
        },
        wrongReaction: {
          en: `Never pick the middle bar without sorting values small-to-big first.`,
          pcm: `Sort from small go big before you pick middle.`,
        },
        diagram: {
          kind: "bar-chart",
          bars: raw.map((v, i) => ({ label: `M${i + 1}`, value: v })),
          unit: "pts",
        },
        interaction: { kind: "keypad", answer: String(mid) },
        displayAnswer: `${mid}`,
      };
    }

    const modeVal = rng.int(2, 7);
    const others = [1, 2, 3, 4, 5, 6, 7, 8].filter((v) => v !== modeVal);
    const o1 = rng.pick(others);
    const o2 = rng.pick(others.filter((v) => v !== o1));
    const o3 = rng.pick(others.filter((v) => v !== o1 && v !== o2));
    const raw = rng.shuffle([modeVal, modeVal, o1, o2, o3]);
    return {
      instanceId: nextId("fb-mode"),
      worldId,
      hostId,
      band,
      topicId: "fb-median-mode",
      nerdcTag: "NERDC JSS Statistics — Mode from Chart",
      topicLabel: { en: "Match-day median & mode", pcm: "Median & mode score" },
      prompt: {
        en: `Five match scores appear on the chart. Find the mode (most frequent score).`,
        pcm: `Five match score dey chart. Find mode (score wey show pass).`,
      },
      hint: {
        en: `Look for the score height that repeats more often than any other.`,
        pcm: `Find score wey show two times pass other ones.`,
      },
      workingSteps: {
        en: [
          `Scores: ${raw.join(", ")}.`,
          `${modeVal} appears twice while others appear once -> Mode = ${modeVal}.`,
        ],
        pcm: [
          `Scores: ${raw.join(", ")}.`,
          `${modeVal} show twice -> Mode = ${modeVal}.`,
        ],
      },
      rightReaction: {
        en: `Mode = ${modeVal}! Most common match score nailed.`,
        pcm: `Mode na ${modeVal} sharp! Most common score confirm.`,
      },
      wrongReaction: {
        en: `Mode is the value appearing most often, not the largest bar.`,
        pcm: `Mode na score wey repeat pass, no be tallest bar.`,
      },
      diagram: {
        kind: "bar-chart",
        bars: raw.map((v, i) => ({ label: `M${i + 1}`, value: v })),
        unit: "pts",
      },
      interaction: { kind: "keypad", answer: String(modeVal) },
      displayAnswer: `${modeVal}`,
    };
  };

  const makeJssLinear = (): GeneratedProblem => {
    const x = rng.int(2, 8);
    const c = rng.pick([3, 5, 7] as const);
    const coeff = 3;
    const total = coeff * x + c;
    return {
      instanceId: nextId("fb-bal3"),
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
        en: `Subtract ${c} from both sides first, then divide by ${coeff}.`,
        pcm: `Remove ${c} from both side first, then divide by ${coeff}.`,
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
        en: `Watch the beam tilt; remove ${c} from ${total} then divide by ${coeff}.`,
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

  const makeJssSimultaneous = (): GeneratedProblem => {
    const useCoeff = rng.int(0, 1) === 1;
    if (useCoeff) {
      const x = rng.int(4, 10);
      const y = rng.int(2, x - 1);
      const eq1 = 2 * x + y;
      const eq2 = x - y;
      const askX = rng.int(0, 1) === 0;
      const ans = askX ? x : y;
      const targetVar = askX ? "x" : "y";
      return {
        instanceId: nextId("fb-sim"),
        worldId,
        hostId,
        band,
        topicId: "fb-simultaneous",
        nerdcTag: "NERDC JSS Simultaneous Linear Equations",
        topicLabel: { en: "Simultaneous equations", pcm: "Solve simultaneous x & y" },
        prompt: {
          en: `Solve simultaneously: 2x + y = ${eq1} and x − y = ${eq2}. Find ${targetVar}.`,
          pcm: `Solve two equations: 2x + y = ${eq1} and x − y = ${eq2}. Find ${targetVar}.`,
        },
        hint: {
          en: `Add both equations so +y and −y cancel out, then find x first.`,
          pcm: `Add two equation make +y and −y cancel, find x first.`,
        },
        workingSteps: {
          en: [
            `Add equations: 3x = ${eq1} + ${eq2} = ${3 * x} -> x = ${x}.`,
            askX ? `Answer: x = ${x}.` : `Substitute into x − y = ${eq2}: y = ${x} − ${eq2} = ${y}.`,
          ],
          pcm: [
            `Add both: 3x = ${3 * x} -> x = ${x}.`,
            askX ? `So x = ${x}.` : `Put x = ${x}: y = ${x} − ${eq2} = ${y}.`,
          ],
        },
        rightReaction: {
          en: `${targetVar} = ${ans} locked in! Clean elimination.`,
          pcm: `${targetVar} = ${ans} confirm! Simultaneous clean.`,
        },
        wrongReaction: {
          en: `Notice +y and −y cancel on addition, giving 3x = ${3 * x}.`,
          pcm: `When you add +y and −y cancel, remain 3x.`,
        },
        interaction: { kind: "keypad", answer: String(ans) },
        displayAnswer: `${targetVar} = ${ans}`,
      };
    }

    const x = rng.int(6, 12);
    const y = rng.int(2, x - 2);
    const s = x + y;
    const d = x - y;
    const askX = rng.int(0, 1) === 0;
    const ans = askX ? x : y;
    const targetVar = askX ? "x" : "y";
    return {
      instanceId: nextId("fb-sim"),
      worldId,
      hostId,
      band,
      topicId: "fb-simultaneous",
      nerdcTag: "NERDC JSS Simultaneous Linear Equations",
      topicLabel: { en: "Simultaneous equations", pcm: "Solve x + y & x − y" },
      prompt: {
        en: `Team totals: x + y = ${s} and x − y = ${d}. Solve for ${targetVar}.`,
        pcm: `Match score: x + y = ${s} and x − y = ${d}. Find ${targetVar}.`,
      },
      hint: askX
        ? {
          en: `Add both equations so +y and −y cancel out.`,
          pcm: `Add two equation make +y and −y cancel.`,
        }
        : {
          en: `Subtract second equation from first so x cancels.`,
          pcm: `Subtract bottom equation from top make x cancel.`,
        },
      workingSteps: askX
        ? {
          en: [
            `Add equations: (x + y) + (x − y) = ${s} + ${d} -> 2x = ${2 * x}.`,
            `x = ${2 * x} / 2 = ${x}.`,
          ],
          pcm: [
            `Add both: 2x = ${s + d}.`,
            `x = ${2 * x} / 2 = ${x}.`,
          ],
        }
        : {
          en: [
            `Subtract equations: (x + y) − (x − y) = ${s} − ${d} -> 2y = ${2 * y}.`,
            `y = ${2 * y} / 2 = ${y}.`,
          ],
          pcm: [
            `Subtract: 2y = ${s - d}.`,
            `y = ${2 * y} / 2 = ${y}.`,
          ],
        },
      rightReaction: {
        en: `${targetVar} = ${ans} locked in! Elimination nailed.`,
        pcm: `${targetVar} = ${ans} confirm! Simultaneous clean.`,
      },
      wrongReaction: {
        en: `Eliminate one letter by adding or subtracting both equations.`,
        pcm: `Add or subtract the two equations make one letter cancel.`,
      },
      interaction: { kind: "keypad", answer: String(ans) },
      displayAnswer: `${targetVar} = ${ans}`,
    };
  };

  const makeJssExpandFactor = (): GeneratedProblem => {
    const mode = rng.int(0, 2);
    if (mode === 0) {
      const a = rng.pick([2, 3, 4, 5] as const);
      const bChoices = [1, 2, 3, 4].filter((v) => v !== a);
      const b = rng.pick(bChoices);
      const s = a + b;
      const p = a * b;
      const ans = `x² + ${s}x + ${p}`;
      const { options: opts, correctId } = buildChoices(
        rng,
        { en: ans, pcm: ans },
        [
          { en: `x² + ${p}x + ${s}`, pcm: `x² + ${p}x + ${s}` },
          { en: `x² + ${s + 2}x + ${p}`, pcm: `x² + ${s + 2}x + ${p}` },
          { en: `x² + ${s}x + ${p + 2}`, pcm: `x² + ${s}x + ${p + 2}` },
          { en: `x² + ${s - 1}x + ${p}`, pcm: `x² + ${s - 1}x + ${p}` },
        ],
      );
      return {
        instanceId: nextId("fb-exp"),
        worldId,
        hostId,
        band,
        topicId: "fb-expand-factor",
        nerdcTag: "NERDC JSS Expansion & Factorisation",
        topicLabel: { en: "Expand & factorise brackets", pcm: "Expand & factorise" },
        prompt: {
          en: `Expand and simplify (x + ${a})(x + ${b}).`,
          pcm: `Open bracket and simplify (x + ${a})(x + ${b}).`,
        },
        hint: {
          en: `Middle coefficient is sum (${a} + ${b}); constant term is product (${a} × ${b}).`,
          pcm: `Middle number na sum (${a} + ${b}); last number na (${a} × ${b}).`,
        },
        workingSteps: {
          en: [
            `(x + ${a})(x + ${b}) = x² + ${b}x + ${a}x + ${p}.`,
            `Combine like terms: x² + ${s}x + ${p}.`,
          ],
          pcm: [
            `Open bracket: x² + ${b}x + ${a}x + ${p}.`,
            `Join middle terms: x² + ${s}x + ${p}.`,
          ],
        },
        rightReaction: {
          en: `${ans} exact! Binomial expansion clean.`,
          pcm: `${ans} sharp! Bracket open well.`,
        },
        wrongReaction: {
          en: `Add ${a} and ${b} for the x term, multiply ${a} × ${b} for the end.`,
          pcm: `Add ${a} + ${b} for middle, multiply ${a} × ${b} for end.`,
        },
        interaction: { kind: "choice", options: opts, correctId },
        displayAnswer: ans,
      };
    }

    if (mode === 1) {
      const pairs = [
        [5, 2],
        [6, 3],
        [2, 5],
        [3, 7],
        [4, 2],
      ] as const;
      const [a, b] = rng.pick(pairs);
      const mid = a - b;
      const prod = a * b;
      const fmtMid = (m: number) =>
        m === 0 ? "" : m > 0 ? `+ ${m === 1 ? "" : m}x ` : `− ${Math.abs(m) === 1 ? "" : Math.abs(m)}x `;
      const ans = `x² ${fmtMid(mid)}− ${prod}`;
      const wrongFlipSign = `x² ${fmtMid(-mid)}− ${prod}`;
      const wrongPlusEnd = `x² ${fmtMid(mid)}+ ${prod}`;
      const wrongSumEnd = `x² ${fmtMid(a + b)}− ${prod}`;
      const { options: opts, correctId } = buildChoices(
        rng,
        { en: ans, pcm: ans },
        [
          { en: wrongFlipSign, pcm: wrongFlipSign },
          { en: wrongPlusEnd, pcm: wrongPlusEnd },
          { en: wrongSumEnd, pcm: wrongSumEnd },
          { en: `x² ${fmtMid(mid)}− ${prod + 2}`, pcm: `x² ${fmtMid(mid)}− ${prod + 2}` },
        ],
      );
      return {
        instanceId: nextId("fb-expm"),
        worldId,
        hostId,
        band,
        topicId: "fb-expand-factor",
        nerdcTag: "NERDC JSS Expansion — Signed Binomials",
        topicLabel: { en: "Expand & factorise brackets", pcm: "Expand & factorise" },
        prompt: {
          en: `Expand and simplify (x + ${a})(x − ${b}).`,
          pcm: `Open bracket and simplify (x + ${a})(x − ${b}).`,
        },
        hint: {
          en: `Watch signs: middle x-coefficient is (+${a}) + (−${b}); constant is (+${a})(−${b}).`,
          pcm: `Watch sign: middle na (+${a}) − ${b}; end na −(${a} × ${b}).`,
        },
        workingSteps: {
          en: [
            `(x + ${a})(x − ${b}) = x² − ${b}x + ${a}x − ${prod}.`,
            `Combine middle terms: ${ans}.`,
          ],
          pcm: [
            `Open bracket: x² − ${b}x + ${a}x − ${prod}.`,
            `Join middle terms: ${ans}.`,
          ],
        },
        rightReaction: {
          en: `${ans} exact! Signed bracket expansion mastered.`,
          pcm: `${ans} sharp! Plus and minus sign correct.`,
        },
        wrongReaction: {
          en: `Multiply (+${a})(−${b}) = −${prod} and combine +${a}x − ${b}x carefully.`,
          pcm: `(+${a}) × (−${b}) na −${prod}; combine +${a}x − ${b}x well.`,
        },
        interaction: { kind: "choice", options: opts, correctId },
        displayAnswer: ans,
      };
    }

    const k = rng.pick([3, 4, 5, 6, 7] as const);
    const ans = `(x − ${k})(x + ${k})`;
    const { options: opts, correctId } = buildChoices(
      rng,
      { en: ans, pcm: ans },
      [
        { en: `(x − ${k})²`, pcm: `(x − ${k})²` },
        { en: `(x + ${k})²`, pcm: `(x + ${k})²` },
        { en: `(x − ${k * k})(x + 1)`, pcm: `(x − ${k * k})(x + 1)` },
        { en: `(x − ${k - 1})(x + ${k + 1})`, pcm: `(x − ${k - 1})(x + ${k + 1})` },
      ],
    );
    return {
      instanceId: nextId("fb-fact"),
      worldId,
      hostId,
      band,
      topicId: "fb-expand-factor",
      nerdcTag: "NERDC JSS Difference of Two Squares",
      topicLabel: { en: "Expand & factorise brackets", pcm: "Expand & factorise" },
      prompt: {
        en: `Factorise completely: x² − ${k * k}.`,
        pcm: `Factorise dis expression: x² − ${k * k}.`,
      },
      hint: {
        en: `Use difference of two squares: a² − b² = (a − b)(a + b).`,
        pcm: `Difference of two squares: a² − b² = (a − b)(a + b).`,
      },
      workingSteps: {
        en: [
          `Write ${k * k} as ${k}² -> x² − ${k}².`,
          `Factorise: (x − ${k})(x + ${k}).`,
        ],
        pcm: [
          `${k * k} na ${k}² -> x² − ${k}².`,
          `Answer: (x − ${k})(x + ${k}).`,
        ],
      },
      rightReaction: {
        en: `${ans} spotted at a glance!`,
        pcm: `${ans} confirm! Sharp factorisation.`,
      },
      wrongReaction: {
        en: `Notice x² − ${k * k} has no middle x term, so signs must be − and +.`,
        pcm: `No middle x term dey inside, so one bracket minus, one plus.`,
      },
      interaction: { kind: "choice", options: opts, correctId },
      displayAnswer: ans,
    };
  };

  const makeSssQuadratic = (): GeneratedProblem => {
    const rootPairs = [
      [1, 3],
      [2, 5],
      [2, 6],
      [-2, 5],
      [-3, 5],
      [-1, 4],
      [-4, 2],
      [-5, 2],
      [-3, -1],
      [-4, -2],
    ] as const;
    const [r1, r2] = rng.pick(rootPairs);
    const b = -(r1 + r2);
    const c = r1 * r2;
    const bStr = b > 0 ? `+ ${b}x` : `− ${Math.abs(b)}x`;
    const cStr = c > 0 ? `+ ${c}` : `− ${Math.abs(c)}`;
    const fmtRootPair = (a: number, d: number) => `x = ${a} or x = ${d}`;
    const { options: opts, correctId } = buildChoices(
      rng,
      { en: fmtRootPair(r1, r2), pcm: fmtRootPair(r1, r2) },
      [
        { en: fmtRootPair(-r1, -r2), pcm: fmtRootPair(-r1, -r2) },
        { en: fmtRootPair(-r1, r2), pcm: fmtRootPair(-r1, r2) },
        { en: fmtRootPair(r1, -r2), pcm: fmtRootPair(r1, -r2) },
        { en: fmtRootPair(r1 + 1, r2 + 1), pcm: fmtRootPair(r1 + 1, r2 + 1) },
        { en: fmtRootPair(b, c), pcm: fmtRootPair(b, c) },
      ],
    );
    const f1 = r1 < 0 ? `(x + ${Math.abs(r1)})` : `(x − ${r1})`;
    const f2 = r2 < 0 ? `(x + ${Math.abs(r2)})` : `(x − ${r2})`;
    return {
      instanceId: nextId("fb-quad"),
      worldId,
      hostId,
      band,
      track: "core",
      topicId: "fb-quad-root",
      nerdcTag: "NERDC SSS Quadratic Equations",
      topicLabel: { en: "Quadratic roots", pcm: "Quadratic roots" },
      prompt: {
        en: `Solve trajectory x² ${bStr} ${cStr} = 0 by factorising.`,
        pcm: `Solve ball curve x² ${bStr} ${cStr} = 0 by factorising.`,
      },
      hint: {
        en: `Find two numbers summing to ${b} and multiplying to ${c}, then flip signs.`,
        pcm: `Find two number wey add reach ${b} and times give ${c}, then flip signs.`,
      },
      workingSteps: {
        en: [
          `Factors of ${c} summing to ${b} are ${-r1} and ${-r2}.`,
          `${f1}${f2} = 0 -> ${fmtRootPair(r1, r2)}.`,
        ],
        pcm: [
          `Factor brackets: ${f1}${f2} = 0.`,
          `Flip signs: ${fmtRootPair(r1, r2)}.`,
        ],
      },
      rightReaction: {
        en: `Both roots ${r1} and ${r2} exact! Top-corner finish.`,
        pcm: `x = ${r1} and ${r2} goal! Top corner strike.`,
      },
      wrongReaction: {
        en: `When (x − k) = 0, x = +k; when (x + k) = 0, x = −k.`,
        pcm: `When (x − k) = 0, x na +k; when (x + k) = 0, x na −k.`,
      },
      interaction: { kind: "choice", options: opts, correctId },
      displayAnswer: `${r1}, ${r2}`,
    };
  };

  const makeSssAp = (): GeneratedProblem => {
    const a = rng.int(4, 12);
    const d = rng.pick([3, 4, 5, 6] as const);
    if (rng.int(0, 1) === 0) {
      const n = rng.pick([8, 10, 12] as const);
      const tn = a + (n - 1) * d;
      return {
        instanceId: nextId("fb-ap"),
        worldId,
        hostId,
        band,
        track: "core",
        topicId: "fb-ap-term",
        nerdcTag: "NERDC SSS Arithmetic Progression (A.P.)",
        topicLabel: { en: "A.P. terms & sums", pcm: "A.P. nth term & sum" },
        prompt: {
          en: `Sprint drill metres: ${a}, ${a + d}, ${a + 2 * d}, ... Find the ${n}th term.`,
          pcm: `Training sprint metres: ${a}, ${a + d}, ${a + 2 * d}, ... Find number ${n} term.`,
        },
        hint: {
          en: `Find common difference d between adjacent terms, then apply Tₙ = a + (n − 1)d.`,
          pcm: `Find step d between terms first, then use Tₙ = a + (n − 1)d.`,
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
    }

    const n = rng.pick([6, 8, 10] as const);
    const sn = (n / 2) * (2 * a + (n - 1) * d);
    return {
      instanceId: nextId("fb-aps"),
      worldId,
      hostId,
      band,
      track: "core",
      topicId: "fb-ap-term",
      nerdcTag: "NERDC SSS A.P. Sum of First n Terms",
      topicLabel: { en: "A.P. terms & sums", pcm: "A.P. nth term & sum" },
      prompt: {
        en: `Arithmetic progression: ${a}, ${a + d}, ${a + 2 * d}, ... Find sum of first ${n} terms S_${n}.`,
        pcm: `A.P. metres: ${a}, ${a + d}, ${a + 2 * d}, ... Find total sum S_${n} of first ${n} terms.`,
      },
      hint: {
        en: `Find common difference d, then compute Sₙ = (n/2)[2a + (n − 1)d].`,
        pcm: `Find step d first, then use Sₙ = (n/2)[2a + (n − 1)d].`,
      },
      workingSteps: {
        en: [
          `a = ${a}, d = ${d}, n = ${n}.`,
          `S_${n} = (${n}/2)[2(${a}) + (${n} − 1)(${d})] = ${n / 2} × ${2 * a + (n - 1) * d} = ${sn}.`,
        ],
        pcm: [
          `a = ${a}, d = ${d}, n = ${n}.`,
          `S_${n} = ${n / 2} × ${2 * a + (n - 1) * d} = ${sn}.`,
        ],
      },
      rightReaction: {
        en: `Sum S_${n} = ${sn}! Clean A.P. series calculation.`,
        pcm: `S_${n} = ${sn} confirm! A.P. total sharp.`,
      },
      wrongReaction: {
        en: `Use 2a inside Sₙ = (n/2)[2a + (n − 1)d], not just a.`,
        pcm: `Inside formula put 2a, no forget the 2 before a.`,
      },
      diagram: {
        kind: "sequence-tiles",
        terms: [a, a + d, a + 2 * d, "...", `S_${n} = ?`],
      },
      interaction: { kind: "keypad", answer: String(sn) },
      displayAnswer: `${sn}`,
    };
  };

  const makeSssRangeVar = (): GeneratedProblem => {
    const mean = rng.int(5, 8);
    const patterns = [
      { offsets: [-3, -1, 1, 3], variance: 5, range: 6 },
      { offsets: [-4, -2, 2, 4], variance: 10, range: 8 },
      { offsets: [-2, -2, 2, 2], variance: 4, range: 4 },
    ] as const;
    const pat = rng.pick(patterns);
    const vals = rng.shuffle(pat.offsets.map((o) => mean + o));
    const askVar = rng.int(0, 1) === 1;
    const ans = askVar ? pat.variance : pat.range;
    return {
      instanceId: nextId("fb-rvar"),
      worldId,
      hostId,
      band,
      track: "core",
      topicId: "fb-range-var",
      nerdcTag: "NERDC SSS Dispersion — Range & Variance",
      topicLabel: { en: "Range & variance σ²", pcm: "Range & variance stats" },
      prompt: askVar
        ? {
          en: `Match stats shown have mean ${mean}. Compute the population variance σ².`,
          pcm: `4 match score for chart get mean ${mean}. Find variance σ².`,
        }
        : {
          en: `Read the 4 match scores on the chart. Find the range.`,
          pcm: `Check 4 match score for bar chart. Find range (big minus small).`,
        },
      hint: askVar
        ? {
          en: `Square each (x − ${mean})², sum all 4, then divide by 4.`,
          pcm: `Square each (x − ${mean})², add all 4, divide by 4.`,
        }
        : {
          en: `Range = highest bar minus lowest bar.`,
          pcm: `Range = biggest bar minus smallest bar.`,
        },
      workingSteps: askVar
        ? {
          en: [
            `Deviations from ${mean}: ${pat.offsets.join(", ")}.`,
            `Squares sum = ${pat.variance * 4}. Variance σ² = ${pat.variance * 4} / 4 = ${pat.variance}.`,
          ],
          pcm: [
            `Gaps from ${mean}: ${pat.offsets.join(", ")}.`,
            `Sum of squares = ${pat.variance * 4}. σ² = ${pat.variance * 4} / 4 = ${pat.variance}.`,
          ],
        }
        : {
          en: [
            `Max = ${Math.max(...vals)}, Min = ${Math.min(...vals)}.`,
            `Range = ${Math.max(...vals)} − ${Math.min(...vals)} = ${pat.range}.`,
          ],
          pcm: [
            `Biggest = ${Math.max(...vals)}, Smallest = ${Math.min(...vals)}.`,
            `Range = ${pat.range}.`,
          ],
        },
      rightReaction: {
        en: `${askVar ? "Variance σ²" : "Range"} = ${ans} exact! Dispersion mastered.`,
        pcm: `${askVar ? "Variance" : "Range"} = ${ans} confirm! Stats sharp.`,
      },
      wrongReaction: askVar
        ? {
          en: `Square every deviation from mean ${mean} before averaging over 4.`,
          pcm: `Square every (x − ${mean}) first, add all 4, divide by 4.`,
        }
        : {
          en: `Subtract the smallest score from the largest score.`,
          pcm: `Comot smallest bar from biggest bar.`,
        },
      diagram: {
        kind: "bar-chart",
        bars: vals.map((v, i) => ({ label: `G${i + 1}`, value: v })),
        unit: "pts",
      },
      interaction: { kind: "keypad", answer: String(ans) },
      displayAnswer: String(ans),
    };
  };

  const makeSssGpSeries = (): GeneratedProblem => {
    const mode = rng.int(0, 2);
    if (mode === 0) {
      const a = rng.pick([2, 3, 5] as const);
      const r = rng.pick([-2, 2, 3] as const);
      const n = rng.pick([4, 5] as const);
      const ans = a * r ** (n - 1);
      return {
        instanceId: nextId("fb-gp"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "fb-gp-series",
        nerdcTag: "NERDC Further Maths — Geometric Progression (G.P.)",
        topicLabel: { en: "G.P. terms & sum to infinity", pcm: "Further: G.P. & S_∞" },
        prompt: {
          en: `Geometric progression: ${a}, ${a * r}, ${a * r * r}, ... Find the ${n}th term.`,
          pcm: `G.P. sequence: ${a}, ${a * r}, ${a * r * r}, ... Find number ${n} term.`,
        },
        hint: {
          en: `Find common ratio r = T₂ / T₁, then compute Tₙ = ar^(n−1).`,
          pcm: `Divide second term by first term find r, then use Tₙ = ar^(n−1).`,
        },
        workingSteps: {
          en: [
            `Common ratio r = (${a * r}) / ${a} = ${r}.`,
            `T_${n} = ${a} × (${r})^(${n}−1) = ${a} × (${r ** (n - 1)}) = ${ans}.`,
          ],
          pcm: [
            `Ratio r = ${r}.`,
            `T_${n} = ${a} × (${r})^${n - 1} = ${ans}.`,
          ],
        },
        rightReaction: {
          en: `T_${n} = ${ans} exact! Exponential growth nailed.`,
          pcm: `T_${n} = ${ans} confirm! G.P. work neat.`,
        },
        wrongReaction: {
          en: `Multiply ${a} by (${r}) raised to power ${n - 1}, watching the sign.`,
          pcm: `Use power ${n - 1} for (${r}), then multiply by ${a}.`,
        },
        diagram: {
          kind: "sequence-tiles",
          terms: [a, a * r, a * r * r, "...", "?"],
        },
        interaction:
          ans < 0
            ? { kind: "keypad", answer: String(ans), allowNegative: true }
            : { kind: "keypad", answer: String(ans) },
        displayAnswer: String(ans),
      };
    }

    if (mode === 1) {
      const cases = [
        { terms: [16, 8, 4], rStr: "1/2", oneMinusR: "1/2", a: 16, ans: 32 },
        { terms: [18, 6, 2], rStr: "1/3", oneMinusR: "2/3", a: 18, ans: 27 },
        { terms: [27, 18, 12], rStr: "2/3", oneMinusR: "1/3", a: 27, ans: 81 },
        { terms: [24, -12, 6], rStr: "−1/2", oneMinusR: "3/2", a: 24, ans: 16 },
        { terms: [36, -12, 4], rStr: "−1/3", oneMinusR: "4/3", a: 36, ans: 27 },
        { terms: [45, -30, 20], rStr: "−2/3", oneMinusR: "5/3", a: 45, ans: 27 },
      ] as const;
      const c = rng.pick(cases);
      return {
        instanceId: nextId("fb-gpinf"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "fb-gp-series",
        nerdcTag: "NERDC Further Maths — Sum to Infinity (G.P.)",
        topicLabel: { en: "G.P. terms & sum to infinity", pcm: "Further: G.P. & S_∞" },
        prompt: {
          en: `Find sum to infinity S_∞ of the G.P. ${c.terms.join(", ")}, ...`,
          pcm: `Find sum to infinity S_∞ of G.P. ${c.terms.join(", ")}, ...`,
        },
        hint: {
          en: `Find common ratio r = T₂ / T₁ (|r| < 1), then compute S_∞ = a / (1 − r).`,
          pcm: `Find ratio r = T₂ / T₁ first, then use S_∞ = a / (1 − r).`,
        },
        workingSteps: {
          en: [
            `a = ${c.a}, r = ${c.terms[1]} / ${c.a} = ${c.rStr}, so 1 − r = ${c.oneMinusR}.`,
            `S_∞ = ${c.a} / (${c.oneMinusR}) = ${c.ans}.`,
          ],
          pcm: [
            `a = ${c.a}, r = ${c.rStr}, 1 − r = ${c.oneMinusR}.`,
            `S_∞ = ${c.a} / (${c.oneMinusR}) = ${c.ans}.`,
          ],
        },
        rightReaction: {
          en: `Convergent limit S_∞ = ${c.ans}! Sharp Further Maths.`,
          pcm: `S_∞ = ${c.ans} sharp! Infinite G.P. confirm.`,
        },
        wrongReaction: {
          en: `Watch the sign of r in 1 − r: dividing ${c.a} by ${c.oneMinusR} gives ${c.ans}.`,
          pcm: `Check sign inside 1 − r (${c.oneMinusR}), then divide ${c.a} by am.`,
        },
        diagram: {
          kind: "sequence-tiles",
          terms: [...c.terms, "...", "S_∞ = ?"],
        },
        interaction: { kind: "keypad", answer: String(c.ans) },
        displayAnswer: String(c.ans),
      };
    }

    // Consecutive terms of a G.P. -> find unknown x
    const gpXCases = [
      {
        t1: "x − 1",
        t2: "x + 1",
        t3: "x + 5",
        ans: 3,
        s1: "Set (x + 1)² = (x − 1)(x + 5) => x² + 2x + 1 = x² + 4x − 5.",
        s2: "Rearrange: 2x = 6 => x = 3 (terms: 2, 4, 8).",
        s1Pcm: "Set (x + 1)² = (x − 1)(x + 5) => x² + 2x + 1 = x² + 4x − 5.",
        s2Pcm: "Solve: 2x = 6 => x = 3.",
      },
      {
        t1: "x − 2",
        t2: "x + 1",
        t3: "x + 7",
        ans: 5,
        s1: "Set (x + 1)² = (x − 2)(x + 7) => x² + 2x + 1 = x² + 5x − 14.",
        s2: "Rearrange: 3x = 15 => x = 5 (terms: 3, 6, 12).",
        s1Pcm: "Set (x + 1)² = (x − 2)(x + 7) => x² + 2x + 1 = x² + 5x − 14.",
        s2Pcm: "Solve: 3x = 15 => x = 5.",
      },
      {
        t1: "x",
        t2: "x + 4",
        t3: "x + 12",
        ans: 4,
        s1: "Set (x + 4)² = x(x + 12) => x² + 8x + 16 = x² + 12x.",
        s2: "Rearrange: 4x = 16 => x = 4 (terms: 4, 8, 16).",
        s1Pcm: "Set (x + 4)² = x(x + 12) => x² + 8x + 16 = x² + 12x.",
        s2Pcm: "Solve: 4x = 16 => x = 4.",
      },
      {
        t1: "x − 1",
        t2: "x + 3",
        t3: "x + 15",
        ans: 3,
        s1: "Set (x + 3)² = (x − 1)(x + 15) => x² + 6x + 9 = x² + 14x − 15.",
        s2: "Rearrange: 8x = 24 => x = 3 (terms: 2, 6, 18).",
        s1Pcm: "Set (x + 3)² = (x − 1)(x + 15) => x² + 6x + 9 = x² + 14x − 15.",
        s2Pcm: "Solve: 8x = 24 => x = 3.",
      },
    ] as const;
    const gx = rng.pick(gpXCases);
    return {
      instanceId: nextId("fb-gpx"),
      worldId,
      hostId,
      band,
      track: "further",
      topicId: "fb-gp-series",
      nerdcTag: "NERDC Further Maths — Consecutive G.P. Terms",
      topicLabel: { en: "G.P. terms & sum to infinity", pcm: "Further: G.P. & S_∞" },
      prompt: {
        en: `Terms ${gx.t1}, ${gx.t2}, ${gx.t3} are consecutive terms of a G.P. Find x.`,
        pcm: `If ${gx.t1}, ${gx.t2}, ${gx.t3} follow each other inside G.P., find x.`,
      },
      hint: {
        en: `In a G.P., T₂ / T₁ = T₃ / T₂, so (T₂)² = T₁ × T₃.`,
        pcm: `For G.P., middle term square equal first times third: (T₂)² = T₁ × T₃.`,
      },
      workingSteps: {
        en: [gx.s1, gx.s2],
        pcm: [gx.s1Pcm, gx.s2Pcm],
      },
      rightReaction: {
        en: `x = ${gx.ans} exact! Geometric mean identity mastered.`,
        pcm: `x = ${gx.ans} sharp! G.P. ratio balance.`,
      },
      wrongReaction: {
        en: `Equate (${gx.t2})² = (${gx.t1})(${gx.t3}) and cancel x² on both sides.`,
        pcm: `Expand (${gx.t2})² = (${gx.t1})(${gx.t3}) make x² cancel out.`,
      },
      diagram: {
        kind: "sequence-tiles",
        terms: [gx.t1, gx.t2, gx.t3],
      },
      interaction: { kind: "keypad", answer: String(gx.ans) },
      displayAnswer: String(gx.ans),
    };
  };

  const makeSssPolyRemainder = (): GeneratedProblem => {
    if (rng.int(0, 1) === 0) {
      const a = rng.pick([-2, -1, 1, 2, 3] as const);
      const b = rng.pick([-4, -2, 2, 3, 5] as const);
      const c = rng.int(1, 8);
      const k = rng.pick([-1, 2, 3] as const);
      const rem = k ** 3 + a * k ** 2 + b * k + c;
      const divisor = k < 0 ? `(x + ${Math.abs(k)})` : `(x − ${k})`;
      const aTerm =
        a === 1 ? "+ x²" : a === -1 ? "− x²" : a > 0 ? `+ ${a}x²` : `− ${Math.abs(a)}x²`;
      const bTerm = b > 0 ? `+ ${b}x` : `− ${Math.abs(b)}x`;
      const poly = `x³ ${aTerm} ${bTerm} + ${c}`;
      return {
        instanceId: nextId("fb-rem"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "fb-poly-remainder",
        nerdcTag: "NERDC Further Maths — Remainder Theorem",
        topicLabel: { en: "Polynomial remainder f(k)", pcm: "Further: Remainder f(k)" },
        prompt: {
          en: `Find the remainder when f(x) = ${poly} is divided by ${divisor}.`,
          pcm: `Find remainder when f(x) = ${poly} divide by ${divisor}.`,
        },
        hint: {
          en: `By the Remainder Theorem, set the divisor to zero and substitute that x into f(x).`,
          pcm: `Remainder Theorem: set divisor equal 0, put that x inside f(x).`,
        },
        workingSteps: {
          en: [
            `Set ${divisor} = 0 -> x = ${k}.`,
            `f(${k}) = (${k})³ + (${a})(${k})² + (${b})(${k}) + ${c} = ${rem}.`,
          ],
          pcm: [
            `Solve ${divisor} = 0 -> x = ${k}.`,
            `f(${k}) = ${k ** 3} + (${a * k ** 2}) + (${b * k}) + ${c} = ${rem}.`,
          ],
        },
        rightReaction: {
          en: `Remainder f(${k}) = ${rem}! No long division needed.`,
          pcm: `Remainder ${rem} sharp! Quick shortcut.`,
        },
        wrongReaction: {
          en: `Check the sign of k: ${divisor} = 0 gives x = ${k}.`,
          pcm: `Watch sign of x: ${divisor} = 0 mean x = ${k}.`,
        },
        interaction: { kind: "keypad", answer: String(rem), allowNegative: true },
        displayAnswer: String(rem),
      };
    }

    // Factor / Remainder Theorem -> find unknown coefficient p
    const p = rng.pick([-4, -3, -2, 2, 3, 4] as const);
    const b = rng.pick([-3, -2, 2, 4] as const);
    const k = rng.pick([-2, 2, 3] as const);
    const rem = rng.pick([0, 4, 6] as const);
    const c = rem - (k ** 3 + p * k ** 2 + b * k);
    const divisor = k < 0 ? `(x + ${Math.abs(k)})` : `(x − ${k})`;
    const bTerm = b > 0 ? `+ ${b}x` : `− ${Math.abs(b)}x`;
    const cTerm = c >= 0 ? `+ ${c}` : `− ${Math.abs(c)}`;
    const poly = `x³ + px² ${bTerm} ${cTerm}`;
    const knownPart = k ** 3 + b * k + c;
    return {
      instanceId: nextId("fb-remp"),
      worldId,
      hostId,
      band,
      track: "further",
      topicId: "fb-poly-remainder",
      nerdcTag: "NERDC Further Maths — Factor & Remainder Theorem",
      topicLabel: { en: "Polynomial remainder f(k)", pcm: "Further: Remainder f(k)" },
      prompt:
        rem === 0
          ? {
            en: `Given ${divisor} is a factor of f(x) = ${poly}, find constant p.`,
            pcm: `If ${divisor} divide f(x) = ${poly} with remainder 0, find p.`,
          }
          : {
            en: `When f(x) = ${poly} is divided by ${divisor}, the remainder is ${rem}. Find p.`,
            pcm: `When f(x) = ${poly} divide by ${divisor}, remainder na ${rem}. Find p.`,
          },
      hint: {
        en: `Substitute the root of ${divisor} = 0 into f(x), set equal to ${rem}, and solve for p.`,
        pcm: `Put x from ${divisor} = 0 inside f(x) = ${rem}, then solve for p.`,
      },
      workingSteps: {
        en: [
          `Set x = ${k}: (${k})³ + p(${k})² + (${b})(${k}) + (${c}) = ${rem}.`,
          `${k * k}p + (${knownPart}) = ${rem} => ${k * k}p = ${rem - knownPart} => p = ${p}.`,
        ],
        pcm: [
          `Put x = ${k}: ${k * k}p + (${knownPart}) = ${rem}.`,
          `${k * k}p = ${rem - knownPart} => p = ${p}.`,
        ],
      },
      rightReaction: {
        en: `p = ${p} exact! Paper 1 Remainder Theorem solved backwards.`,
        pcm: `p = ${p} sharp! Unknown coefficient confirm.`,
      },
      wrongReaction: {
        en: `Evaluate (${k})³ + (${b})(${k}) + (${c}) = ${knownPart} first, then isolate ${k * k}p.`,
        pcm: `Calculate ${knownPart} first, then divide (${rem} − (${knownPart})) by ${k * k}.`,
      },
      interaction: { kind: "keypad", answer: String(p), allowNegative: true },
      displayAnswer: String(p),
    };
  };

  const makeSssCalcDiff = (): GeneratedProblem => {
    const mode = rng.int(0, 3);
    if (mode === 0) {
      const a = rng.pick([1, 2, 3] as const);
      const b = rng.pick([2, 4, 6] as const);
      const c = rng.pick([1, 3, 5] as const);
      const k = rng.pick([1, 2, 3] as const);
      const grad = 2 * a * k + b;
      const fnLabel = `y = ${a === 1 ? "" : a}x² + ${b}x + ${c}`;
      return {
        instanceId: nextId("fb-diff"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "fb-calc-diff",
        nerdcTag: "NERDC Further Maths — Differentiation & Tangent Slope",
        topicLabel: { en: "Calculus dy/dx & turning pt", pcm: "Further: Differentiation" },
        prompt: {
          en: `Curve ${fnLabel}. Find gradient dy/dx at x = ${k}.`,
          pcm: `For curve ${fnLabel}, find slope dy/dx at x = ${k}.`,
        },
        hint: {
          en: `Differentiate each term using d/dx(axⁿ) = naxⁿ⁻¹, then substitute x = ${k}.`,
          pcm: `Use power rule d/dx(axⁿ) = naxⁿ⁻¹ find dy/dx first, then put x = ${k}.`,
        },
        workingSteps: {
          en: [
            `dy/dx = ${2 * a}x + ${b}.`,
            `At x = ${k}: ${2 * a}(${k}) + ${b} = ${grad}.`,
          ],
          pcm: [
            `dy/dx = ${2 * a}x + ${b}.`,
            `Put x = ${k}: ${2 * a * k} + ${b} = ${grad}.`,
          ],
        },
        rightReaction: {
          en: `Tangent gradient = ${grad}! Smooth calculus.`,
          pcm: `Slope dy/dx = ${grad} confirm! Calculus sharp.`,
        },
        wrongReaction: {
          en: `Multiply coefficient ${a} by power 2 before substituting x = ${k}.`,
          pcm: `Bring power 2 multiply ${a} first, then add ${b}.`,
        },
        diagram: {
          kind: "calculus-curve",
          fnLabel,
          mode: "tangent",
          xStart: 0,
          xEnd: k + 2,
          highlightX: k,
          note: `dy/dx at x = ${k}`,
        },
        interaction: { kind: "keypad", answer: String(grad) },
        displayAnswer: String(grad),
      };
    }

    if (mode === 1) {
      const a = rng.pick([1, 2] as const);
      const h = rng.pick([2, 3, 4] as const);
      const c = rng.pick([2, 5, 7] as const);
      const bCoeff = 2 * a * h;
      const fnLabel = `y = ${a === 1 ? "" : a}x² − ${bCoeff}x + ${c}`;
      return {
        instanceId: nextId("fb-tp"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "fb-calc-diff",
        nerdcTag: "NERDC Further Maths — Stationary / Turning Points",
        topicLabel: { en: "Calculus dy/dx & turning pt", pcm: "Further: Differentiation" },
        prompt: {
          en: `Find the x-coordinate of the turning point on ${fnLabel}.`,
          pcm: `Find x where curve ${fnLabel} get turning point.`,
        },
        hint: {
          en: `Differentiate y with respect to x, set dy/dx = 0, and solve for x.`,
          pcm: `Find dy/dx first, set am equal to 0, then solve for x.`,
        },
        workingSteps: {
          en: [
            `dy/dx = ${2 * a}x − ${bCoeff}.`,
            `Set dy/dx = 0: ${2 * a}x = ${bCoeff} -> x = ${h}.`,
          ],
          pcm: [
            `dy/dx = ${2 * a}x − ${bCoeff} = 0.`,
            `${2 * a}x = ${bCoeff} -> x = ${h}.`,
          ],
        },
        rightReaction: {
          en: `Turning point at x = ${h}! Zero-slope vertex locked.`,
          pcm: `Vertex at x = ${h} sharp! Further Maths clean.`,
        },
        wrongReaction: {
          en: `Differentiate first, set dy/dx = 0, then solve for x.`,
          pcm: `Find dy/dx first, equal am to 0, find x.`,
        },
        diagram: {
          kind: "calculus-curve",
          fnLabel,
          mode: "turning-point",
          xStart: 0,
          xEnd: h + 3,
          highlightX: h,
          note: "dy/dx = 0",
        },
        interaction: { kind: "keypad", answer: String(h) },
        displayAnswer: `x = ${h}`,
      };
    }

    if (mode === 2) {
      // Equation of tangent y = mx + c at x = x0
      const a = rng.pick([1, 2] as const);
      const b = rng.pick([2, 3, 4] as const);
      const c = rng.pick([3, 5, 7] as const);
      const x0 = rng.pick([1, 2] as const);
      const y0 = a * x0 * x0 + b * x0 + c;
      const m = 2 * a * x0 + b;
      const cTan = y0 - m * x0;
      const fmtLine = (slope: number, icpt: number) =>
        `y = ${slope}x ${icpt >= 0 ? "+" : "−"} ${Math.abs(icpt)}`;
      const ans = fmtLine(m, cTan);
      const fnLabel = `y = ${a === 1 ? "" : a}x² + ${b}x + ${c}`;
      const { options: opts, correctId } = buildChoices(
        rng,
        { en: ans, pcm: ans },
        [
          { en: fmtLine(m, y0), pcm: fmtLine(m, y0) },
          { en: fmtLine(m, -cTan), pcm: fmtLine(m, -cTan) },
          { en: fmtLine(m, c), pcm: fmtLine(m, c) },
          { en: fmtLine(m + 2, cTan), pcm: fmtLine(m + 2, cTan) },
        ],
      );
      return {
        instanceId: nextId("fb-tan"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "fb-calc-diff",
        nerdcTag: "NERDC Further Maths — Equation of Tangent",
        topicLabel: { en: "Calculus dy/dx & turning pt", pcm: "Further: Differentiation" },
        prompt: {
          en: `Find the equation of the tangent to ${fnLabel} at x = ${x0}.`,
          pcm: `Find equation of tangent line to ${fnLabel} at x = ${x0}.`,
        },
        hint: {
          en: `Find y₀ and slope m = dy/dx at x = ${x0}, then use y − y₀ = m(x − x₀).`,
          pcm: `Find y₀ and gradient m = dy/dx at x = ${x0}, then use y − y₀ = m(x − x₀).`,
        },
        workingSteps: {
          en: [
            `At x = ${x0}, y₀ = ${y0} and m = ${2 * a}(${x0}) + ${b} = ${m}.`,
            `y − ${y0} = ${m}(x − ${x0}) => ${ans}.`,
          ],
          pcm: [
            `At x = ${x0}, y₀ = ${y0}, slope m = ${m}.`,
            `y − ${y0} = ${m}(x − ${x0}) => ${ans}.`,
          ],
        },
        rightReaction: {
          en: `${ans} locked onto the curve at (${x0}, ${y0})!`,
          pcm: `${ans} confirm! Tangent line sharp.`,
        },
        wrongReaction: {
          en: `Substitute (${x0}, ${y0}) into y − y₀ = ${m}(x − ${x0}) to find the y-intercept.`,
          pcm: `Put (${x0}, ${y0}) inside y − y₀ = ${m}(x − ${x0}) find intercept.`,
        },
        diagram: {
          kind: "calculus-curve",
          fnLabel,
          mode: "tangent",
          xStart: 0,
          xEnd: x0 + 2,
          highlightX: x0,
          note: `Tangent at x = ${x0}`,
        },
        interaction: { kind: "choice", options: opts, correctId },
        displayAnswer: ans,
      };
    }

    // Cubic stationary point (larger x where dy/dx = 0)
    const cubicCases = [
      { p: 1, q: 3, b2: 12, b1: 18, c: 5 },
      { p: 1, q: 4, b2: 15, b1: 24, c: 2 },
      { p: 2, q: 4, b2: 18, b1: 48, c: 3 },
      { p: 2, q: 5, b2: 21, b1: 60, c: 1 },
    ] as const;
    const cc = rng.pick(cubicCases);
    const fnLabel = `y = 2x³ − ${cc.b2}x² + ${cc.b1}x + ${cc.c}`;
    return {
      instanceId: nextId("fb-cub"),
      worldId,
      hostId,
      band,
      track: "further",
      topicId: "fb-calc-diff",
      nerdcTag: "NERDC Further Maths — Cubic Stationary Points",
      topicLabel: { en: "Calculus dy/dx & turning pt", pcm: "Further: Differentiation" },
      prompt: {
        en: `Curve ${fnLabel} has two stationary points. Find the larger x-coordinate.`,
        pcm: `Curve ${fnLabel} get two turning points. Find the bigger x value.`,
      },
      hint: {
        en: `Differentiate to get a quadratic in x, set dy/dx = 0, factorise, and pick the larger root.`,
        pcm: `Differentiate get quadratic, set dy/dx = 0, factorise, pick bigger x.`,
      },
      workingSteps: {
        en: [
          `dy/dx = 6x² − ${2 * cc.b2}x + ${cc.b1} = 6(x − ${cc.p})(x − ${cc.q}) = 0.`,
          `Stationary at x = ${cc.p} and x = ${cc.q}; larger x = ${cc.q}.`,
        ],
        pcm: [
          `dy/dx = 6(x − ${cc.p})(x − ${cc.q}) = 0.`,
          `Roots na ${cc.p} and ${cc.q}; bigger x = ${cc.q}.`,
        ],
      },
      rightReaction: {
        en: `x = ${cc.q} exact! Cubic stationary points factored cleanly.`,
        pcm: `x = ${cc.q} sharp! Cubic turning point confirm.`,
      },
      wrongReaction: {
        en: `Divide dy/dx = 6x² − ${2 * cc.b2}x + ${cc.b1} = 0 by 6 before factorising.`,
        pcm: `Divide dy/dx = 0 by 6 first, then factorise (x − ${cc.p})(x − ${cc.q}) = 0.`,
      },
      diagram: {
        kind: "calculus-curve",
        fnLabel,
        mode: "turning-point",
        xStart: 0,
        xEnd: cc.q + 1,
        highlightX: cc.q,
        note: "dy/dx = 0",
      },
      interaction: { kind: "keypad", answer: String(cc.q) },
      displayAnswer: `x = ${cc.q}`,
    };
  };

  const makeSssCalcInt = (): GeneratedProblem => {
    const mode = rng.int(0, 2);
    if (mode === 0) {
      const b = rng.pick([2, 3, 4] as const);
      const c = rng.pick([1, 2, 4] as const);
      const area = b ** 3 + c * b;
      const fnLabel = `y = 3x² + ${c}`;
      return {
        instanceId: nextId("fb-int"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "fb-calc-int",
        nerdcTag: "NERDC Further Maths — Definite Integration & Area",
        topicLabel: { en: "Definite integral area", pcm: "Further: Integration Area" },
        prompt: {
          en: `Find the shaded area under ${fnLabel} from x = 0 to x = ${b}.`,
          pcm: `Find shaded area under ${fnLabel} from x = 0 reach x = ${b}.`,
        },
        hint: {
          en: `Integrate term by term using ∫xⁿ dx = xⁿ⁺¹/(n+1), then evaluate from 0 to ${b}.`,
          pcm: `Add 1 to power and divide by new power, then put x = ${b} minus x = 0.`,
        },
        workingSteps: {
          en: [
            `∫(3x² + ${c}) dx = [x³ + ${c}x] from 0 to ${b}.`,
            `At x = ${b}: ${b}³ + ${c}(${b}) = ${b ** 3} + ${c * b} = ${area}.`,
          ],
          pcm: [
            `Integral = [x³ + ${c}x] from 0 to ${b}.`,
            `Put x = ${b}: ${b ** 3} + ${c * b} = ${area}.`,
          ],
        },
        rightReaction: {
          en: `Area = ${area} sq units! Definite integral nailed.`,
          pcm: `Area = ${area} confirm! Integral calculus clean.`,
        },
        wrongReaction: {
          en: `Remember ∫3x² dx = x³, not 6x! Evaluate at x = ${b}.`,
          pcm: `Anti-derivative of 3x² na x³, no be 6x.`,
        },
        diagram: {
          kind: "calculus-curve",
          fnLabel,
          mode: "area",
          xStart: 0,
          xEnd: b,
          note: `∫₀^${b} (${fnLabel.replace("y = ", "")}) dx`,
        },
        interaction: { kind: "keypad", answer: String(area) },
        displayAnswer: `${area}`,
      };
    }

    if (mode === 1) {
      // Non-zero lower bound [a, b]
      const a = rng.pick([1, 2] as const);
      const b = rng.pick([3, 4] as const);
      const c = rng.pick([1, 2, 3] as const);
      const upper = b ** 3 + c * b;
      const lower = a ** 3 + c * a;
      const area = upper - lower;
      const fnLabel = `y = 3x² + ${c}`;
      return {
        instanceId: nextId("fb-intb"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "fb-calc-int",
        nerdcTag: "NERDC Further Maths — Area Between Non-Zero Bounds",
        topicLabel: { en: "Definite integral area", pcm: "Further: Integration Area" },
        prompt: {
          en: `Find the area under ${fnLabel} between x = ${a} and x = ${b}.`,
          pcm: `Find area under ${fnLabel} from x = ${a} reach x = ${b}.`,
        },
        hint: {
          en: `Find antiderivative F(x), then compute F(${b}) − F(${a}).`,
          pcm: `Integrate first get F(x), then do F(${b}) minus F(${a}).`,
        },
        workingSteps: {
          en: [
            `F(x) = x³ + ${c}x. F(${b}) = ${b}³ + ${c}(${b}) = ${upper}.`,
            `F(${a}) = ${a}³ + ${c}(${a}) = ${lower}. Area = ${upper} − ${lower} = ${area}.`,
          ],
          pcm: [
            `F(${b}) = ${upper}, F(${a}) = ${lower}.`,
            `Area = ${upper} − ${lower} = ${area}.`,
          ],
        },
        rightReaction: {
          en: `Area = ${area} sq units! Both limits F(${b}) − F(${a}) evaluated cleanly.`,
          pcm: `Area = ${area} sharp! Top limit minus bottom limit neat.`,
        },
        wrongReaction: {
          en: `Do not forget to subtract F(${a}) = ${lower} from F(${b}) = ${upper}.`,
          pcm: `Remember to minus lower limit F(${a}) = ${lower} from F(${b}) = ${upper}.`,
        },
        diagram: {
          kind: "calculus-curve",
          fnLabel,
          mode: "area",
          xStart: a,
          xEnd: b,
          note: `∫_${a}^${b} (${fnLabel.replace("y = ", "")}) dx`,
        },
        interaction: { kind: "keypad", answer: String(area) },
        displayAnswer: `${area}`,
      };
    }

    // Unknown constant k given definite integral value
    const b = rng.pick([2, 3] as const);
    const k = rng.pick([2, 3, 4, 5] as const);
    const total = b ** 3 + k * b;
    const fnLabel = `y = 3x² + k`;
    return {
      instanceId: nextId("fb-intk"),
      worldId,
      hostId,
      band,
      track: "further",
      topicId: "fb-calc-int",
      nerdcTag: "NERDC Further Maths — Definite Integral Unknown Constant",
      topicLabel: { en: "Definite integral area", pcm: "Further: Integration Area" },
      prompt: {
        en: `Given that the area under y = 3x² + k from x = 0 to x = ${b} is ${total}, find k.`,
        pcm: `If area under y = 3x² + k from x = 0 reach x = ${b} na ${total}, find k.`,
      },
      hint: {
        en: `Integrate 3x² + k with respect to x, substitute x = ${b}, and equate to ${total}.`,
        pcm: `Integrate 3x² + k, put x = ${b}, set am equal to ${total}, solve for k.`,
      },
      workingSteps: {
        en: [
          `[x³ + kx] from 0 to ${b} gives ${b}³ + ${b}k = ${b ** 3} + ${b}k = ${total}.`,
          `${b}k = ${total} − ${b ** 3} = ${k * b} => k = ${k}.`,
        ],
        pcm: [
          `${b ** 3} + ${b}k = ${total}.`,
          `${b}k = ${k * b} => k = ${k}.`,
        ],
      },
      rightReaction: {
        en: `k = ${k} exact! Inverse definite integration nailed.`,
        pcm: `k = ${k} confirm! Paper 1 integral algebra sharp.`,
      },
      wrongReaction: {
        en: `Notice ∫k dx = kx, so at x = ${b} the constant term contributes ${b}k, not k.`,
        pcm: `Integral of k na kx, so at x = ${b} e give ${b}k.`,
      },
      diagram: {
        kind: "calculus-curve",
        fnLabel,
        mode: "area",
        xStart: 0,
        xEnd: b,
        note: `Area = ${total}`,
      },
      interaction: { kind: "keypad", answer: String(k) },
      displayAnswer: String(k),
    };
  };

  const makeSssFuncComp = (): GeneratedProblem => {
    const mode = rng.int(0, 1);
    if (mode === 0) {
      const a = rng.pick([2, 3, 4] as const);
      const b = rng.pick([-3, -1, 2, 5] as const);
      const c = rng.pick([1, 2, 3] as const);
      const k = rng.pick([2, 3, 4] as const);
      const gk = k * k + c;
      const ans = a * gk + b;
      const bStr = b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`;
      return {
        instanceId: nextId("fb-fcomp"),
        worldId,
        hostId,
        band,
        track: "core",
        topicId: "fb-func-comp",
        nerdcTag: "WAEC / IGCSE 0580 / SAT — Composite Functions fg(x)",
        topicLabel: { en: "Composite & inverse f(x)", pcm: "Composite & inverse f(x)" },
        prompt: {
          en: `Given f(x) = ${a}x ${bStr} and g(x) = x² + ${c}, find the value of fg(${k}).`,
          pcm: `If f(x) = ${a}x ${bStr} and g(x) = x² + ${c}, find composite value fg(${k}).`,
        },
        hint: {
          en: `Work from the inside out: calculate g(${k}) first, then substitute that result into f(x).`,
          pcm: `Start inside first: find g(${k}), then put that number inside f(x).`,
        },
        workingSteps: {
          en: [
            `Inside first: g(${k}) = ${k}² + ${c} = ${gk}.`,
            `Then fg(${k}) = f(${gk}) = ${a}(${gk}) ${bStr} = ${ans}.`,
          ],
          pcm: [
            `g(${k}) = ${k}² + ${c} = ${gk}.`,
            `f(${gk}) = ${a}×${gk} ${bStr} = ${ans}.`,
          ],
        },
        rightReaction: {
          en: `fg(${k}) = ${ans}! Inside-out function composition nailed.`,
          pcm: `fg(${k}) = ${ans} sharp! Inside-out order clean.`,
        },
        wrongReaction: {
          en: `Remember fg(${k}) means f(g(${k})), NOT g(f(${k})) or f(${k}) × g(${k}).`,
          pcm: `fg(${k}) mean f(g(${k})) — do g(${k}) first before f.`,
        },
        interaction: { kind: "keypad", answer: String(ans) },
        displayAnswer: String(ans),
      };
    }

    const xAns = rng.int(2, 8);
    const a = rng.pick([2, 3, 4, 5] as const);
    const b = rng.pick([-3, 2, 5, 7] as const);
    const yVal = a * xAns + b;
    const bStr = b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`;
    return {
      instanceId: nextId("fb-finv"),
      worldId,
      hostId,
      band,
      track: "core",
      topicId: "fb-func-comp",
      nerdcTag: "WAEC / IGCSE 0580 / SAT — Inverse Functions f⁻¹(x)",
      topicLabel: { en: "Composite & inverse f(x)", pcm: "Composite & inverse f(x)" },
      prompt: {
        en: `For the function f(x) = ${a}x ${bStr}, find the inverse value f⁻¹(${yVal}).`,
        pcm: `For function f(x) = ${a}x ${bStr}, find inverse value f⁻¹(${yVal}).`,
      },
      hint: {
        en: `Finding f⁻¹(${yVal}) means solving ${a}x ${bStr} = ${yVal} for x.`,
        pcm: `Set ${a}x ${bStr} = ${yVal} and solve for x.`,
      },
      workingSteps: {
        en: [
          `Set f(x) = ${yVal}: ${a}x ${bStr} = ${yVal}.`,
          `${a}x = ${a * xAns} => x = ${xAns}, so f⁻¹(${yVal}) = ${xAns}.`,
        ],
        pcm: [
          `${a}x ${bStr} = ${yVal} => ${a}x = ${a * xAns}.`,
          `f⁻¹(${yVal}) = ${xAns}.`,
        ],
      },
      rightReaction: {
        en: `f⁻¹(${yVal}) = ${xAns}! Inverse mapping reversed cleanly.`,
        pcm: `f⁻¹(${yVal}) = ${xAns} confirm! Inverse function sharp.`,
      },
      wrongReaction: {
        en: `Do not substitute ${yVal} into ${a}x ${bStr}; solve ${a}x ${bStr} = ${yVal} instead.`,
        pcm: `No put ${yVal} for x; solve ${a}x ${bStr} = ${yVal} find x.`,
      },
      interaction: { kind: "keypad", answer: String(xAns) },
      displayAnswer: String(xAns),
    };
  };

  const makeSssQuadNature = (): GeneratedProblem => {
    const mode = rng.int(0, 1);
    if (mode === 0) {
      const cases = [
        { a: 1, b: 6, k: 9 },
        { a: 1, b: 8, k: 16 },
        { a: 1, b: 10, k: 25 },
        { a: 2, b: 8, k: 8 },
        { a: 2, b: 12, k: 18 },
        { a: 4, b: 12, k: 9 },
      ] as const;
      const c = rng.pick(cases);
      const aStr = c.a === 1 ? "" : String(c.a);
      return {
        instanceId: nextId("fb-disc"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "fb-quad-nature",
        nerdcTag: "WAEC Further / IGCSE 0606 / SAT — Quadratic Discriminant",
        topicLabel: { en: "Discriminant & roots α, β", pcm: "Further: Roots α + β" },
        prompt: {
          en: `The quadratic equation ${aStr}x² − ${c.b}x + k = 0 has equal real roots. Find the constant k.`,
          pcm: `Quadratic equation ${aStr}x² − ${c.b}x + k = 0 get equal real roots. Find k.`,
        },
        hint: {
          en: `Equal (repeated) roots occur when the discriminant Δ = b² − 4ac = 0.`,
          pcm: `For equal roots, set discriminant b² − 4ac = 0.`,
        },
        workingSteps: {
          en: [
            `Set b² − 4ac = 0: (−${c.b})² − 4(${c.a})(k) = 0.`,
            `${c.b * c.b} = ${4 * c.a}k => k = ${c.k}.`,
          ],
          pcm: [
            `${c.b}² − ${4 * c.a}k = 0.`,
            `k = ${c.b * c.b} ÷ ${4 * c.a} = ${c.k}.`,
          ],
        },
        rightReaction: {
          en: `k = ${c.k}! Discriminant Δ = 0 tangent condition mastered.`,
          pcm: `k = ${c.k} sharp! Discriminant b² = 4ac lock.`,
        },
        wrongReaction: {
          en: `Use b² = 4ac: square ${c.b} to get ${c.b * c.b}, then divide by 4 × ${c.a} = ${4 * c.a}.`,
          pcm: `Square ${c.b} get ${c.b * c.b}, then divide by ${4 * c.a}.`,
        },
        interaction: { kind: "keypad", answer: String(c.k) },
        displayAnswer: String(c.k),
      };
    }

    const s = rng.pick([4, 5, 6, 7] as const);
    const p = rng.pick([2, 3, 5] as const);
    const ans = s * s - 2 * p;
    return {
      instanceId: nextId("fb-roots"),
      worldId,
      hostId,
      band,
      track: "further",
      topicId: "fb-quad-nature",
      nerdcTag: "WAEC Further / IGCSE 0606 — Symmetric Quadratic Roots α, β",
      topicLabel: { en: "Discriminant & roots α, β", pcm: "Further: Roots α + β" },
      prompt: {
        en: `If α and β are the roots of x² − ${s}x + ${p} = 0, find the value of α² + β².`,
        pcm: `If α and β be roots of x² − ${s}x + ${p} = 0, find α² + β².`,
      },
      hint: {
        en: `Read α + β = ${s} and αβ = ${p}, then use the identity α² + β² = (α + β)² − 2αβ.`,
        pcm: `α + β = ${s} and αβ = ${p}. Use (α + β)² − 2αβ.`,
      },
      workingSteps: {
        en: [
          `From x² − ${s}x + ${p} = 0: α + β = ${s} and αβ = ${p}.`,
          `α² + β² = (α + β)² − 2αβ = ${s}² − 2(${p}) = ${s * s} − ${2 * p} = ${ans}.`,
        ],
        pcm: [
          `α + β = ${s}, αβ = ${p}.`,
          `α² + β² = ${s * s} − ${2 * p} = ${ans}.`,
        ],
      },
      rightReaction: {
        en: `α² + β² = ${ans}! Vieta's root identities save messy surds.`,
        pcm: `α² + β² = ${ans} confirm! Vieta identity sharp.`,
      },
      wrongReaction: {
        en: `Remember (α + β)² = α² + 2αβ + β², so subtract 2αβ (${2 * p}) from ${s}².`,
        pcm: `No forget minus 2αβ = ${2 * p} from (α + β)² = ${s * s}.`,
      },
      interaction: { kind: "keypad", answer: String(ans) },
      displayAnswer: String(ans),
    };
  };

  const bank: Record<ClassBand, Record<string, () => GeneratedProblem>> = {
    p1_3: {
      "fb-tally-bar": makeP1Chart,
      "fb-team-balance": makeP1Balance,
      "fb-missing-addend": makeP1MissingAddend,
      "fb-goal-diff": makeP1GoalDiff,
    },
    p4_6: {
      "fb-mean-goals": makeP4Mean,
      "fb-balance-eq": makeP4Balance,
      "fb-ineq-pick": makeP4IneqPick,
      "fb-ratio-shots": makeP4RatioShots,
    },
    jss: {
      "fb-median-mode": makeJssMedian,
      "fb-linear-balance": makeJssLinear,
      "fb-simultaneous": makeJssSimultaneous,
      "fb-expand-factor": makeJssExpandFactor,
    },
    sss: {
      "fb-quad-root": makeSssQuadratic,
      "fb-ap-term": makeSssAp,
      "fb-range-var": makeSssRangeVar,
      "fb-func-comp": makeSssFuncComp,
      "fb-gp-series": makeSssGpSeries,
      "fb-poly-remainder": makeSssPolyRemainder,
      "fb-quad-nature": makeSssQuadNature,
      "fb-calc-diff": makeSssCalcDiff,
      "fb-calc-int": makeSssCalcInt,
    },
  };

  const sssTracks: Record<string, MathTrack> = {
    "fb-quad-root": "core",
    "fb-ap-term": "core",
    "fb-range-var": "core",
    "fb-func-comp": "core",
    "fb-gp-series": "further",
    "fb-poly-remainder": "further",
    "fb-quad-nature": "further",
    "fb-calc-diff": "further",
    "fb-calc-int": "further",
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
