// src/lib/curriculum/motor-park.gen.ts
// Conductor Seyi — Motor Park: fare math, route distance, speed/time,
// fuel proportion, and coordinate geometry across P1-3 to SSS 1-3.

import type { ClassBand } from "@/lib/progress-storage";
import { buildChoices, type GeneratedProblem, type Rng } from "./types";

const CORRIDORS: readonly [string, string, string][] = [
  ["Oshodi", "Yaba", "Obalende"],
  ["Ikeja", "Maryland", "CMS"],
  ["Wuse", "Garki", "Maitama"],
  ["Ring Road", "Challenge", "Dugbe"],
  ["Rumuola", "Garrison", "Town"],
];

function formatClock(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${h}:${String(m).padStart(2, "0")}`;
}

export function generateMotorParkProblems(
  band: ClassBand,
  rng: Rng,
  requestedTopicId?: string,
): GeneratedProblem[] {
  const hostId = "conductor-seyi";
  const worldId = "motor-park";

  const makeP1Fare = (): GeneratedProblem => {
    const seats = rng.int(2, 4);
    const farePerSeat = rng.pick([100, 150, 200] as const);
    const total = seats * farePerSeat;
    const corridor = rng.pick(CORRIDORS);
    return {
      instanceId: `mp-fare-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "mp-fare-tray",
      nerdcTag: "NERDC P1-3 Money & Addition",
      topicLabel: { en: "Bus fare count", pcm: "Bus money count" },
      prompt: {
        en: `${seats} seats to ${corridor[2]}, ₦${farePerSeat} each. Build fare.`,
        pcm: `${seats} seat go ${corridor[2]}, ₦${farePerSeat} each. Pay fare.`,
      },
      hint: {
        en: `Add ₦${farePerSeat} ${seats} times.`,
        pcm: `Add ₦${farePerSeat} join each other ${seats} times.`,
      },
      workingSteps: {
        en: [
          `1 seat = ₦${farePerSeat}.`,
          `${seats} × ₦${farePerSeat} = ₦${total}.`,
        ],
        pcm: [
          `One seat na ₦${farePerSeat}.`,
          `${seats} × ₦${farePerSeat} give ₦${total}.`,
        ],
      },
      rightReaction: {
        en: `₦${total} complete. Hop inside the Danfo.`,
        pcm: `₦${total} complete well. Enter bus!`,
      },
      wrongReaction: {
        en: `Count again. Check how many seats you paid for.`,
        pcm: `No rush, count am again well.`,
      },
      diagram: {
        kind: "route-strip",
        stops: corridor,
        activeIndex: 0,
      },
      interaction: {
        kind: "naira-tray",
        targetNaira: total,
        denominations: [50, 100, 200, 500],
      },
      displayAnswer: `₦${total}`,
    };
  };

  const makeP1Distance = (): GeneratedProblem => {
    const corridor = rng.pick(CORRIDORS);
    const leg1 = rng.int(3, 9);
    const leg2 = rng.int(4, 10);
    const total = leg1 + leg2;
    const { options, correctId } = buildChoices(
      rng,
      { en: `${leg2} km`, pcm: `${leg2} km` },
      [
        { en: `${leg2 + 2} km`, pcm: `${leg2 + 2} km` },
        { en: `${total} km`, pcm: `${total} km` },
        { en: `${Math.max(1, leg2 - 2)} km`, pcm: `${Math.max(1, leg2 - 2)} km` },
      ],
    );
    return {
      instanceId: `mp-dist-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "mp-stops-km",
      nerdcTag: "NERDC P1-3 Whole Number Subtraction",
      topicLabel: { en: "Remaining stops", pcm: "Road wey remain" },
      prompt: {
        en: `${total} km trip. Drove ${leg1} km. How far left?`,
        pcm: `${total} km road. We pass ${leg1} km. How far left?`,
      },
      hint: {
        en: `Take ${leg1} away from ${total}.`,
        pcm: `Comot ${leg1} from ${total}.`,
      },
      workingSteps: {
        en: [
          `Total road = ${total} km.`,
          `Remaining = ${total} − ${leg1} = ${leg2} km.`,
        ],
        pcm: [
          `Full road = ${total} km.`,
          `Wey remain = ${total} − ${leg1} = ${leg2} km.`,
        ],
      },
      rightReaction: {
        en: `Spot on. ${leg2} km to the final park.`,
        pcm: `Sharp! Na ${leg2} km remain to reach park.`,
      },
      wrongReaction: {
        en: `Subtract what we passed from the full road.`,
        pcm: `Comot the one we don waka from the full road.`,
      },
      diagram: {
        kind: "route-strip",
        stops: corridor,
        kmMarks: [`${leg1} km`, `? km`],
        activeIndex: 1,
      },
      interaction: { kind: "choice", options, correctId },
      displayAnswer: `${leg2} km`,
    };
  };

  const makeP4Clock = (): GeneratedProblem => {
    const corridor = rng.pick(CORRIDORS);
    const startH = rng.int(7, 11);
    const startM = rng.pick([15, 25, 35, 45] as const);
    const startTotal = startH * 60 + startM;
    const driveMins = rng.pick([20, 30, 35, 40] as const);
    const arrival = formatClock(startTotal + driveMins);
    const d1 = formatClock(startTotal + driveMins + 10);
    const d2 = formatClock(startTotal + driveMins - 15);
    const d3 = formatClock(startTotal + driveMins + 30);
    const { options, correctId } = buildChoices(
      rng,
      { en: arrival, pcm: arrival },
      [
        { en: d1, pcm: d1 },
        { en: d2, pcm: d2 },
        { en: d3, pcm: d3 },
      ],
    );
    return {
      instanceId: `mp-clock-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "mp-time-min",
      nerdcTag: "NERDC P4-6 Time & Elapsed Minutes",
      topicLabel: { en: "Arrival clock", pcm: "Time to reach" },
      prompt: {
        en: `Bus leaves ${corridor[0]} at ${formatClock(startTotal)}. Trip takes ${driveMins} min. Arrival?`,
        pcm: `Bus comot ${corridor[0]} for ${formatClock(startTotal)}. Drive na ${driveMins} min. When e reach?`,
      },
      hint: {
        en: `Every 60 minutes turns the hour clock up by 1.`,
        pcm: `Once minute reach 60, add 1 hour on top.`,
      },
      workingSteps: {
        en: [
          `Start: ${formatClock(startTotal)}.`,
          `Add ${driveMins} min (carry 60 min = 1 hr): ${arrival}.`,
        ],
        pcm: [
          `Start time na ${formatClock(startTotal)}.`,
          `Add ${driveMins} min (60 min make 1 hour): ${arrival}.`,
        ],
      },
      rightReaction: {
        en: `${arrival} sharp. No passenger waits at the curb.`,
        pcm: `${arrival} sharp. You sabi read clock!`,
      },
      wrongReaction: {
        en: `Check how the minutes cross 60 into the next hour.`,
        pcm: `Look how minute cross 60 enter next hour.`,
      },
      diagram: {
        kind: "route-strip",
        stops: corridor,
        kmMarks: [formatClock(startTotal), `+${driveMins} min`],
        activeIndex: 1,
      },
      interaction: { kind: "choice", options, correctId },
      displayAnswer: arrival,
    };
  };

  const makeP4Speed = (): GeneratedProblem => {
    const corridor = rng.pick(CORRIDORS);
    const hours = rng.int(2, 4);
    const speed = rng.pick([30, 40, 45, 50, 60] as const);
    const dist = speed * hours;
    return {
      instanceId: `mp-speed-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "mp-speed-kmh",
      nerdcTag: "NERDC P4-6 Average Speed",
      topicLabel: { en: "Highway speed", pcm: "Bus speed" },
      prompt: {
        en: `Bus travels ${dist} km from ${corridor[0]} in ${hours} hours. Find speed in km/h.`,
        pcm: `Bus run ${dist} km for ${hours} hours. Wetin be the speed (km/h)?`,
      },
      hint: {
        en: `Distance divided by hours gives km/h.`,
        pcm: `Share ${dist} km give ${hours} hours.`,
      },
      workingSteps: {
        en: [
          `Speed = Distance / Time.`,
          `${dist} / ${hours} = ${speed} km/h.`,
        ],
        pcm: [
          `Speed = Distance divide by Time.`,
          `${dist} / ${hours} = ${speed} km/h.`,
        ],
      },
      rightReaction: {
        en: `${speed} km/h steady cruising.`,
        pcm: `${speed} km/h steady! Driver no dey over-speed.`,
      },
      wrongReaction: {
        en: `Divide the total kilometres by ${hours} hours.`,
        pcm: `Divide the full km by ${hours} hours.`,
      },
      diagram: {
        kind: "route-strip",
        stops: corridor,
        kmMarks: [`${dist} km`, `${hours} h`],
        activeIndex: 2,
      },
      interaction: {
        kind: "keypad",
        answer: String(speed),
        unit: "km/h",
      },
      displayAnswer: `${speed} km/h`,
    };
  };

  const makeJssFuel = (): GeneratedProblem => {
    const corridor = rng.pick(CORRIDORS);
    const kmPerLitre = rng.pick([8, 9, 10, 12] as const);
    const baseLitres = rng.int(3, 5);
    const targetLitres = baseLitres + rng.int(3, 6);
    const baseKm = kmPerLitre * baseLitres;
    const answerKm = kmPerLitre * targetLitres;
    return {
      instanceId: `mp-fuel-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "mp-ratio-fuel",
      nerdcTag: "NERDC JSS Direct Proportion & Rates",
      topicLabel: { en: "Fuel proportion", pcm: "Fuel & road ratio" },
      prompt: {
        en: `Danfo burns ${baseLitres} L of fuel for ${baseKm} km. How far on ${targetLitres} L?`,
        pcm: `Bus take ${baseLitres} L fuel go ${baseKm} km. How many km ${targetLitres} L go reach?`,
      },
      hint: {
        en: `Find distance for 1 litre first, then multiply by ${targetLitres}.`,
        pcm: `Find km for 1 L first, then multiply by ${targetLitres}.`,
      },
      workingSteps: {
        en: [
          `Rate for 1 L = ${baseKm} / ${baseLitres} = ${kmPerLitre} km/L.`,
          `Distance for ${targetLitres} L = ${targetLitres} × ${kmPerLitre} = ${answerKm} km.`,
        ],
        pcm: [
          `1 litre carry = ${baseKm} / ${baseLitres} = ${kmPerLitre} km.`,
          `${targetLitres} L = ${targetLitres} × ${kmPerLitre} = ${answerKm} km.`,
        ],
      },
      rightReaction: {
        en: `${answerKm} km planned cleanly. No dry tank on Third Mainland.`,
        pcm: `${answerKm} km confirm! Tank no go dry mid-road.`,
      },
      wrongReaction: {
        en: `Divide ${baseKm} by ${baseLitres} to get 1 L rate first.`,
        pcm: `Divide ${baseKm} by ${baseLitres} get 1 L first.`,
      },
      diagram: {
        kind: "route-strip",
        stops: corridor,
        kmMarks: [`${baseLitres} L -> ${baseKm} km`, `${targetLitres} L -> ?`],
        activeIndex: 1,
      },
      interaction: { kind: "keypad", answer: String(answerKm), unit: "km" },
      displayAnswer: `${answerKm} km`,
    };
  };

  const makeJssBestRate = (): GeneratedProblem => {
    const aHrs = rng.pick([2, 3] as const);
    const aSpd = rng.pick([40, 48, 54] as const);
    const aKm = aHrs * aSpd;
    const bHrs = rng.pick([3, 4] as const);
    const bSpd = aSpd + rng.pick([8, 12] as const);
    const bKm = bHrs * bSpd;
    const { options, correctId } = buildChoices(
      rng,
      { en: `Express BRT (${bSpd} km/h)`, pcm: `Express BRT (${bSpd} km/h)` },
      [
        { en: `Local Danfo (${aSpd} km/h)`, pcm: `Local Danfo (${aSpd} km/h)` },
        { en: `Both equal (${aSpd} km/h)`, pcm: `Two of dem equal` },
        { en: `Express BRT (${bSpd + 10} km/h)`, pcm: `Express BRT (${bSpd + 10} km/h)` },
      ],
    );
    return {
      instanceId: `mp-rate-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "mp-unit-rate",
      nerdcTag: "NERDC JSS Comparing Rates",
      topicLabel: { en: "Compare route speeds", pcm: "Compare bus rate" },
      prompt: {
        en: `Danfo goes ${aKm} km in ${aHrs} h. BRT goes ${bKm} km in ${bHrs} h. Which is faster?`,
        pcm: `Danfo run ${aKm} km in ${aHrs} h. BRT run ${bKm} km in ${bHrs} h. Which one fast pass?`,
      },
      hint: {
        en: `Compute unit speed km/h for each vehicle.`,
        pcm: `Find km for 1 hour for Danfo and BRT.`,
      },
      workingSteps: {
        en: [
          `Danfo = ${aKm} / ${aHrs} = ${aSpd} km/h.`,
          `BRT = ${bKm} / ${bHrs} = ${bSpd} km/h (${bSpd} > ${aSpd}).`,
        ],
        pcm: [
          `Danfo = ${aKm} / ${aHrs} = ${aSpd} km/h.`,
          `BRT = ${bKm} / ${bHrs} = ${bSpd} km/h.`,
        ],
      },
      rightReaction: {
        en: `Correct. ${bSpd} km/h beats ${aSpd} km/h per hour.`,
        pcm: `True talk! ${bSpd} km/h fast pass ${aSpd} km/h.`,
      },
      wrongReaction: {
        en: `Compare unit speed per hour, not raw distance alone.`,
        pcm: `Compare speed per 1 hour, no just full distance.`,
      },
      interaction: { kind: "choice", options, correctId },
      displayAnswer: `Express BRT (${bSpd} km/h)`,
    };
  };

  const makeSssGrad = (): GeneratedProblem => {
    const x1 = rng.int(-2, 2);
    const y1 = rng.int(-3, 3);
    const dx = rng.int(2, 4);
    const m = rng.pick([-3, -2, 2, 3, 4] as const);
    const x2 = x1 + dx;
    const y2 = y1 + m * dx;
    return {
      instanceId: `mp-grad-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "mp-coord-grad",
      nerdcTag: "NERDC SSS Coordinate Geometry — Gradient",
      topicLabel: { en: "Route gradient", pcm: "Coordinate gradient" },
      prompt: {
        en: `Park A(${x1}, ${y1}) connects straight to Park B(${x2}, ${y2}). Find gradient m.`,
        pcm: `Park A(${x1}, ${y1}) join straight line go B(${x2}, ${y2}). Find gradient m.`,
      },
      hint: {
        en: `Use m = (y₂ − y₁) / (x₂ − x₁). Keep signs accurate.`,
        pcm: `Do (y₂ − y₁) divide by (x₂ − x₁). Watch minus sign.`,
      },
      workingSteps: {
        en: [
          `y₂ − y₁ = ${y2} − (${y1}) = ${y2 - y1}.`,
          `x₂ − x₁ = ${x2} − (${x1}) = ${dx}. Gradient m = ${y2 - y1} / ${dx} = ${m}.`,
        ],
        pcm: [
          `y₂ − y₁ = ${y2} − (${y1}) = ${y2 - y1}.`,
          `x₂ − x₁ = ${dx}. So m = ${y2 - y1} / ${dx} = ${m}.`,
        ],
      },
      rightReaction: {
        en: `Exact gradient m = ${m}. Straight route plotted.`,
        pcm: `Gradient m = ${m} sharp. Map line confirm.`,
      },
      wrongReaction: {
        en: `Divide vertical rise by horizontal run: (y₂ − y₁)/(x₂ − x₁).`,
        pcm: `Divide top (y₂ − y₁) by bottom (x₂ − x₁).`,
      },
      diagram: { kind: "coord-grid", p1: [x1, y1], p2: [x2, y2] },
      interaction: {
        kind: "keypad",
        answer: String(m),
        allowNegative: true,
      },
      displayAnswer: String(m),
    };
  };

  const makeSssDist = (): GeneratedProblem => {
    const triples = [
      [3, 4, 5],
      [6, 8, 10],
      [5, 12, 13],
    ] as const;
    const [dx, dy, dist] = rng.pick(triples);
    const x1 = rng.int(-3, 2);
    const y1 = rng.int(-3, 2);
    const x2 = x1 + dx;
    const y2 = y1 + dy;
    return {
      instanceId: `mp-cdist-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "mp-coord-dist",
      nerdcTag: "NERDC SSS Distance Between Two Points",
      topicLabel: { en: "Coordinate distance", pcm: "Distance between parks" },
      prompt: {
        en: `Find straight distance between Depot (${x1}, ${y1}) and Park (${x2}, ${y2}).`,
        pcm: `Find straight distance between Depot (${x1}, ${y1}) and Park (${x2}, ${y2}).`,
      },
      hint: {
        en: `Compute √((x₂ − x₁)² + (y₂ − y₁)²).`,
        pcm: `Square Δx and Δy, add dem, take square root.`,
      },
      workingSteps: {
        en: [
          `Δx = ${dx}, Δy = ${dy}.`,
          `d = √(${dx}² + ${dy}²) = √(${dx * dx + dy * dy}) = ${dist}.`,
        ],
        pcm: [
          `Δx = ${dx}, Δy = ${dy}.`,
          `d = √(${dx}² + ${dy}²) = √${dx * dx + dy * dy} = ${dist}.`,
        ],
      },
      rightReaction: {
        en: `${dist} units exact. Pythagoras meets Lagos transit.`,
        pcm: `${dist} units correct! Exact coordinate distance.`,
      },
      wrongReaction: {
        en: `Square Δx and Δy, sum them, then take √.`,
        pcm: `Square Δx and Δy, join dem, then find square root.`,
      },
      diagram: { kind: "coord-grid", p1: [x1, y1], p2: [x2, y2] },
      interaction: { kind: "keypad", answer: String(dist), unit: "units" },
      displayAnswer: `${dist} units`,
    };
  };

  const bank: Record<ClassBand, Record<string, () => GeneratedProblem>> = {
    p1_3: { "mp-fare-tray": makeP1Fare, "mp-stops-km": makeP1Distance },
    p4_6: { "mp-time-min": makeP4Clock, "mp-speed-kmh": makeP4Speed },
    jss: { "mp-ratio-fuel": makeJssFuel, "mp-unit-rate": makeJssBestRate },
    sss: { "mp-coord-grad": makeSssGrad, "mp-coord-dist": makeSssDist },
  };

  const builders = bank[band];
  if (requestedTopicId && builders[requestedTopicId]) {
    return [builders[requestedTopicId]!()];
  }
  const fns = Object.values(builders);
  return Array.from({ length: 5 }, (_, idx) => fns[idx % fns.length]!());
}
