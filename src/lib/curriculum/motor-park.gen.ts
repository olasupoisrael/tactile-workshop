// src/lib/curriculum/motor-park.gen.ts
// Conductor Seyi — Motor Park: fares, clock intervals, unit conversion, speed,
// bearings, coordinate geometry, SUVAT kinematics & 2D vectors across P1-3 to SSS 1-3.

import type { ClassBand, SecondaryFocus } from "@/lib/progress-storage";
import { buildChoices, type GeneratedProblem, type MathTrack, type Rng } from "./types";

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

function padBearing(deg: number): string {
  const norm = ((deg % 360) + 360) % 360;
  return `${String(norm).padStart(3, "0")}°`;
}

export function generateMotorParkProblems(
  band: ClassBand,
  rng: Rng,
  requestedTopicId?: string,
  options?: { count?: number; secondaryFocus?: SecondaryFocus },
): GeneratedProblem[] {
  const hostId = "conductor-seyi";
  const worldId = "motor-park";
  let seq = 0;
  const nextId = (tag: string) => `${tag}-${rng.int(1000, 9999)}-${++seq}`;

  const makeP1Fare = (): GeneratedProblem => {
    const seats = rng.int(2, 4);
    const farePerSeat = rng.pick([100, 150, 200] as const);
    const total = seats * farePerSeat;
    const corridor = rng.pick(CORRIDORS);
    const rider = rng.pick([
      {
        en: `Big sister books ${seats} bus seats to ${corridor[2]} at ₦${farePerSeat} each. Build the total fare.`,
        pcm: `Big sister pay for ${seats} bus seat go ${corridor[2]} at ₦${farePerSeat} each. Arrange total.`,
      },
      {
        en: `School shuttle has ${seats} seats to ${corridor[2]} at ₦${farePerSeat} each. Build the total fare.`,
        pcm: `School shuttle get ${seats} seat go ${corridor[2]} at ₦${farePerSeat} each. Arrange total.`,
      },
      {
        en: `Uncle books ${seats} Keke seats to ${corridor[2]} at ₦${farePerSeat} each. Build the total fare.`,
        pcm: `Uncle pay for ${seats} Keke seat go ${corridor[2]} at ₦${farePerSeat} each. Arrange total.`,
      },
    ] as const);
    return {
      instanceId: nextId("mp-fare"),
      worldId,
      hostId,
      band,
      topicId: "mp-fare-tray",
      nerdcTag: "NERDC P1-3 Money & Addition",
      topicLabel: { en: "Trip ticket notes", pcm: "Trip money count" },
      prompt: rider,
      hint: {
        en: `Add ₦${farePerSeat} ${seats} times.`,
        pcm: `Add ₦${farePerSeat} join each other ${seats} times.`,
      },
      workingSteps: {
        en: [
          `1 ticket = ₦${farePerSeat}.`,
          `${seats} × ₦${farePerSeat} = ₦${total}.`,
        ],
        pcm: [
          `One ticket na ₦${farePerSeat}.`,
          `${seats} × ₦${farePerSeat} give ₦${total}.`,
        ],
      },
      rightReaction: {
        en: `₦${total} complete. Safe trip ahead!`,
        pcm: `₦${total} complete well. Safe journey!`,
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
    const { options: opts, correctId } = buildChoices(
      rng,
      { en: `${leg2} km`, pcm: `${leg2} km` },
      [
        { en: `${total + leg1} km`, pcm: `${total + leg1} km` },
        { en: `${total} km`, pcm: `${total} km` },
        { en: `${leg2 + 2} km`, pcm: `${leg2 + 2} km` },
        { en: `${Math.max(1, leg2 - 1)} km`, pcm: `${Math.max(1, leg2 - 1)} km` },
      ],
    );
    const ride = rng.pick([
      { en: "Mum's car", pcm: "Mummy car" },
      { en: "Dad's car", pcm: "Daddy car" },
      { en: "The school bus", pcm: "School bus" },
      { en: "A family cab", pcm: "Family cab" },
    ] as const);
    return {
      instanceId: nextId("mp-dist"),
      worldId,
      hostId,
      band,
      topicId: "mp-stops-km",
      nerdcTag: "NERDC P1-3 Whole Number Subtraction",
      topicLabel: { en: "Remaining stops", pcm: "Road wey remain" },
      prompt: {
        en: `${ride.en} is on a ${total} km trip. Drove ${leg1} km. How many km are left?`,
        pcm: `${ride.pcm} dey ${total} km road. E drive ${leg1} km. How many km remain?`,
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
        pcm: `Comot the one we don waka from full road.`,
      },
      diagram: {
        kind: "route-strip",
        stops: corridor,
        kmMarks: [`${leg1} km`, `? km`],
        activeIndex: 1,
      },
      interaction: { kind: "choice", options: opts, correctId },
      displayAnswer: `${leg2} km`,
    };
  };

  const makeP1ClockHalf = (): GeneratedProblem => {
    const corridor = rng.pick(CORRIDORS);
    const startH = rng.int(7, 10);
    const startM = rng.pick([0, 30] as const);
    const addMins = rng.pick([30, 90] as const);
    const startTotal = startH * 60 + startM;
    const endTotal = startTotal + addMins;
    const ans = formatClock(endTotal);
    const { options: opts, correctId } = buildChoices(
      rng,
      { en: ans, pcm: ans },
      [
        { en: formatClock(endTotal + 30), pcm: formatClock(endTotal + 30) },
        { en: formatClock(endTotal - 30), pcm: formatClock(endTotal - 30) },
        { en: formatClock(endTotal + 60), pcm: formatClock(endTotal + 60) },
        { en: formatClock(endTotal + 90), pcm: formatClock(endTotal + 90) },
      ],
    );
    const spanLabel = addMins === 30 ? "half hour" : "1 hour 30 min";
    const spanPcm = addMins === 30 ? "half hour" : "1 hour 30 min";
    const mode = rng.pick([
      { en: "The school bus", pcm: "School bus" },
      { en: "Parent's car", pcm: "Mummy car" },
      { en: "A family cab", pcm: "Family cab" },
    ] as const);
    return {
      instanceId: nextId("mp-chalf"),
      worldId,
      hostId,
      band,
      topicId: "mp-clock-half",
      nerdcTag: "NERDC P1-3 Telling Time (Hours & Half-Hours)",
      topicLabel: { en: "Half-hour trip clock", pcm: "Half-hour clock" },
      prompt: {
        en: `${mode.en} leaves at ${formatClock(startTotal)}. Trip is ${spanLabel}. What is the arrival time?`,
        pcm: `${mode.pcm} comot at ${formatClock(startTotal)}. Drive na ${spanPcm}. Wetin be the arrival time?`,
      },
      hint: {
        en: `Half hour equals 30 minutes on the clock.`,
        pcm: `Half hour na 30 minutes for clock.`,
      },
      workingSteps: {
        en: [
          `Start: ${formatClock(startTotal)}.`,
          `Add ${addMins} min -> ${ans}.`,
        ],
        pcm: [
          `Start time: ${formatClock(startTotal)}.`,
          `Add ${addMins} min -> ${ans}.`,
        ],
      },
      rightReaction: {
        en: `${ans} right on schedule!`,
        pcm: `${ans} sharp! You sabi time.`,
      },
      wrongReaction: {
        en: `Count 30 minutes forward for each half hour.`,
        pcm: `Count 30 minutes go front for half hour.`,
      },
      diagram: {
        kind: "route-strip",
        stops: corridor,
        kmMarks: [formatClock(startTotal), `+${addMins} min`],
        activeIndex: 1,
      },
      interaction: { kind: "choice", options: opts, correctId },
      displayAnswer: ans,
    };
  };

  const makeP1ChangeBus = (): GeneratedProblem => {
    const corridor = rng.pick(CORRIDORS);
    const paid = rng.pick([500, 1000] as const);
    const fare =
      paid === 500
        ? rng.pick([150, 200, 250, 300, 350] as const)
        : rng.pick([350, 450, 550, 650, 750] as const);
    const change = paid - fare;
    return {
      instanceId: nextId("mp-chbus"),
      worldId,
      hostId,
      band,
      topicId: "mp-change-bus",
      nerdcTag: "NERDC P1-3 Money & Change",
      topicLabel: { en: "Bus fare change", pcm: "Conductor change" },
      prompt: {
        en: `Fare is ₦${fare}. Passenger pays ₦${paid}. Type the change.`,
        pcm: `Fare na ₦${fare}. Passenger give ₦${paid}. Type change.`,
      },
      hint: {
        en: `Subtract ₦${fare} from ₦${paid}.`,
        pcm: `Comot ₦${fare} from ₦${paid}.`,
      },
      workingSteps: {
        en: [
          `Paid = ₦${paid}, Fare = ₦${fare}.`,
          `Change = ₦${paid} − ₦${fare} = ₦${change}.`,
        ],
        pcm: [
          `Money paid = ₦${paid}, Fare = ₦${fare}.`,
          `Change = ₦${paid} − ₦${fare} = ₦${change}.`,
        ],
      },
      rightReaction: {
        en: `₦${change} exact change. No hold-up at the park.`,
        pcm: `₦${change} balance sharp! No wahala.`,
      },
      wrongReaction: {
        en: `Check: ₦${fare} plus your change must make ₦${paid}.`,
        pcm: `Check am: ₦${fare} plus change must reach ₦${paid}.`,
      },
      diagram: {
        kind: "route-strip",
        stops: corridor,
        kmMarks: [`Fare ₦${fare}`, `Paid ₦${paid}`],
        activeIndex: 0,
      },
      interaction: { kind: "keypad", answer: String(change), unit: "₦" },
      displayAnswer: `₦${change}`,
    };
  };

  const makeP4Clock = (): GeneratedProblem => {
    const corridor = rng.pick(CORRIDORS);
    const startH = rng.int(7, 11);
    const startM = rng.pick([20, 25, 35, 40, 45] as const);
    const startTotal = startH * 60 + startM;
    const elapsedMins = rng.pick([25, 35, 40, 45, 50] as const);
    const endTotal = startTotal + elapsedMins;
    const crossHour = endTotal >= (startH + 1) * 60;
    const toHour = 60 - startM;
    const pastHour = endTotal - (startH + 1) * 60;
    const endM = endTotal % 60;
    const veh = rng.pick([
      { en: "A family car", pcm: "Family car" },
      { en: "A school bus", pcm: "School bus" },
      { en: "A city cab", pcm: "City cab" },
      { en: "An express bus", pcm: "Express bus" },
    ] as const);
    return {
      instanceId: nextId("mp-clock"),
      worldId,
      hostId,
      band,
      topicId: "mp-time-min",
      nerdcTag: "NERDC P4-6 Time & Elapsed Minutes",
      topicLabel: { en: "Elapsed trip minutes", pcm: "How many min trip" },
      prompt: {
        en: `${veh.en} leaves ${corridor[0]} at ${formatClock(startTotal)} and arrives at ${formatClock(endTotal)}. How many minutes did the trip take?`,
        pcm: `${veh.pcm} comot ${corridor[0]} at ${formatClock(startTotal)}, reach at ${formatClock(endTotal)}. How many minutes the trip take?`,
      },
      hint: crossHour
        ? {
          en: `Count minutes up to the next hour, then add remaining minutes.`,
          pcm: `Count min reach next hour first, add remaining min.`,
        }
        : {
          en: `Both times share hour ${startH}; subtract start minutes from arrival minutes.`,
          pcm: `Both time dey inside ${startH} hour; minus minutes only.`,
        },
      workingSteps: crossHour
        ? {
          en: [
            `From ${formatClock(startTotal)} to ${startH + 1}:00 = ${toHour} min.`,
            `Plus ${pastHour} min = ${elapsedMins} min total.`,
          ],
          pcm: [
            `${formatClock(startTotal)} to ${startH + 1}:00 na ${toHour} min.`,
            `Add ${pastHour} min = ${elapsedMins} min.`,
          ],
        }
        : {
          en: [
            `Both times are in hour ${startH}.`,
            `Elapsed = ${endM} − ${startM} = ${elapsedMins} min.`,
          ],
          pcm: [
            `Both time still dey inside ${startH} hour.`,
            `Elapsed = ${endM} − ${startM} = ${elapsedMins} min.`,
          ],
        },
      rightReaction: {
        en: `${elapsedMins} minutes timed to the dot.`,
        pcm: `${elapsedMins} minutes sharp! You sabi read clock.`,
      },
      wrongReaction: {
        en: `Remember 1 hour holds 60 minutes, not 100.`,
        pcm: `Remember say 1 hour na 60 minutes.`,
      },
      diagram: {
        kind: "route-strip",
        stops: corridor,
        kmMarks: [formatClock(startTotal), formatClock(endTotal)],
        activeIndex: 1,
      },
      interaction: { kind: "keypad", answer: String(elapsedMins), unit: "min" },
      displayAnswer: `${elapsedMins} min`,
    };
  };

  const makeP4Speed = (): GeneratedProblem => {
    const corridor = rng.pick(CORRIDORS);
    const hours = rng.int(2, 4);
    const speed = rng.pick([30, 40, 45, 50, 60] as const);
    const dist = speed * hours;
    const veh = rng.pick([
      { en: "A family car", pcm: "Family car" },
      { en: "A school bus", pcm: "School bus" },
      { en: "A ride-hail cab", pcm: "Bolt cab" },
      { en: "An express bus", pcm: "Express bus" },
    ] as const);
    return {
      instanceId: nextId("mp-speed"),
      worldId,
      hostId,
      band,
      topicId: "mp-speed-kmh",
      nerdcTag: "NERDC P4-6 Average Speed",
      topicLabel: { en: "Average road speed", pcm: "Road speed" },
      prompt: {
        en: `${veh.en} travels ${dist} km from ${corridor[0]} in ${hours} hours. Find the average speed in km/h.`,
        pcm: `${veh.pcm} run ${dist} km for ${hours} hours. Wetin be the average speed (km/h)?`,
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
        en: `Divide total kilometres by ${hours} hours.`,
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

  const makeP4KmMeters = (): GeneratedProblem => {
    const corridor = rng.pick(CORRIDORS);
    const km = rng.int(2, 8);
    const extraM = rng.pick([150, 250, 350, 500, 750] as const);
    const totalM = km * 1000 + extraM;
    return {
      instanceId: nextId("mp-kmm"),
      worldId,
      hostId,
      band,
      topicId: "mp-km-meters",
      nerdcTag: "NERDC P4-6 Length Conversion (km to m)",
      topicLabel: { en: "Kilometres to metres", pcm: "Convert km go metres" },
      prompt: {
        en: `Route from ${corridor[0]} to ${corridor[2]} is ${km} km ${extraM} m. Convert to metres.`,
        pcm: `Road from ${corridor[0]} go ${corridor[2]} na ${km} km ${extraM} m. Change go metres.`,
      },
      hint: {
        en: `1 km = 1000 m. Multiply ${km} by 1000, then add ${extraM}.`,
        pcm: `1 km na 1000 m. Times ${km} by 1000, add ${extraM}.`,
      },
      workingSteps: {
        en: [
          `${km} km = ${km} × 1000 = ${km * 1000} m.`,
          `Total = ${km * 1000} + ${extraM} = ${totalM} m.`,
        ],
        pcm: [
          `${km} km = ${km * 1000} m.`,
          `Total = ${km * 1000} + ${extraM} = ${totalM} m.`,
        ],
      },
      rightReaction: {
        en: `${totalM} m exact. Metric conversion clean.`,
        pcm: `${totalM} m confirm! Metric work neat.`,
      },
      wrongReaction: {
        en: `Remember 1 kilometre holds 1000 metres, not 100.`,
        pcm: `1 km hold 1000 metres, no be 100.`,
      },
      diagram: {
        kind: "route-strip",
        stops: corridor,
        kmMarks: [`${km} km`, `${extraM} m`],
        activeIndex: 2,
      },
      interaction: { kind: "keypad", answer: String(totalM), unit: "m" },
      displayAnswer: `${totalM} m`,
    };
  };

  const makeP4WaitTimetable = (): GeneratedProblem => {
    const corridor = rng.pick(CORRIDORS);
    const startH = rng.int(7, 9);
    const interval = rng.pick([15, 20, 30] as const);
    const busIdx = rng.int(2, 4);
    const busTime = startH * 60 + busIdx * interval;
    const wait = rng.pick([5, 8, 10, 12] as const);
    const arrTime = busTime - wait;
    const ans = formatClock(busTime);
    const { options: opts, correctId } = buildChoices(
      rng,
      { en: ans, pcm: ans },
      [
        { en: formatClock(busTime + interval), pcm: formatClock(busTime + interval) },
        { en: formatClock(busTime - interval), pcm: formatClock(busTime - interval) },
        { en: formatClock(arrTime + interval), pcm: formatClock(arrTime + interval) },
        { en: formatClock(busTime + 2 * interval), pcm: formatClock(busTime + 2 * interval) },
      ],
    );
    return {
      instanceId: nextId("mp-wait"),
      worldId,
      hostId,
      band,
      topicId: "mp-wait-prob",
      nerdcTag: "NERDC P4-6 Timetables & Intervals",
      topicLabel: { en: "BRT timetable slot", pcm: "Next BRT timetable" },
      prompt: {
        en: `A BRT bus leaves every ${interval} min from ${startH}:00. You arrive at ${formatClock(arrTime)}. At what time does the next bus leave?`,
        pcm: `BRT comot every ${interval} min from ${startH}:00. You reach park at ${formatClock(arrTime)}. Which time next bus go comot?`,
      },
      hint: {
        en: `Count ${interval}-minute steps from ${startH}:00 past ${formatClock(arrTime)}.`,
        pcm: `Count ${interval} min steps from ${startH}:00 pass ${formatClock(arrTime)}.`,
      },
      workingSteps: {
        en: [
          `Departures: ${startH}:00, ${formatClock(startH * 60 + interval)}, ...`,
          `First bus after ${formatClock(arrTime)} is ${ans}.`,
        ],
        pcm: [
          `Bus times: ${startH}:00, ${formatClock(startH * 60 + interval)}, ...`,
          `Next bus after ${formatClock(arrTime)} na ${ans}.`,
        ],
      },
      rightReaction: {
        en: `${ans} sharp. Only ${wait} min wait at the terminal.`,
        pcm: `${ans} sharp! Na only ${wait} min you go wait.`,
      },
      wrongReaction: {
        en: `Follow the fixed ${interval}-min timetable from ${startH}:00.`,
        pcm: `Follow ${interval}-min schedule from ${startH}:00.`,
      },
      diagram: {
        kind: "route-strip",
        stops: corridor,
        kmMarks: [`Every ${interval} min`, `At ${formatClock(arrTime)}`],
        activeIndex: 0,
      },
      interaction: { kind: "choice", options: opts, correctId },
      displayAnswer: ans,
    };
  };

  const makeJssFuel = (): GeneratedProblem => {
    const corridor = rng.pick(CORRIDORS);
    const kmPerLitre = rng.pick([8, 9, 10, 12] as const);
    const baseLitres = rng.int(3, 5);
    const targetLitres = baseLitres + rng.int(3, 6);
    const baseKm = kmPerLitre * baseLitres;
    const answerKm = kmPerLitre * targetLitres;
    const veh = rng.pick([
      { en: "A family SUV", pcm: "Family SUV" },
      { en: "A ride-hail car", pcm: "Cab motor" },
      { en: "A school bus", pcm: "School bus" },
      { en: "A danfo bus", pcm: "Danfo bus" },
    ] as const);
    return {
      instanceId: nextId("mp-fuel"),
      worldId,
      hostId,
      band,
      topicId: "mp-ratio-fuel",
      nerdcTag: "NERDC JSS Direct Proportion & Rates",
      topicLabel: { en: "Fuel proportion", pcm: "Fuel & road ratio" },
      prompt: {
        en: `${veh.en} burns ${baseLitres} L of fuel for ${baseKm} km. How far can it travel on ${targetLitres} L?`,
        pcm: `${veh.pcm} take ${baseLitres} L fuel go ${baseKm} km. How many km e fit travel with ${targetLitres} L?`,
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
    const pair = rng.pick([
      { a: "City Cab", b: "Express BRT" },
      { a: "Family Car", b: "Express Bus" },
      { a: "Local Danfo", b: "Express BRT" },
    ] as const);
    const aHrs = rng.pick([2, 3] as const);
    const aSpd = rng.pick([40, 48, 54] as const);
    const aKm = aHrs * aSpd;
    const bHrs = rng.pick([3, 4] as const);
    const aFaster = rng.int(0, 1) === 0;
    const delta = rng.pick([8, 12] as const);
    const bSpd = aFaster ? aSpd - delta : aSpd + delta;
    const bKm = bHrs * bSpd;
    const ansText = aFaster
      ? `${pair.a} (${aSpd} km/h)`
      : `${pair.b} (${bSpd} km/h)`;
    const loserText = aFaster
      ? `${pair.b} (${bSpd} km/h)`
      : `${pair.a} (${aSpd} km/h)`;
    const fastSpd = Math.max(aSpd, bSpd);
    const slowSpd = Math.min(aSpd, bSpd);
    const fakeFast = aFaster
      ? `${pair.a} (${aSpd + 10} km/h)`
      : `${pair.b} (${bSpd + 10} km/h)`;
    const { options: opts, correctId } = buildChoices(
      rng,
      { en: ansText, pcm: ansText },
      [
        { en: loserText, pcm: loserText },
        { en: `Both equal (${slowSpd} km/h)`, pcm: `Two of dem equal` },
        { en: fakeFast, pcm: fakeFast },
      ],
    );
    return {
      instanceId: nextId("mp-rate"),
      worldId,
      hostId,
      band,
      topicId: "mp-unit-rate",
      nerdcTag: "NERDC JSS Comparing Rates",
      topicLabel: { en: "Compare travel speeds", pcm: "Compare speed rate" },
      prompt: {
        en: `${pair.a} goes ${aKm} km in ${aHrs} h. ${pair.b} goes ${bKm} km in ${bHrs} h. Which is faster?`,
        pcm: `${pair.a} run ${aKm} km in ${aHrs} h. ${pair.b} run ${bKm} km in ${bHrs} h. Which one fast pass?`,
      },
      hint: {
        en: `Compute unit speed km/h for each vehicle.`,
        pcm: `Find km for 1 hour for ${pair.a} and ${pair.b}.`,
      },
      workingSteps: {
        en: [
          `${pair.a} = ${aKm} / ${aHrs} = ${aSpd} km/h.`,
          `${pair.b} = ${bKm} / ${bHrs} = ${bSpd} km/h (${fastSpd} > ${slowSpd}).`,
        ],
        pcm: [
          `${pair.a} = ${aKm} / ${aHrs} = ${aSpd} km/h.`,
          `${pair.b} = ${bKm} / ${bHrs} = ${bSpd} km/h.`,
        ],
      },
      rightReaction: {
        en: `Correct. ${fastSpd} km/h beats ${slowSpd} km/h per hour.`,
        pcm: `True talk! ${fastSpd} km/h fast pass ${slowSpd} km/h.`,
      },
      wrongReaction: {
        en: `Compare unit speed per hour, not raw distance alone.`,
        pcm: `Compare speed per 1 hour, no just full distance.`,
      },
      interaction: { kind: "choice", options: opts, correctId },
      displayAnswer: ansText,
    };
  };

  const makeJssBearing = (): GeneratedProblem => {
    const b = rng.pick([35, 48, 65, 72, 110, 125, 215, 235, 250, 295, 315] as const);
    const rev = b < 180 ? b + 180 : b - 180;
    const ans = padBearing(rev);
    const { options: opts, correctId } = buildChoices(
      rng,
      { en: ans, pcm: ans },
      [
        { en: padBearing(360 - b), pcm: padBearing(360 - b) },
        { en: padBearing((b + 90) % 360), pcm: padBearing((b + 90) % 360) },
        { en: padBearing((rev + 90) % 360), pcm: padBearing((rev + 90) % 360) },
        { en: padBearing((b + 60) % 360), pcm: padBearing((b + 60) % 360) },
        { en: padBearing((b + 120) % 360), pcm: padBearing((b + 120) % 360) },
      ],
    );
    const opLabel = b < 180 ? "add 180°" : "subtract 180°";
    const signSymbol = b < 180 ? "+" : "−";
    return {
      instanceId: nextId("mp-bear"),
      worldId,
      hostId,
      band,
      topicId: "mp-bearing-bus",
      nerdcTag: "NERDC JSS 3-Figure Bearings",
      topicLabel: { en: "Reverse 3-figure bearing", pcm: "Return bus bearing" },
      prompt: {
        en: `Bus drives from Park A to Park B on bearing ${padBearing(b)}. Find back-bearing from B to A.`,
        pcm: `Bus drive from A go B on bearing ${padBearing(b)}. Find return bearing from B go A.`,
      },
      hint: {
        en: `When forward bearing < 180°, add 180°; when >= 180°, subtract 180°.`,
        pcm: `If front bearing under 180°, add 180°; if pass 180°, minus 180°.`,
      },
      workingSteps: {
        en: [
          `Forward bearing = ${padBearing(b)} (${b < 180 ? "< 180°" : "≥ 180°"}).`,
          `Back-bearing = ${b}° ${signSymbol} 180° = ${ans}.`,
        ],
        pcm: [
          `Front bearing = ${padBearing(b)}.`,
          `Return bearing = ${b}° ${signSymbol} 180° = ${ans}.`,
        ],
      },
      rightReaction: {
        en: `${ans} locked on the compass. Return trip aligned.`,
        pcm: `${ans} confirm! Compass turn sharp.`,
      },
      wrongReaction: {
        en: `Reverse bearing flips direction by 180°: ${opLabel} from ${b}°.`,
        pcm: `Return bearing turn 180°: ${b < 180 ? "add 180° give" : "comot 180° from"} ${b}°.`,
      },
      diagram: {
        kind: "shape-measure",
        shape: "bearing",
        labels: ["N", padBearing(b)],
        angleArc: padBearing(b),
      },
      interaction: { kind: "choice", options: opts, correctId },
      displayAnswer: ans,
    };
  };

  const makeJssAvgSpeed = (): GeneratedProblem => {
    const corridor = rng.pick(CORRIDORS);
    const cases = [
      { t1: 2, t2: 3, avg: 48, d: 120 },
      { t1: 2, t2: 3, avg: 40, d: 100 },
      { t1: 2, t2: 4, avg: 50, d: 150 },
      { t1: 1, t2: 3, avg: 45, d: 90 },
      { t1: 3, t2: 5, avg: 50, d: 200 },
    ] as const;
    const c = rng.pick(cases);
    const totalD = 2 * c.d;
    const totalT = c.t1 + c.t2;
    return {
      instanceId: nextId("mp-avgs"),
      worldId,
      hostId,
      band,
      topicId: "mp-dist-time",
      nerdcTag: "NERDC JSS Return Trip Average Speed",
      topicLabel: { en: "Round-trip speed", pcm: "Go-come average speed" },
      prompt: {
        en: `A bus travels ${c.d} km out in ${c.t1} h and returns ${c.d} km in ${c.t2} h. What is its average speed for the round trip?`,
        pcm: `Bus go ${c.d} km in ${c.t1} h, return ${c.d} km in ${c.t2} h. Wetin be the average speed for full trip?`,
      },
      hint: {
        en: `Average speed = Total distance (${totalD} km) ÷ Total time (${totalT} h).`,
        pcm: `Divide full distance (${totalD} km) by full time (${totalT} h).`,
      },
      workingSteps: {
        en: [
          `Total distance = ${c.d} + ${c.d} = ${totalD} km. Total time = ${c.t1} + ${c.t2} = ${totalT} h.`,
          `Average speed = ${totalD} / ${totalT} = ${c.avg} km/h.`,
        ],
        pcm: [
          `Full distance = ${totalD} km, full time = ${totalT} h.`,
          `Average speed = ${totalD} / ${totalT} = ${c.avg} km/h.`,
        ],
      },
      rightReaction: {
        en: `${c.avg} km/h exact. Never average the two speeds directly.`,
        pcm: `${c.avg} km/h confirm! Total distance divide total time.`,
      },
      wrongReaction: {
        en: `Use total distance (${totalD} km) divided by total hours (${totalT} h).`,
        pcm: `Use total distance ${totalD} divide by total hours ${totalT}.`,
      },
      diagram: {
        kind: "route-strip",
        stops: corridor,
        kmMarks: [`Out ${c.d}km (${c.t1}h)`, `Back ${c.d}km (${c.t2}h)`],
        activeIndex: 2,
      },
      interaction: { kind: "keypad", answer: String(c.avg), unit: "km/h" },
      displayAnswer: `${c.avg} km/h`,
    };
  };

  const makeSssGrad = (): GeneratedProblem => {
    const x1 = rng.int(-2, 2);
    const y1 = rng.int(-3, 3);
    const dx = rng.pick([-1, 1] as const) * rng.int(2, 4);
    const m = rng.pick([-3, -2, 2, 3, 4] as const);
    const x2 = x1 + dx;
    const y2 = y1 + m * dx;
    return {
      instanceId: nextId("mp-grad"),
      worldId,
      hostId,
      band,
      track: "core",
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
    const [rawDx, rawDy, dist] = rng.pick(triples);
    const dx = rng.pick([-1, 1] as const) * rawDx;
    const dy = rng.pick([-1, 1] as const) * rawDy;
    const x1 = rng.int(-3, 3);
    const y1 = rng.int(-3, 3);
    const x2 = x1 + dx;
    const y2 = y1 + dy;
    return {
      instanceId: nextId("mp-cdist"),
      worldId,
      hostId,
      band,
      track: "core",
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
          `d = √((${dx})² + (${dy})²) = √(${dx * dx + dy * dy}) = ${dist}.`,
        ],
        pcm: [
          `Δx = ${dx}, Δy = ${dy}.`,
          `d = √((${dx})² + (${dy})²) = √${dx * dx + dy * dy} = ${dist}.`,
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

  const makeSssMidpointPerp = (): GeneratedProblem => {
    const mode = rng.int(0, 2);
    if (mode === 0) {
      const x1 = rng.int(-3, 3);
      const y1 = rng.int(-3, 3);
      const dx = 2 * rng.int(1, 3);
      const dy = 2 * rng.int(1, 3);
      const x2 = x1 + dx;
      let y2 = y1 + dy;
      if ((x1 + x2) / 2 === (y1 + y2) / 2) {
        y2 += 2;
      }
      const xm = (x1 + x2) / 2;
      const ym = (y1 + y2) / 2;
      const ans = `(${xm}, ${ym})`;
      const xSumExpr = x2 < 0 ? `${x1} − ${Math.abs(x2)}` : `${x1} + ${x2}`;
      const ySumExpr = y2 < 0 ? `${y1} − ${Math.abs(y2)}` : `${y1} + ${y2}`;
      const { options: opts, correctId } = buildChoices(
        rng,
        { en: ans, pcm: ans },
        [
          { en: `(${ym}, ${xm})`, pcm: `(${ym}, ${xm})` },
          { en: `(${xm + 1}, ${ym - 1})`, pcm: `(${xm + 1}, ${ym - 1})` },
          { en: `(${xm - 1}, ${ym + 1})`, pcm: `(${xm - 1}, ${ym + 1})` },
          { en: `(${xm + 2}, ${ym})`, pcm: `(${xm + 2}, ${ym})` },
        ],
      );
      return {
        instanceId: nextId("mp-mid"),
        worldId,
        hostId,
        band,
        track: "core",
        topicId: "mp-midpoint-line",
        nerdcTag: "NERDC SSS Midpoint & Perpendicular Lines",
        topicLabel: { en: "Midpoint & perp slope", pcm: "Midpoint & perp line" },
        prompt: {
          en: `Bus stop M sits halfway between A(${x1}, ${y1}) and B(${x2}, ${y2}). Find midpoint M.`,
          pcm: `Bus stop M dey exact middle of A(${x1}, ${y1}) and B(${x2}, ${y2}). Find M.`,
        },
        hint: {
          en: `Average the x-values and y-values: ((x₁+x₂)/2, (y₁+y₂)/2).`,
          pcm: `Add x₁+x₂ divide by 2, then y₁+y₂ divide by 2.`,
        },
        workingSteps: {
          en: [
            `x_M = (${xSumExpr}) / 2 = ${xm}.`,
            `y_M = (${ySumExpr}) / 2 = ${ym}. Midpoint = ${ans}.`,
          ],
          pcm: [
            `x_M = (${xSumExpr}) / 2 = ${xm}.`,
            `y_M = (${ySumExpr}) / 2 = ${ym}. M = ${ans}.`,
          ],
        },
        rightReaction: {
          en: `Midpoint ${ans} plotted halfway along the corridor.`,
          pcm: `Midpoint ${ans} sharp! Exact centre stop.`,
        },
        wrongReaction: {
          en: `Add coordinates then divide by 2; do not subtract them.`,
          pcm: `Add two points together divide by 2, no subtract.`,
        },
        diagram: { kind: "coord-grid", p1: [x1, y1], p2: [x2, y2] },
        interaction: { kind: "choice", options: opts, correctId },
        displayAnswer: ans,
      };
    }

    if (mode === 1) {
      const m1 = rng.pick([-3, -2, 2, 3, 4] as const);
      const dx = rng.pick([1, 2] as const);
      const dy = m1 * dx;
      const x1 = rng.int(-2, 1);
      const y1 = rng.int(-2, 2);
      const x2 = x1 + dx;
      const y2 = y1 + dy;
      const mPerpFrac = m1 > 0 ? `-1/${m1}` : `1/${Math.abs(m1)}`;
      const sameSignFrac = m1 > 0 ? `1/${m1}` : `-1/${Math.abs(m1)}`;
      const { options: opts, correctId } = buildChoices(
        rng,
        { en: mPerpFrac, pcm: mPerpFrac },
        [
          { en: sameSignFrac, pcm: sameSignFrac },
          { en: String(m1), pcm: String(m1) },
          { en: String(-m1), pcm: String(-m1) },
          { en: m1 > 0 ? `-1/${m1 + 1}` : `1/${Math.abs(m1) + 1}`, pcm: m1 > 0 ? `-1/${m1 + 1}` : `1/${Math.abs(m1) + 1}` },
        ],
      );
      return {
        instanceId: nextId("mp-perp"),
        worldId,
        hostId,
        band,
        track: "core",
        topicId: "mp-midpoint-line",
        nerdcTag: "NERDC SSS Midpoint & Perpendicular Lines",
        topicLabel: { en: "Midpoint & perp slope", pcm: "Midpoint & perp line" },
        prompt: {
          en: `Road AB runs from (${x1}, ${y1}) to (${x2}, ${y2}). Find perpendicular gradient.`,
          pcm: `Road AB from (${x1}, ${y1}) go (${x2}, ${y2}). Find perpendicular gradient.`,
        },
        hint: {
          en: `First find m₁ = Δy/Δx, then use m₁ × m₂ = −1.`,
          pcm: `Find gradient m₁ first, then turn am upside down and flip sign.`,
        },
        workingSteps: {
          en: [
            `m₁ = (${y2} − (${y1})) / (${x2} − (${x1})) = ${m1}.`,
            `Perpendicular m₂ = −1 / (${m1}) = ${mPerpFrac}.`,
          ],
          pcm: [
            `m₁ = ${dy} / ${dx} = ${m1}.`,
            `Flip and change sign: m₂ = ${mPerpFrac}.`,
          ],
        },
        rightReaction: {
          en: `Exact perpendicular slope ${mPerpFrac}. Two lines cross at 90°.`,
          pcm: `Sharp! ${mPerpFrac} correct, 90° junction set.`,
        },
        wrongReaction: {
          en: `Compute m₁ = ${m1}, then take negative reciprocal −1/m₁.`,
          pcm: `Find m₁ = ${m1} first, then do −1/m₁.`,
        },
        diagram: { kind: "coord-grid", p1: [x1, y1], p2: [x2, y2] },
        interaction: { kind: "choice", options: opts, correctId },
        displayAnswer: mPerpFrac,
      };
    }

    const mPerp = rng.pick([-3, -2, 2, 3, 4] as const);
    const k = rng.pick([1, 2] as const);
    const dx = Math.abs(mPerp) * k;
    const dy = mPerp > 0 ? -k : k;
    const x1 = rng.int(-2, 1);
    const y1 = rng.int(-2, 2);
    const x2 = x1 + dx;
    const y2 = y1 + dy;
    const mFrac = mPerp > 0 ? `-1/${mPerp}` : `1/${Math.abs(mPerp)}`;
    return {
      instanceId: nextId("mp-perp"),
      worldId,
      hostId,
      band,
      track: "core",
      topicId: "mp-midpoint-line",
      nerdcTag: "NERDC SSS Midpoint & Perpendicular Lines",
      topicLabel: { en: "Midpoint & perp slope", pcm: "Midpoint & perp line" },
      prompt: {
        en: `Road AB from (${x1}, ${y1}) to (${x2}, ${y2}) has gradient ${mFrac}. What is the gradient of a perpendicular road?`,
        pcm: `Road AB from (${x1}, ${y1}) to (${x2}, ${y2}) get gradient ${mFrac}. Wetin be the gradient of perpendicular road?`,
      },
      hint: {
        en: `Perpendicular gradients satisfy m₁ × m₂ = −1 (flip and negate).`,
        pcm: `Perpendicular line: m₁ × m₂ = −1 (turn fraction upside down, change sign).`,
      },
      workingSteps: {
        en: [
          `Gradient m₁ = (${dy}) / ${dx} = ${mFrac}.`,
          `Perpendicular m₂ = −1 / (${mFrac}) = ${mPerp}.`,
        ],
        pcm: [
          `m₁ = ${mFrac}.`,
          `Flip and negate: m₂ = ${mPerp}.`,
        ],
      },
      rightReaction: {
        en: `Exact 90° junction gradient m₂ = ${mPerp}.`,
        pcm: `90° cross road gradient ${mPerp} confirm!`,
      },
      wrongReaction: {
        en: `Flip ${mFrac} upside down AND flip the plus/minus sign.`,
        pcm: `Turn ${mFrac} upside down, change sign too.`,
      },
      diagram: { kind: "coord-grid", p1: [x1, y1], p2: [x2, y2] },
      interaction: { kind: "keypad", answer: String(mPerp), allowNegative: true },
      displayAnswer: String(mPerp),
    };
  };

  const makeSssKinematics = (): GeneratedProblem => {
    const mode = rng.int(0, 3);
    if (mode === 0) {
      const u = rng.pick([4, 6, 8, 10] as const);
      const a = rng.pick([2, 3, 4, 5] as const);
      const t = rng.pick([2, 3, 4, 5] as const);
      const ans = u + a * t;
      return {
        instanceId: nextId("mp-suvat"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "mp-kinematics-suvat",
        nerdcTag: "NERDC Further Maths — Kinematics (SUVAT)",
        topicLabel: { en: "SUVAT motion equations", pcm: "Further: SUVAT motion" },
        prompt: {
          en: `A bus starts at u = ${u} m/s with acceleration a = ${a} m/s². What is its velocity at ${t} s?`,
          pcm: `Bus start at u = ${u} m/s with acceleration a = ${a} m/s². Wetin be the velocity at ${t} s?`,
        },
        hint: {
          en: `Use v = u + at.`,
          pcm: `Use formula v = u + at.`,
        },
        workingSteps: {
          en: [
            `Formula: v = u + at.`,
            `v = ${u} + (${a} × ${t}) = ${u} + ${a * t} = ${ans} m/s.`,
          ],
          pcm: [
            `v = u + at.`,
            `v = ${u} + ${a * t} = ${ans} m/s.`,
          ],
        },
        rightReaction: {
          en: `${ans} m/s exact! Clean Further Maths kinematics.`,
          pcm: `${ans} m/s sharp! Further Maths kinematics confirm.`,
        },
        wrongReaction: {
          en: `Multiply a × t first, then add initial velocity u.`,
          pcm: `Times a by t first, then add u.`,
        },
        diagram: {
          kind: "route-strip",
          stops: ["Start", "Accelerate", "Target"],
          kmMarks: [`u=${u} m/s`, `a=${a} m/s², ${t}s`],
          activeIndex: 1,
        },
        interaction: { kind: "keypad", answer: String(ans), unit: "m/s" },
        displayAnswer: `${ans} m/s`,
      };
    }

    if (mode === 1) {
      const isBraking = rng.int(0, 1) === 0;
      const u = isBraking ? rng.pick([18, 22, 24, 28] as const) : rng.pick([4, 6, 8, 10] as const);
      const a = isBraking ? rng.pick([-4, -2] as const) : rng.pick([2, 4, 6] as const);
      const t = rng.pick([2, 3, 4] as const);
      const halfAt2 = 0.5 * a * t * t;
      const ans = u * t + halfAt2;
      return {
        instanceId: nextId("mp-suvat"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "mp-kinematics-suvat",
        nerdcTag: "NERDC Further Maths — Kinematics (SUVAT)",
        topicLabel: { en: "SUVAT motion equations", pcm: "Further: SUVAT motion" },
        prompt: {
          en: `A BRT bus travels at u = ${u} m/s with acceleration a = ${a} m/s² for ${t} s. Find the distance s covered.`,
          pcm: `BRT dey move at u = ${u} m/s with a = ${a} m/s² for ${t} s. Find the distance s wey e cover.`,
        },
        hint: {
          en: `Use s = ut + ½at², keeping the sign of a.`,
          pcm: `Use s = ut + ½at², follow plus or minus sign on a.`,
        },
        workingSteps: {
          en: [
            `ut = ${u} × ${t} = ${u * t}. ½at² = 0.5 × (${a}) × ${t * t} = ${halfAt2}.`,
            `s = ${u * t} + (${halfAt2}) = ${ans} m.`,
          ],
          pcm: [
            `ut = ${u * t}, ½at² = ${halfAt2}.`,
            `s = ${u * t} + (${halfAt2}) = ${ans} m.`,
          ],
        },
        rightReaction: {
          en: `${ans} m exact! Sign and ½at² handled cleanly.`,
          pcm: `${ans} m sharp! Sign and ½at² correct.`,
        },
        wrongReaction: {
          en: `Include the ½ factor and exact sign of a = ${a} in ½at².`,
          pcm: `Put ½ and follow sign of a = ${a} inside ½at².`,
        },
        diagram: {
          kind: "route-strip",
          stops: ["Start", isBraking ? "Braking" : "Boost", "Stop"],
          kmMarks: [`u=${u} m/s`, `a=${a} m/s², ${t}s`],
          activeIndex: 1,
        },
        interaction: { kind: "keypad", answer: String(ans), unit: "m" },
        displayAnswer: `${ans} m`,
      };
    }

    if (mode === 2) {
      // v^2 = u^2 + 2as (WAEC Paper 1 inverse distance problem)
      const u = rng.pick([4, 6, 8, 10] as const);
      const a = rng.pick([2, 4] as const);
      const t = rng.pick([3, 4, 5] as const);
      const v = u + a * t;
      const s = (v * v - u * u) / (2 * a);
      return {
        instanceId: nextId("mp-suvat"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "mp-kinematics-suvat",
        nerdcTag: "NERDC Further Maths — Kinematics (v² = u² + 2as)",
        topicLabel: { en: "SUVAT motion equations", pcm: "Further: SUVAT motion" },
        prompt: {
          en: `A bus accelerates from u = ${u} m/s to v = ${v} m/s at a = ${a} m/s². Find the distance s travelled.`,
          pcm: `Bus speed from u = ${u} m/s go v = ${v} m/s with a = ${a} m/s². Find the distance s.`,
        },
        hint: {
          en: `Eliminate time using v² = u² + 2as.`,
          pcm: `No time dey, so use v² = u² + 2as.`,
        },
        workingSteps: {
          en: [
            `v² − u² = ${v}² − ${u}² = ${v * v} − ${u * u} = ${v * v - u * u}.`,
            `s = ${v * v - u * u} / (2 × ${a}) = ${s} m.`,
          ],
          pcm: [
            `v² − u² = ${v * v - u * u}.`,
            `s = ${v * v - u * u} / ${2 * a} = ${s} m.`,
          ],
        },
        rightReaction: {
          en: `${s} m exact from v² = u² + 2as.`,
          pcm: `${s} m confirm! v² = u² + 2as sharp.`,
        },
        wrongReaction: {
          en: `Divide (v² − u²) by 2a, not just by a.`,
          pcm: `Divide (v² − u²) by 2a, no forget the 2.`,
        },
        diagram: {
          kind: "route-strip",
          stops: ["u", "a", "v"],
          kmMarks: [`u=${u} m/s -> v=${v} m/s`, `a=${a} m/s²`],
          activeIndex: 2,
        },
        interaction: { kind: "keypad", answer: String(s), unit: "m" },
        displayAnswer: `${s} m`,
      };
    }

    // Two-stage motion: accelerate from rest, then constant cruise speed
    const a1 = rng.pick([2, 4] as const);
    const t1 = rng.pick([3, 4, 5] as const);
    const t2 = rng.pick([4, 5, 6] as const);
    const vCruise = a1 * t1;
    const s1 = 0.5 * a1 * t1 * t1;
    const s2 = vCruise * t2;
    const totalS = s1 + s2;
    return {
      instanceId: nextId("mp-suvat"),
      worldId,
      hostId,
      band,
      track: "further",
      topicId: "mp-kinematics-suvat",
      nerdcTag: "NERDC Further Maths — Two-Stage Kinematics",
      topicLabel: { en: "SUVAT motion equations", pcm: "Further: SUVAT motion" },
      prompt: {
        en: `A bus starts from rest at a = ${a1} m/s² for ${t1} s, then cruises steadily for ${t2} s. Find the total distance.`,
        pcm: `Bus start from rest, accelerate ${a1} m/s² for ${t1} s, then run steady ${t2} s. Find the full distance.`,
      },
      hint: {
        en: `Find stage 1 distance and cruise speed v = at₁, then add stage 2 distance vt₂.`,
        pcm: `Find distance 1 plus v = at₁ first, then add cruise distance vt₂.`,
      },
      workingSteps: {
        en: [
          `Stage 1: v = ${a1}×${t1} = ${vCruise} m/s; s₁ = ½×${a1}×${t1}² = ${s1} m.`,
          `Stage 2: s₂ = ${vCruise}×${t2} = ${s2} m. Total = ${s1} + ${s2} = ${totalS} m.`,
        ],
        pcm: [
          `Stage 1: v = ${vCruise} m/s, s₁ = ${s1} m.`,
          `Stage 2: s₂ = ${vCruise}×${t2} = ${s2} m. Total = ${totalS} m.`,
        ],
      },
      rightReaction: {
        en: `${totalS} m across both stages! Real Paper 1 kinematics.`,
        pcm: `${totalS} m correct! Two-stage motion complete.`,
      },
      wrongReaction: {
        en: `Stage 2 uses constant speed v = ${vCruise} m/s (a = 0), not rest.`,
        pcm: `Stage 2 speed na v = ${vCruise} m/s steady, no be rest.`,
      },
      diagram: {
        kind: "route-strip",
        stops: ["Rest u=0", `Cruise v=${vCruise}`, "Stop"],
        kmMarks: [`a=${a1}, ${t1}s`, `steady ${t2}s`],
        activeIndex: 2,
      },
      interaction: { kind: "keypad", answer: String(totalS), unit: "m" },
      displayAnswer: `${totalS} m`,
    };
  };

  const makeSssVectors = (): GeneratedProblem => {
    const mode = rng.int(0, 3);
    if (mode === 0) {
      const ax = rng.pick([-3, -2, 2, 3, 4, 5] as const);
      const ay = rng.pick([-2, 1, 2, 3, 4] as const);
      const bx = rng.pick([1, 2, 3, 4] as const);
      const by = rng.pick([-3, -1, 2, 3] as const);
      const dot = ax * bx + ay * by;
      return {
        instanceId: nextId("mp-vdot"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "mp-vector-dot",
        nerdcTag: "NERDC Further Maths — 2D Vector Dot Product",
        topicLabel: { en: "2D vector & dot product", pcm: "Further: Vectors & a·b" },
        prompt: {
          en: `Given vectors a = (${ax}, ${ay}) and b = (${bx}, ${by}), find dot product a·b.`,
          pcm: `If vector a = (${ax}, ${ay}) and b = (${bx}, ${by}), find dot product a·b.`,
        },
        hint: {
          en: `Use a·b = aₓbₓ + a_yb_y.`,
          pcm: `Multiply x-parts, multiply y-parts, then add dem.`,
        },
        workingSteps: {
          en: [
            `aₓbₓ = (${ax})(${bx}) = ${ax * bx}; a_yb_y = (${ay})(${by}) = ${ay * by}.`,
            `a·b = ${ax * bx} + (${ay * by}) = ${dot}.`,
          ],
          pcm: [
            `x-part = ${ax * bx}, y-part = ${ay * by}.`,
            `a·b = ${ax * bx} + (${ay * by}) = ${dot}.`,
          ],
        },
        rightReaction: {
          en: `Scalar dot product a·b = ${dot}. Clean vector algebra.`,
          pcm: `Dot product ${dot} confirm! Vector work neat.`,
        },
        wrongReaction: {
          en: `Remember dot product outputs one number: aₓbₓ + a_yb_y.`,
          pcm: `Add (${ax}×${bx}) and (${ay}×${by}) together.`,
        },
        diagram: {
          kind: "vector-grid",
          vectors: [
            { label: "a", dx: ax, dy: ay, accent: "danfo" },
            { label: "b", dx: bx, dy: by, accent: "adire" },
          ],
        },
        interaction: { kind: "keypad", answer: String(dot), allowNegative: true },
        displayAnswer: String(dot),
      };
    }

    if (mode === 1) {
      const triples = [
        [3, 4, 5],
        [6, 8, 10],
        [5, 12, 13],
      ] as const;
      const [rx, ry, mag] = rng.pick(triples);
      const ax = rng.int(1, rx - 1);
      const bx = rx - ax;
      const ay = rng.int(1, ry - 1);
      const by = ry - ay;
      return {
        instanceId: nextId("mp-vmag"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "mp-vector-dot",
        nerdcTag: "NERDC Further Maths — Vector Resultant Magnitude",
        topicLabel: { en: "2D vector & dot product", pcm: "Further: Vectors & a·b" },
        prompt: {
          en: `Displacements a = (${ax}, ${ay}) and b = (${bx}, ${by}). Find magnitude |a + b|.`,
          pcm: `Vector a = (${ax}, ${ay}) and b = (${bx}, ${by}). Find magnitude |a + b|.`,
        },
        hint: {
          en: `Add components to get r = a + b, then compute √(rₓ² + r_y²).`,
          pcm: `Add x and y parts together first, then find square root of squares.`,
        },
        workingSteps: {
          en: [
            `Resultant a + b = (${ax}+${bx}, ${ay}+${by}) = (${rx}, ${ry}).`,
            `|a + b| = √(${rx}² + ${ry}²) = √${rx * rx + ry * ry} = ${mag}.`,
          ],
          pcm: [
            `a + b = (${rx}, ${ry}).`,
            `|a + b| = √(${rx}² + ${ry}²) = ${mag}.`,
          ],
        },
        rightReaction: {
          en: `Magnitude |a + b| = ${mag}. Resultant route locked.`,
          pcm: `Resultant ${mag} confirm! Vector sharp.`,
        },
        wrongReaction: {
          en: `Sum a + b component-by-component first, then apply Pythagoras.`,
          pcm: `Add x-parts together and y-parts together first, then square root.`,
        },
        diagram: {
          kind: "vector-grid",
          vectors: [
            { label: "a", dx: ax, dy: ay, accent: "danfo" },
            { label: "b", dx: bx, dy: by, accent: "leaf" },
          ],
        },
        interaction: { kind: "keypad", answer: String(mag), unit: "units" },
        displayAnswer: `${mag} units`,
      };
    }

    if (mode === 2) {
      // Dot product -> exact angle between vectors
      const angleCases = [
        { ax: 2, ay: 1, bx: 1, by: 3, deg: 45 },
        { ax: 3, ay: 1, bx: 2, by: -1, deg: 45 },
        { ax: 2, ay: 2, bx: 3, by: 0, deg: 45 },
        { ax: 3, ay: 2, bx: -2, by: 3, deg: 90 },
        { ax: 4, ay: -1, bx: 1, by: 4, deg: 90 },
        { ax: 2, ay: 1, bx: -3, by: 1, deg: 135 },
        { ax: 3, ay: 1, bx: -2, by: 1, deg: 135 },
        { ax: 2, ay: 2, bx: -3, by: 0, deg: 135 },
      ] as const;
      const c = rng.pick(angleCases);
      const dot = c.ax * c.bx + c.ay * c.by;
      const ans = `${c.deg}°`;
      const allAngles = ["30°", "45°", "60°", "90°", "120°", "135°"];
      const distractors = allAngles
        .filter((d) => d !== ans)
        .slice(0, 4)
        .map((d) => ({ en: d, pcm: d }));
      // Ensure supplementary angle 180 - deg is always among distractors for 45/135
      if (c.deg !== 90) {
        distractors[0] = { en: `${180 - c.deg}°`, pcm: `${180 - c.deg}°` };
      }
      const { options: opts, correctId } = buildChoices(
        rng,
        { en: ans, pcm: ans },
        distractors,
      );
      return {
        instanceId: nextId("mp-vang"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "mp-vector-dot",
        nerdcTag: "NERDC Further Maths — Angle Between Vectors",
        topicLabel: { en: "2D vector & dot product", pcm: "Further: Vectors & a·b" },
        prompt: {
          en: `Vectors a = (${c.ax}, ${c.ay}) and b = (${c.bx}, ${c.by}). Find the angle between a and b.`,
          pcm: `Vectors a = (${c.ax}, ${c.ay}) and b = (${c.bx}, ${c.by}). Find angle between dem.`,
        },
        hint: {
          en: `Compute cos θ = (a·b) / (|a| |b|) using exact dot product and magnitudes.`,
          pcm: `Use cos θ = (a·b) / (|a| × |b|) find exact angle.`,
        },
        workingSteps: {
          en: [
            `a·b = (${c.ax})(${c.bx}) + (${c.ay})(${c.by}) = ${dot}.`,
            `cos θ = ${dot} / (√${c.ax * c.ax + c.ay * c.ay}·√${c.bx * c.bx + c.by * c.by}) => θ = ${ans}.`,
          ],
          pcm: [
            `Dot product a·b = ${dot}.`,
            `cos θ give θ = ${ans}.`,
          ],
        },
        rightReaction: {
          en: `Angle ${ans} exact via cosine dot-product formula.`,
          pcm: `${ans} confirm! Dot-product angle sharp.`,
        },
        wrongReaction: {
          en: `Check the sign of a·b = ${dot}: positive gives acute, 0 gives 90°, negative gives obtuse.`,
          pcm: `Watch sign of a·b = ${dot}: plus na acute, 0 na 90°, minus na obtuse.`,
        },
        diagram: {
          kind: "vector-grid",
          vectors: [
            { label: "a", dx: c.ax, dy: c.ay, accent: "danfo" },
            { label: "b", dx: c.bx, dy: c.by, accent: "adire" },
          ],
        },
        interaction: { kind: "choice", options: opts, correctId },
        displayAnswer: ans,
      };
    }

    // Perpendicular vectors unknown k
    const a1 = rng.pick([-3, -2, 2, 3] as const);
    const mult = rng.pick([1, 2] as const);
    const p = rng.pick([-4, -3, -2, 2, 3, 4] as const);
    const q = a1;
    const r = a1 * mult;
    const kAns = -p * mult;
    return {
      instanceId: nextId("mp-vperp"),
      worldId,
      hostId,
      band,
      track: "further",
      topicId: "mp-vector-dot",
      nerdcTag: "NERDC Further Maths — Orthogonal Vectors",
      topicLabel: { en: "2D vector & dot product", pcm: "Further: Vectors & a·b" },
      prompt: {
        en: `Vectors a = (${p}, ${q}) and b = (${r}, k) are perpendicular (a ⊥ b). Find k.`,
        pcm: `Vector a = (${p}, ${q}) and b = (${r}, k) meet at 90° (a ⊥ b). Find k.`,
      },
      hint: {
        en: `Perpendicular vectors satisfy a·b = 0.`,
        pcm: `For 90° vectors, dot product a·b must equal 0.`,
      },
      workingSteps: {
        en: [
          `Set a·b = (${p})(${r}) + (${q})k = 0.`,
          `${p * r} + (${q})k = 0 => k = ${kAns}.`,
        ],
        pcm: [
          `Set (${p})(${r}) + (${q})k = 0.`,
          `Solve: k = ${kAns}.`,
        ],
      },
      rightReaction: {
        en: `k = ${kAns} makes a·b = 0, so a ⊥ b.`,
        pcm: `k = ${kAns} sharp! Dot product na 0.`,
      },
      wrongReaction: {
        en: `Solve ${p * r} + (${q})k = 0 carefully with signs.`,
        pcm: `Solve ${p * r} + (${q})k = 0, watch minus sign.`,
      },
      interaction: { kind: "keypad", answer: String(kAns), allowNegative: true },
      displayAnswer: String(kAns),
    };
  };

  const makeP4QuantApt = (): GeneratedProblem => {
    const mode = rng.int(0, 1);
    if (mode === 0) {
      const younger = rng.int(7, 13);
      const gap = rng.pick([4, 6, 8] as const);
      const older = younger + gap;
      const sum = older + younger;
      return {
        instanceId: nextId("mp-qage"),
        worldId,
        hostId,
        band,
        topicId: "mp-quant-apt",
        nerdcTag: "NERDC P4-6 / Common Entrance / SAT — Age Word Problems",
        topicLabel: { en: "Quantitative & age puzzles", pcm: "Age & number puzzle" },
        prompt: {
          en: `Seyi is ${gap} years older than Tobi. Together their ages add up to ${sum} years. How old is Seyi?`,
          pcm: `Seyi senior Tobi by ${gap} years. Dem two age join na ${sum} years. How old Seyi be?`,
        },
        hint: {
          en: `Add the sum and difference (${sum} + ${gap}), then divide by 2 to find the older age.`,
          pcm: `Add ${sum} plus ${gap}, then divide by 2 find Seyi age.`,
        },
        workingSteps: {
          en: [
            `2 × (Seyi's age) = ${sum} + ${gap} = ${sum + gap}.`,
            `Seyi's age = ${sum + gap} ÷ 2 = ${older} years.`,
          ],
          pcm: [
            `2 × Seyi age = ${sum} + ${gap} = ${sum + gap}.`,
            `Seyi age = ${sum + gap} ÷ 2 = ${older} years.`,
          ],
        },
        rightReaction: {
          en: `${older} years old! Check: ${older} + ${younger} = ${sum}.`,
          pcm: `${older} years sharp! ${older} + ${younger} = ${sum}.`,
        },
        wrongReaction: {
          en: `Do not just divide ${sum} by 2; account for the ${gap}-year gap so their sum is ${sum}.`,
          pcm: `Add ${sum} + ${gap} first before you divide by 2.`,
        },
        interaction: { kind: "keypad", answer: String(older), unit: "years" },
        displayAnswer: `${older} years`,
      };
    }

    const c = rng.pick([3, 5, 7] as const);
    const p = rng.int(3, 6);
    const q = rng.int(4, 6);
    const ans = p * q + c;
    return {
      instanceId: nextId("mp-qrule"),
      worldId,
      hostId,
      band,
      topicId: "mp-quant-apt",
      nerdcTag: "NERDC P4-6 / Common Entrance — Quantitative Reasoning",
      topicLabel: { en: "Quantitative & age puzzles", pcm: "Age & number puzzle" },
      prompt: {
        en: `Pattern rule: (2 # 3) = ${6 + c} and (4 # 2) = ${8 + c}. Using the same rule, find (${p} # ${q}).`,
        pcm: `Number rule: (2 # 3) = ${6 + c} and (4 # 2) = ${8 + c}. Use same rule find (${p} # ${q}).`,
      },
      hint: {
        en: `Compare 2 × 3 = 6 with ${6 + c}, and 4 × 2 = 8 with ${8 + c}. Multiply, then add ${c}.`,
        pcm: `Multiply the two numbers first, then add ${c}.`,
      },
      workingSteps: {
        en: [
          `Rule is (a # b) = (a × b) + ${c}.`,
          `(${p} # ${q}) = (${p} × ${q}) + ${c} = ${p * q} + ${c} = ${ans}.`,
        ],
        pcm: [
          `Rule: multiply then add ${c}.`,
          `(${p} × ${q}) + ${c} = ${ans}.`,
        ],
      },
      rightReaction: {
        en: `${ans} exact! Common Entrance quantitative rule decoded.`,
        pcm: `${ans} confirm! Quantitative pattern clear.`,
      },
      wrongReaction: {
        en: `Test your rule on BOTH examples: (2 × 3) + ${c} = ${6 + c} and (4 × 2) + ${c} = ${8 + c}.`,
        pcm: `Test rule on both samples: multiply first, then add ${c}.`,
      },
      interaction: { kind: "keypad", answer: String(ans) },
      displayAnswer: String(ans),
    };
  };

  const bank: Record<ClassBand, Record<string, () => GeneratedProblem>> = {
    p1_3: {
      "mp-fare-tray": makeP1Fare,
      "mp-stops-km": makeP1Distance,
      "mp-clock-half": makeP1ClockHalf,
      "mp-change-bus": makeP1ChangeBus,
    },
    p4_6: {
      "mp-time-min": makeP4Clock,
      "mp-speed-kmh": makeP4Speed,
      "mp-km-meters": makeP4KmMeters,
      "mp-wait-prob": makeP4WaitTimetable,
      "mp-quant-apt": makeP4QuantApt,
    },
    jss: {
      "mp-ratio-fuel": makeJssFuel,
      "mp-unit-rate": makeJssBestRate,
      "mp-bearing-bus": makeJssBearing,
      "mp-dist-time": makeJssAvgSpeed,
    },
    sss: {
      "mp-coord-grad": makeSssGrad,
      "mp-coord-dist": makeSssDist,
      "mp-midpoint-line": makeSssMidpointPerp,
      "mp-kinematics-suvat": makeSssKinematics,
      "mp-vector-dot": makeSssVectors,
    },
  };

  const sssTracks: Record<string, MathTrack> = {
    "mp-coord-grad": "core",
    "mp-coord-dist": "core",
    "mp-midpoint-line": "core",
    "mp-kinematics-suvat": "further",
    "mp-vector-dot": "further",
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
