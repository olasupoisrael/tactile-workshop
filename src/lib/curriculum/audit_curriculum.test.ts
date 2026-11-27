// src/lib/curriculum/audit_curriculum.test.ts
// Exhaustive brute-force correctness, UI-contract, and pedagogical audit
// across every procedural topic (300 seeds per topic) and Exam Hall sessions.

import { describe, expect, it } from "vitest";
import {
  CLASS_BANDS,
  CLASS_BAND_META,
  type ClassBand,
} from "@/lib/progress-storage";
import {
  CURRICULUM_WORLDS,
  checkProblemAnswer,
  generateVariantForProblem,
  generateWorldSession,
  type GeneratedProblem,
} from "./index";

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);
const BANNED_RE = /\b(welcome|great job|awesome|good job|nice work|click here)\b/i;
const EMOJI_RE = /\p{Extended_Pictographic}/u;

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

function canPayInNotes(target: number, denoms: readonly number[], maxNotes = 12): boolean {
  if (target <= 0) return false;
  const g = denoms.reduce((acc, d) => gcd(acc, d), denoms[0]!);
  if (target % g !== 0) return false;
  // BFS for minimum number of notes to make target
  const minCoins = new Map<number, number>([[0, 0]]);
  const queue = [0];
  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head]!;
    const steps = minCoins.get(cur)!;
    if (cur === target) return steps <= maxNotes;
    if (steps >= maxNotes) continue;
    for (const d of denoms) {
      const nxt = cur + d;
      if (nxt <= target && !minCoins.has(nxt)) {
        minCoins.set(nxt, steps + 1);
        queue.push(nxt);
      }
    }
  }
  return false;
}

function evalChoiceNumeric(raw: string): number | null {
  const s = raw.trim().replace(/₦|,/g, "");
  // Single surd like 5√3 or 2√2 or √39
  const surdMatch = s.match(/^(-?\d+)?√(\d+)$/);
  if (surdMatch) {
    const k = surdMatch[1] ? Number(surdMatch[1]) : 1;
    const n = Number(surdMatch[2]);
    return k * Math.sqrt(n);
  }
  // Binomial surd like 6 + 2√2 or 7 - 4√3
  const binSurd = s.match(/^(-?\d+)\s*([+-−])\s*(\d+)?√(\d+)$/);
  if (binSurd) {
    const a = Number(binSurd[1]);
    const sign = binSurd[2] === "+" ? 1 : -1;
    const k = binSurd[3] ? Number(binSurd[3]) : 1;
    const n = Number(binSurd[4]);
    return a + sign * k * Math.sqrt(n);
  }
  // Simple fraction a/b
  const fracMatch = s.match(/^(-?\d+)\s*\/\s*(-?\d+)$/);
  if (fracMatch) {
    const num = Number(fracMatch[1]);
    const den = Number(fracMatch[2]);
    return den === 0 ? null : num / den;
  }
  // Number with optional unit (km, m, deg, %)
  const numUnit = s.match(/^(-?\d+(?:\.\d+)?)\s*(?:km|m|%|°|kits|pack|steel rods|iron rod)?$/i);
  if (numUnit) {
    return Number(numUnit[1]);
  }
  return null;
}

function getAllNums(text: string): number[] {
  const cleaned = text.replace(/,/g, "").replace(/−/g, "-");
  const matches = cleaned.match(/-?\d+(?:\.\d+)?/g);
  return matches ? matches.map(Number) : [];
}

function assertTrue(cond: boolean, msg: string): void {
  if (!cond) {
    throw new Error(msg);
  }
}

function assertUiContracts(problem: GeneratedProblem, band: ClassBand) {
  const cap = CLASS_BAND_META[band].maxWords;

  for (const lang of ["en", "pcm"] as const) {
    const lines = [
      problem.prompt[lang],
      problem.hint[lang],
      problem.rightReaction[lang],
      problem.wrongReaction[lang],
      ...problem.workingSteps[lang],
    ];
    for (const line of lines) {
      assertTrue(line.trim().length > 0, `Empty line in ${problem.topicId}`);
      assertTrue(!BANNED_RE.test(line), `Banned copy in ${problem.topicId}: "${line}"`);
      assertTrue(!EMOJI_RE.test(line), `Emoji in ${problem.topicId}: "${line}"`);
      assertTrue(
        wordCount(line) <= cap,
        `[${problem.worldId}/${band}/${problem.topicId}/${lang}] exceeded ${cap} words: "${line}"`,
      );
    }

    // Working steps must not have negative time jumps like "Plus -15 min" or "1 hour half"
    for (const step of problem.workingSteps[lang]) {
      assertTrue(
        !/Plus\s+-\d+\s+min/i.test(step),
        `Negative minute artifact in ${problem.topicId}: "${step}"`,
      );
      assertTrue(
        !/\+\s+-\d+/.test(step),
        `Double sign artifact in ${problem.topicId}: "${step}"`,
      );
    }
    assertTrue(
      !/1 hour half/i.test(problem.prompt[lang]),
      `Unclear phrasing in ${problem.topicId}: "${problem.prompt[lang]}"`,
    );
  }

  assertTrue(problem.displayAnswer.trim().length > 0, `Empty displayAnswer in ${problem.topicId}`);

  const inter = problem.interaction;
  switch (inter.kind) {
    case "naira-tray": {
      assertTrue(inter.targetNaira > 0, `Invalid targetNaira in ${problem.topicId}`);
      assertTrue(
        canPayInNotes(inter.targetNaira, inter.denominations, 12),
        `Cannot build ₦${inter.targetNaira} in <=12 notes for ${problem.topicId}`,
      );
      assertTrue(checkProblemAnswer(problem, inter.targetNaira), `naira-tray check failed in ${problem.topicId}`);
      assertTrue(!checkProblemAnswer(problem, inter.targetNaira + 50), `naira-tray wrong check failed in ${problem.topicId}`);
      break;
    }
    case "fraction-tray": {
      assertTrue(inter.targetShaded >= 1 && inter.targetShaded < inter.totalCells, `fraction-tray bounds in ${problem.topicId}`);
      assertTrue(inter.totalCells % inter.columns === 0, `fraction-tray columns in ${problem.topicId}`);
      assertTrue(checkProblemAnswer(problem, inter.targetShaded), `fraction-tray check in ${problem.topicId}`);
      assertTrue(!checkProblemAnswer(problem, inter.targetShaded === 1 ? 2 : 1), `fraction-tray wrong check in ${problem.topicId}`);
      break;
    }
    case "balance-scale": {
      assertTrue(inter.coeffLeft * inter.answer + inter.fixedLeft === inter.fixedRight, `balance-scale eq in ${problem.topicId}`);
      assertTrue(inter.answer >= inter.minGuess && inter.answer <= inter.maxGuess, `balance-scale bounds in ${problem.topicId}`);
      assertTrue(inter.startGuess !== inter.answer, `balance-scale startGuess in ${problem.topicId}`);
      assertTrue((inter.answer - inter.minGuess) % inter.step === 0, `balance-scale step in ${problem.topicId}`);
      assertTrue((inter.startGuess - inter.minGuess) % inter.step === 0, `balance-scale start step in ${problem.topicId}`);
      assertTrue(checkProblemAnswer(problem, inter.answer), `balance-scale check in ${problem.topicId}`);
      assertTrue(!checkProblemAnswer(problem, inter.startGuess), `balance-scale wrong check in ${problem.topicId}`);
      break;
    }
    case "binary-switches": {
      const maxSum = inter.bits.reduce((a, b) => a + b, 0);
      assertTrue(inter.targetDecimal >= 1 && inter.targetDecimal <= maxSum, `binary-switches bounds in ${problem.topicId}`);
      assertTrue(checkProblemAnswer(problem, inter.targetDecimal), `binary-switches check in ${problem.topicId}`);
      assertTrue(!checkProblemAnswer(problem, inter.targetDecimal === 1 ? 2 : 1), `binary-switches wrong check in ${problem.topicId}`);
      break;
    }
    case "keypad": {
      const ans = inter.answer.trim();
      assertTrue(ans.length > 0 && ans.length <= 12, `keypad length in ${problem.topicId}`);
      if (ans.includes("-")) {
        assertTrue(Boolean(inter.allowNegative), `Negative keypad answer "${ans}" missing allowNegative on ${problem.topicId}`);
        assertTrue(!/[./]/.test(ans), `Negative answer "${ans}" cannot include decimal/fraction`);
      } else if (ans.includes(".")) {
        assertTrue(Boolean(inter.allowDecimal), `Decimal keypad answer "${ans}" missing allowDecimal on ${problem.topicId}`);
        assertTrue(inter.allowNegative !== true, `allowNegative hides '.' key on ${problem.topicId}`);
        assertTrue(!ans.includes("/"), `Decimal answer "${ans}" has '/' on ${problem.topicId}`);
      } else if (ans.includes("/")) {
        assertTrue(Boolean(inter.allowFraction), `Fraction keypad answer "${ans}" missing allowFraction on ${problem.topicId}`);
        assertTrue(inter.allowNegative !== true, `allowNegative hides '/' key on ${problem.topicId}`);
        assertTrue(inter.allowDecimal !== true, `allowDecimal hides '/' key on ${problem.topicId}`);
        const [numStr, denStr] = ans.split("/");
        assertTrue(Number(denStr) > 0 && Number.isFinite(Number(numStr)), `Fraction "${ans}" invalid on ${problem.topicId}`);
      } else {
        assertTrue(/^\d+$/.test(ans), `Keypad answer "${ans}" on ${problem.topicId} must be digits`);
      }
      assertTrue(checkProblemAnswer(problem, ans), `keypad check failed on ${problem.topicId}`);
      assertTrue(!checkProblemAnswer(problem, "-99999"), `keypad wrong check failed on ${problem.topicId}`);
      break;
    }
    case "choice": {
      assertTrue(
        inter.options.length === 4,
        `${problem.topicId} choices: ${inter.options.map((o) => o.text.en).join(" | ")}`,
      );
      const enSet = new Set(inter.options.map((o) => o.text.en.trim().toLowerCase()));
      const pcmSet = new Set(inter.options.map((o) => o.text.pcm.trim().toLowerCase()));
      assertTrue(enSet.size === 4, `Duplicate EN option in ${problem.topicId}`);
      assertTrue(pcmSet.size === 4, `Duplicate PCM option in ${problem.topicId}`);
      const correctOpt = inter.options.find((o) => o.id === inter.correctId);
      assertTrue(Boolean(correctOpt), `Missing correct option in ${problem.topicId}`);
      assertTrue(checkProblemAnswer(problem, inter.correctId), `choice check in ${problem.topicId}`);
      for (const opt of inter.options) {
        if (opt.id !== inter.correctId) {
          assertTrue(!checkProblemAnswer(problem, opt.id), `choice distractor check in ${problem.topicId}`);
        }
      }
      const numericVals = inter.options.map((o) => evalChoiceNumeric(o.text.en));
      if (numericVals.every((v) => v !== null)) {
        for (let i = 0; i < numericVals.length; i++) {
          for (let j = i + 1; j < numericVals.length; j++) {
            assertTrue(
              Math.abs(numericVals[i]! - numericVals[j]!) > 1e-6,
              `Equivalent numeric choices in ${problem.topicId}: "${inter.options[i]!.text.en}" vs "${inter.options[j]!.text.en}"`,
            );
          }
        }
      }
      break;
    }
  }

  // Diagram geometry/physics sanity checks
  if (problem.diagram) {
    const d = problem.diagram;
    if (d.kind === "shape-measure") {
      if (d.shape === "right-triangle" && d.angleArc) {
        const deg = parseFloat(d.angleArc);
        assertTrue(
          deg < 90,
          `Right triangle diagram cannot have non-acute angleArc ${d.angleArc} in ${problem.topicId}`,
        );
      }
      if (d.shape === "bearing") {
        const m = (d.angleArc ?? d.labels[0] ?? "").match(/\d+/);
        assertTrue(m !== null, `Missing bearing angle in ${problem.topicId}`);
        const deg = Number(m![0]);
        assertTrue(deg > 0 && deg < 360, `Bearing angle out of range in ${problem.topicId}`);
      }
      if (d.shape === "angle-line") {
        const leftMatch = d.labels[0]?.match(/^(\d+)°$/);
        const rightMatch = d.labels[1]?.match(/^(\d+)°$/);
        if (leftMatch) {
          assertTrue(Number(leftMatch[1]) > 90, `Acute angle placed on obtuse left arc in ${problem.topicId}`);
        }
        if (rightMatch) {
          assertTrue(Number(rightMatch[1]) < 90, `Obtuse angle placed on acute right arc in ${problem.topicId}`);
        }
      }
    }
    if (d.kind === "force-diagram") {
      if (d.leftForce) {
        assertTrue(!/m\/s(?!²)|\bs\b/i.test(d.leftForce), `Non-force scalar on leftForce in ${problem.topicId}`);
      }
      if (d.rightForce) {
        assertTrue(!/m\/s(?!²)|\bs\b/i.test(d.rightForce), `Non-force scalar on rightForce in ${problem.topicId}`);
      }
    }
    if (d.kind === "calculus-curve") {
      assertTrue(d.xEnd > d.xStart, `calculus-curve bounds in ${problem.topicId}`);
      if (d.highlightX !== undefined) {
        assertTrue(d.highlightX >= d.xStart && d.highlightX <= d.xEnd, `calculus-curve highlightX in ${problem.topicId}`);
      }
    }
  }
}

// Independent mathematical oracle verifying prompt -> answer from scratch
function verifyTopicMath(p: GeneratedProblem) {
  const prompt = p.prompt.en;

  switch (p.topicId) {
    // ---------------- MOTOR PARK ----------------
    case "mp-fare-tray": {
      const m = prompt.match(/(\d+)\s+(?:\w+\s+)?seats.*₦(\d+)/);
      expect(m).not.toBeNull();
      const expected = Number(m![1]) * Number(m![2]);
      expect(p.interaction.kind).toBe("naira-tray");
      if (p.interaction.kind === "naira-tray") {
        expect(p.interaction.targetNaira).toBe(expected);
      }
      break;
    }
    case "mp-stops-km": {
      const m = prompt.match(/(\d+)\s+km trip\.\s+Drove\s+(\d+)\s+km/);
      expect(m).not.toBeNull();
      const expected = `${Number(m![1]) - Number(m![2])} km`;
      expect(p.displayAnswer).toBe(expected);
      break;
    }
    case "mp-clock-half": {
      const m = prompt.match(/at\s+(\d+):(\d+)\.\s+Trip is\s+(half hour|1 hour 30 min)/);
      expect(m).not.toBeNull();
      const start = Number(m![1]) * 60 + Number(m![2]);
      const add = m![3] === "half hour" ? 30 : 90;
      const end = start + add;
      const expected = `${Math.floor(end / 60)}:${String(end % 60).padStart(2, "0")}`;
      expect(p.displayAnswer).toBe(expected);
      break;
    }
    case "mp-change-bus": {
      const m = prompt.match(/Fare is ₦(\d+)\.\s+Passenger pays ₦(\d+)/);
      expect(m).not.toBeNull();
      const expected = Number(m![2]) - Number(m![1]);
      expect(checkProblemAnswer(p, String(expected))).toBe(true);
      break;
    }
    case "mp-time-min": {
      const m = prompt.match(/at\s+(\d+):(\d+)\s+and arrives at\s+(\d+):(\d+)/);
      expect(m).not.toBeNull();
      const t1 = Number(m![1]) * 60 + Number(m![2]);
      const t2 = Number(m![3]) * 60 + Number(m![4]);
      expect(t2).toBeGreaterThan(t1);
      expect(checkProblemAnswer(p, String(t2 - t1))).toBe(true);
      break;
    }
    case "mp-speed-kmh": {
      const m = prompt.match(/(\d+)\s+km.*in\s+(\d+)\s+hours/);
      expect(m).not.toBeNull();
      const spd = Number(m![1]) / Number(m![2]);
      expect(Number.isInteger(spd)).toBe(true);
      expect(checkProblemAnswer(p, String(spd))).toBe(true);
      break;
    }
    case "mp-km-meters": {
      const m = prompt.match(/(\d+)\s+km\s+(\d+)\s+m/);
      expect(m).not.toBeNull();
      const expected = Number(m![1]) * 1000 + Number(m![2]);
      expect(checkProblemAnswer(p, String(expected))).toBe(true);
      break;
    }
    case "mp-wait-prob": {
      const m = prompt.match(/every\s+(\d+)\s+min from\s+(\d+):00\.\s+You arrive at\s+(\d+):(\d+)/);
      expect(m).not.toBeNull();
      const interval = Number(m![1]);
      const start = Number(m![2]) * 60;
      const arr = Number(m![3]) * 60 + Number(m![4]);
      let bus = start;
      while (bus <= arr) bus += interval;
      const expected = `${Math.floor(bus / 60)}:${String(bus % 60).padStart(2, "0")}`;
      expect(p.displayAnswer).toBe(expected);
      break;
    }
    case "mp-ratio-fuel": {
      const m = prompt.match(/burns\s+(\d+)\s+L.*for\s+(\d+)\s+km.*on\s+(\d+)\s+L/);
      expect(m).not.toBeNull();
      const expected = (Number(m![2]) / Number(m![1])) * Number(m![3]);
      expect(Number.isInteger(expected)).toBe(true);
      expect(checkProblemAnswer(p, String(expected))).toBe(true);
      break;
    }
    case "mp-unit-rate": {
      const m = prompt.match(/^(.+?)\s+goes\s+(\d+)\s+km in\s+(\d+)\s+h\.\s+(.+?)\s+goes\s+(\d+)\s+km in\s+(\d+)\s+h/);
      expect(m).not.toBeNull();
      const [, nameA, dA, hA, nameB, dB, hB] = m!;
      const sA = Number(dA) / Number(hA);
      const sB = Number(dB) / Number(hB);
      expect(sA).not.toBe(sB);
      const faster = sB > sA ? `${nameB} (${sB} km/h)` : `${nameA} (${sA} km/h)`;
      expect(p.displayAnswer).toBe(faster);
      break;
    }
    case "mp-bearing-bus": {
      const m = prompt.match(/bearing\s+(\d{3})°/);
      expect(m).not.toBeNull();
      const b = Number(m![1]);
      const back = b < 180 ? b + 180 : b - 180;
      const expected = `${String(back).padStart(3, "0")}°`;
      expect(p.displayAnswer).toBe(expected);
      break;
    }
    case "mp-dist-time": {
      const m = prompt.match(/(\d+)\s+km out in\s+(\d+)\s+h and returns\s+(\d+)\s+km in\s+(\d+)\s+h/);
      expect(m).not.toBeNull();
      const avg = (Number(m![1]) + Number(m![3])) / (Number(m![2]) + Number(m![4]));
      expect(Number.isInteger(avg)).toBe(true);
      expect(checkProblemAnswer(p, String(avg))).toBe(true);
      break;
    }
    case "mp-coord-grad": {
      const m = prompt.match(/A\((-?\d+),\s*(-?\d+)\).*B\((-?\d+),\s*(-?\d+)\)/);
      expect(m).not.toBeNull();
      const dx = Number(m![3]) - Number(m![1]);
      const dy = Number(m![4]) - Number(m![2]);
      expect(dx).not.toBe(0);
      const grad = dy / dx;
      expect(Number.isInteger(grad)).toBe(true);
      expect(checkProblemAnswer(p, String(grad))).toBe(true);
      break;
    }
    case "mp-coord-dist": {
      const m = prompt.match(/\((-?\d+),\s*(-?\d+)\).*\((-?\d+),\s*(-?\d+)\)/);
      expect(m).not.toBeNull();
      const d = Math.hypot(Number(m![3]) - Number(m![1]), Number(m![4]) - Number(m![2]));
      expect(Number.isInteger(d)).toBe(true);
      expect(checkProblemAnswer(p, String(d))).toBe(true);
      break;
    }
    case "mp-midpoint-line": {
      if (prompt.includes("midpoint")) {
        const m = prompt.match(/A\((-?\d+),\s*(-?\d+)\).*B\((-?\d+),\s*(-?\d+)\)/);
        expect(m).not.toBeNull();
        const xm = (Number(m![1]) + Number(m![3])) / 2;
        const ym = (Number(m![2]) + Number(m![4])) / 2;
        expect(p.displayAnswer).toBe(`(${xm}, ${ym})`);
      } else {
        const m = prompt.match(/\((-?\d+),\s*(-?\d+)\)\s+to\s+\((-?\d+),\s*(-?\d+)\)/);
        expect(m).not.toBeNull();
        const dx = Number(m![3]) - Number(m![1]);
        const dy = Number(m![4]) - Number(m![2]);
        expect(dy).not.toBe(0);
        const mPerp = -dx / dy;
        if (p.interaction.kind === "keypad") {
          expect(checkProblemAnswer(p, String(mPerp))).toBe(true);
        } else {
          expect(evalChoiceNumeric(p.displayAnswer)).toBeCloseTo(mPerp, 6);
        }
      }
      break;
    }
    case "mp-kinematics-suvat": {
      if (/velocity at\s+\d+\s+s/i.test(prompt)) {
        const m = prompt.match(/u\s*=\s*(\d+).*a\s*=\s*(\d+).*at\s+(\d+)\s+s/i);
        expect(m).not.toBeNull();
        const v = Number(m![1]) + Number(m![2]) * Number(m![3]);
        expect(checkProblemAnswer(p, String(v))).toBe(true);
      } else if (/distance s covered/i.test(prompt)) {
        const m = prompt.match(/u\s*=\s*(\d+).*a\s*=\s*([+-−]?\d+).*for\s+(\d+)\s+s/);
        expect(m).not.toBeNull();
        const u = Number(m![1]);
        const a = Number(m![2]!.replace("−", "-"));
        const t = Number(m![3]);
        const s = u * t + 0.5 * a * t * t;
        expect(Number.isInteger(s)).toBe(true);
        expect(checkProblemAnswer(p, String(s))).toBe(true);
      } else if (prompt.includes("cruises steadily")) {
        const m = prompt.match(/a\s*=\s*(\d+)\s*m\/s²\s+for\s+(\d+)\s*s,\s*then cruises steadily for\s+(\d+)\s*s/);
        expect(m).not.toBeNull();
        const a = Number(m![1]);
        const t1 = Number(m![2]);
        const t2 = Number(m![3]);
        const s = 0.5 * a * t1 * t1 + a * t1 * t2;
        expect(Number.isInteger(s)).toBe(true);
        expect(checkProblemAnswer(p, String(s))).toBe(true);
      } else {
        const m = prompt.match(/from\s+u\s*=\s*(\d+)\s*m\/s\s+to\s+v\s*=\s*(\d+)\s*m\/s\s+at\s+a\s*=\s*(\d+)\s*m\/s²/);
        expect(m).not.toBeNull();
        const u = Number(m![1]);
        const v = Number(m![2]);
        const a = Number(m![3]);
        const s = (v * v - u * u) / (2 * a);
        expect(Number.isInteger(s)).toBe(true);
        expect(checkProblemAnswer(p, String(s))).toBe(true);
      }
      break;
    }
    case "mp-vector-dot": {
      const m = prompt.match(/a\s*=\s*\((-?\d+),\s*(-?\d+)\).*b\s*=\s*\((-?\d+),\s*(-?\d+)\)/);
      if (m) {
        const [ax, ay, bx, by] = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
        expect(ax !== 0 || ay !== 0).toBe(true);
        expect(bx !== 0 || by !== 0).toBe(true);
        if (prompt.includes("dot product")) {
          const dot = ax * bx + ay * by;
          expect(checkProblemAnswer(p, String(dot))).toBe(true);
        } else if (prompt.includes("|a + b|")) {
          const mag = Math.hypot(ax + bx, ay + by);
          expect(Number.isInteger(mag)).toBe(true);
          expect(checkProblemAnswer(p, String(mag))).toBe(true);
        } else if (prompt.includes("angle")) {
          const cosTheta = (ax * bx + ay * by) / (Math.hypot(ax, ay) * Math.hypot(bx, by));
          const deg = Math.round((Math.acos(cosTheta) * 180) / Math.PI);
          expect(p.displayAnswer).toBe(`${deg}°`);
        }
      } else {
        const perp = prompt.match(/a\s*=\s*\((-?\d+),\s*(-?\d+)\)\s+and\s+b\s*=\s*\((-?\d+),\s*k\)/);
        expect(perp).not.toBeNull();
        const [ax, ay, bx] = [Number(perp![1]), Number(perp![2]), Number(perp![3])];
        const k = (-ax * bx) / ay;
        expect(Number.isInteger(k)).toBe(true);
        expect(checkProblemAnswer(p, String(k))).toBe(true);
      }
      break;
    }

    // ---------------- MARKET ----------------
    case "mk-tray-frac": {
      const m = prompt.match(/Tap\s+(\d+)\/(\d+)/);
      expect(m).not.toBeNull();
      expect(checkProblemAnswer(p, Number(m![1]))).toBe(true);
      break;
    }
    case "mk-change-notes": {
      const m = prompt.match(/costs ₦(\d+)\.\s+Buyer gives ₦(\d+)/);
      expect(m).not.toBeNull();
      expect(checkProblemAnswer(p, Number(m![2]) - Number(m![1]))).toBe(true);
      break;
    }
    case "mk-share-equal": {
      const m = prompt.match(/Share\s+(\d+)\s+\w+\s+equally into\s+(\d+)/);
      expect(m).not.toBeNull();
      const each = Number(m![1]) / Number(m![2]);
      expect(Number.isInteger(each)).toBe(true);
      expect(checkProblemAnswer(p, String(each))).toBe(true);
      break;
    }
    case "mk-double-half": {
      const m = prompt.match(/₦(\d+)/);
      expect(m).not.toBeNull();
      const price = Number(m![1]);
      const expected = /\b2\s+(cups|tins|packs)\b/.test(prompt) ? price * 2 : price / 2;
      expect(checkProblemAnswer(p, String(expected))).toBe(true);
      break;
    }
    case "mk-discount-pct": {
      const m = prompt.match(/₦(\d+)\.\s+(?:Mama|Shop|Store)\s+takes\s+(\d+)%\s+off/);
      expect(m).not.toBeNull();
      const sale = Number(m![1]) * (1 - Number(m![2]) / 100);
      expect(Number.isInteger(sale)).toBe(true);
      expect(checkProblemAnswer(p, String(sale))).toBe(true);
      break;
    }
    case "mk-profit-pct": {
      const m = prompt.match(/cost ₦(\d+) and sold for ₦(\d+)/);
      expect(m).not.toBeNull();
      const cp = Number(m![1]);
      const sp = Number(m![2]);
      const pct = ((sp - cp) / cp) * 100;
      expect(p.displayAnswer).toBe(`${pct}%`);
      break;
    }
    case "mk-frac-add": {
      const m = prompt.match(/(\d+)\/(\d+)\s+bag.*with\s+(\d+)\/(\d+)\s+bag/);
      expect(m).not.toBeNull();
      const num = Number(m![1]) * Number(m![4]) + Number(m![3]) * Number(m![2]);
      const den = Number(m![2]) * Number(m![4]);
      const g = gcd(num, den);
      expect(p.displayAnswer).toBe(`${num / g}/${den / g}`);
      break;
    }
    case "mk-bulk-price": {
      const m = prompt.match(/(\d+)\s+tins.*₦(\d+)\.\s+How much for\s+(\d+)\s+tins/);
      expect(m).not.toBeNull();
      const ans = (Number(m![2]) / Number(m![1])) * Number(m![3]);
      expect(Number.isInteger(ans)).toBe(true);
      expect(checkProblemAnswer(p, String(ans))).toBe(true);
      break;
    }
    case "mk-simple-interest": {
      const m = prompt.match(/saves ₦(\d+) at\s+(\d+)%.*for\s+(\d+)\s+years/);
      expect(m).not.toBeNull();
      const si = (Number(m![1]) * Number(m![2]) * Number(m![3])) / 100;
      expect(Number.isInteger(si)).toBe(true);
      expect(checkProblemAnswer(p, String(si))).toBe(true);
      break;
    }
    case "mk-ratio-share": {
      const m = prompt.match(/share ₦(\d+)\s+profit in ratio\s+(\d+):(\d+)/);
      expect(m).not.toBeNull();
      const total = Number(m![1]);
      const a = Number(m![2]);
      const b = Number(m![3]);
      const big = (total / (a + b)) * Math.max(a, b);
      expect(p.displayAnswer).toBe(`₦${big}`);
      break;
    }
    case "mk-loss-pct": {
      const m = prompt.match(/for ₦(\d+) and cleared it at ₦(\d+)/);
      expect(m).not.toBeNull();
      const cp = Number(m![1]);
      const sp = Number(m![2]);
      const loss = ((cp - sp) / cp) * 100;
      expect(Number.isInteger(loss)).toBe(true);
      expect(checkProblemAnswer(p, String(loss))).toBe(true);
      break;
    }
    case "mk-direct-var": {
      const m = prompt.match(/M\s*=\s*(\d+)\s*kg,\s*C\s*=\s*₦(\d+).*M\s*=\s*(\d+)\s*kg/);
      expect(m).not.toBeNull();
      const c2 = (Number(m![2]) / Number(m![1])) * Number(m![3]);
      expect(Number.isInteger(c2)).toBe(true);
      expect(checkProblemAnswer(p, String(c2))).toBe(true);
      break;
    }
    case "mk-compound-pct": {
      const m = prompt.match(/₦(\d+)\s+stock\s+(grows|depreciates)\s+(\d+)%.*for\s+(\d+)\s+years/);
      if (m) {
        const p0 = Number(m[1]);
        const dir = m[2] === "grows" ? 1 : -1;
        const r = Number(m[3]) / 100;
        const n = Number(m[4]);
        const final = Math.round(p0 * (1 + dir * r) ** n);
        expect(p.displayAnswer).toBe(`₦${final}`);
      }
      break;
    }
    case "mk-vat-reverse": {
      const m = prompt.match(/₦(\d+)/);
      expect(m).not.toBeNull();
      const n = Number(m![1]);
      if (prompt.includes("includes")) {
        const base = Math.round(n / 1.075);
        expect(Math.round(base * 1.075)).toBe(n);
        expect(checkProblemAnswer(p, String(base))).toBe(true);
      } else {
        const total = Math.round(n * 1.075);
        expect(checkProblemAnswer(p, String(total))).toBe(true);
      }
      break;
    }
    case "mk-commission-pct": {
      const m = prompt.match(/earns ₦(\d+) base pay plus\s+(\d+)%\s+commission on ₦(\d+)/);
      expect(m).not.toBeNull();
      const tot = Number(m![1]) + (Number(m![2]) * Number(m![3])) / 100;
      expect(Number.isInteger(tot)).toBe(true);
      expect(checkProblemAnswer(p, String(tot))).toBe(true);
      break;
    }
    case "mk-surds-rational": {
      const conj = prompt.match(/\((\d+)\s*\+\s*√(\d+)\)\((\d+)\s*−\s*√(\d+)\)/);
      if (conj) {
        const a = Number(conj[1]);
        const b = Number(conj[2]);
        expect(a).toBe(Number(conj[3]));
        expect(b).toBe(Number(conj[4]));
        const val = a * a - b;
        expect(val).toBeGreaterThan(0);
        expect(checkProblemAnswer(p, String(val))).toBe(true);
      }
      break;
    }

    // ---------------- FOOTBALL ----------------
    case "fb-tally-bar": {
      expect(p.diagram?.kind).toBe("bar-chart");
      if (p.diagram?.kind === "bar-chart") {
        const sum = p.diagram.bars.reduce((acc, b) => acc + b.value, 0);
        expect(checkProblemAnswer(p, String(sum))).toBe(true);
      }
      break;
    }
    case "fb-team-balance":
    case "fb-balance-eq":
    case "fb-linear-balance": {
      expect(p.interaction.kind).toBe("balance-scale");
      break;
    }
    case "fb-missing-addend": {
      const m = prompt.match(/needs\s+(\d+)\s+players\.\s+(\d+)\s+on pitch/);
      expect(m).not.toBeNull();
      expect(checkProblemAnswer(p, String(Number(m![1]) - Number(m![2])))).toBe(true);
      break;
    }
    case "fb-goal-diff": {
      if (p.diagram?.kind === "bar-chart") {
        const lions = p.diagram.bars.find((b) => b.label === "Lions")!.value;
        const eagles = p.diagram.bars.find((b) => b.label === "Eagles")!.value;
        expect(lions).toBeGreaterThan(eagles);
        expect(checkProblemAnswer(p, String(lions - eagles))).toBe(true);
      }
      break;
    }
    case "fb-mean-goals": {
      if (p.diagram?.kind === "bar-chart") {
        const sum = p.diagram.bars.reduce((acc, b) => acc + b.value, 0);
        const mean = sum / p.diagram.bars.length;
        expect(Number.isInteger(mean)).toBe(true);
        expect(checkProblemAnswer(p, String(mean))).toBe(true);
      }
      break;
    }
    case "fb-ineq-pick": {
      const m = prompt.match(/(\d+)x\s*\+\s*(\d+)\s*>\s*(\d+)/);
      expect(m).not.toBeNull();
      const [a, c, t] = [Number(m![1]), Number(m![2]), Number(m![3])];
      if (p.interaction.kind === "choice") {
        for (const opt of p.interaction.options) {
          const xVal = Number(opt.text.en.match(/x\s*=\s*(-?\d+)/)![1]);
          const holds = a * xVal + c > t;
          expect(holds).toBe(opt.id === p.interaction.correctId);
        }
      }
      break;
    }
    case "fb-ratio-shots": {
      const m = prompt.match(/ratio.*is\s+(\d+):(\d+)\.\s+With\s+(\d+)\s+goals/i);
      expect(m).not.toBeNull();
      const misses = (Number(m![3]) / Number(m![1])) * Number(m![2]);
      expect(checkProblemAnswer(p, String(misses))).toBe(true);
      break;
    }
    case "fb-median-mode": {
      if (p.diagram?.kind === "bar-chart") {
        const vals = p.diagram.bars.map((b) => b.value).sort((a, b) => a - b);
        if (prompt.includes("median")) {
          const med = vals[Math.floor(vals.length / 2)]!;
          expect(checkProblemAnswer(p, String(med))).toBe(true);
        } else if (prompt.includes("mode")) {
          const counts = new Map<number, number>();
          for (const v of vals) counts.set(v, (counts.get(v) ?? 0) + 1);
          const modeVal = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]![0];
          expect(checkProblemAnswer(p, String(modeVal))).toBe(true);
        }
      }
      break;
    }
    case "fb-simultaneous": {
      const m = prompt.match(/(2?x)\s*\+\s*y\s*=\s*(\d+)\s+and\s+x\s*−\s*y\s*=\s*(\d+).*for\s+(x|y)/);
      if (m) {
        const coeff = m[1] === "2x" ? 2 : 1;
        const s = Number(m[2]);
        const d = Number(m[3]);
        const x = (s + d) / (coeff + 1);
        const y = x - d;
        expect(Number.isInteger(x)).toBe(true);
        expect(Number.isInteger(y)).toBe(true);
        expect(checkProblemAnswer(p, String(m[4] === "x" ? x : y))).toBe(true);
      }
      break;
    }
    case "fb-quad-root": {
      const m = prompt.match(/x²\s*([+-−])\s*(\d+)x\s*([+-−])\s*(\d+)\s*=\s*0/);
      expect(m).not.toBeNull();
      const bSign = m![1] === "+" ? 1 : -1;
      const cSign = m![3] === "+" ? 1 : -1;
      const b = bSign * Number(m![2]);
      const c = cSign * Number(m![4]);
      if (p.interaction.kind === "choice") {
        for (const opt of p.interaction.options) {
          const nums = getAllNums(opt.text.en);
          expect(nums).toHaveLength(2);
          const [r1, r2] = nums as [number, number];
          const bothSatisfy = r1 !== r2 && r1 * r1 + b * r1 + c === 0 && r2 * r2 + b * r2 + c === 0;
          expect(bothSatisfy).toBe(opt.id === p.interaction.correctId);
        }
      }
      break;
    }
    case "fb-ap-term": {
      const m = prompt.match(/(-?\d+),\s*(-?\d+),\s*(-?\d+),\s*\.\.\.\s*Find the\s+(?:(\d+)th\s+term|sum of the first\s+(\d+)\s+terms)/);
      if (m) {
        const a = Number(m[1]);
        const t2 = Number(m[2]);
        const t3 = Number(m[3]);
        const d = t2 - a;
        expect(t3 - t2).toBe(d);
        if (m[4]) {
          const n = Number(m[4]);
          expect(checkProblemAnswer(p, String(a + (n - 1) * d))).toBe(true);
        } else if (m[5]) {
          const n = Number(m[5]);
          expect(checkProblemAnswer(p, String((n / 2) * (2 * a + (n - 1) * d)))).toBe(true);
        }
      }
      break;
    }
    case "fb-range-var": {
      if (p.diagram?.kind === "bar-chart") {
        const vals = p.diagram.bars.map((b) => b.value);
        if (prompt.includes("range")) {
          const r = Math.max(...vals) - Math.min(...vals);
          expect(checkProblemAnswer(p, String(r))).toBe(true);
        } else {
          const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
          const variance = vals.reduce((acc, v) => acc + (v - mean) ** 2, 0) / vals.length;
          expect(Number.isInteger(variance)).toBe(true);
          expect(checkProblemAnswer(p, String(variance))).toBe(true);
        }
      }
      break;
    }
    case "fb-gp-series": {
      const termMatch = prompt.match(/Geometric progression:\s*(-?\d+),\s*(-?\d+),\s*(-?\d+),.*Find the\s+(\d+)th/);
      if (termMatch) {
        const a = Number(termMatch[1]);
        const t2 = Number(termMatch[2]);
        const t3 = Number(termMatch[3]);
        const r = t2 / a;
        expect(t3 / t2).toBeCloseTo(r, 8);
        const n = Number(termMatch[4]);
        expect(checkProblemAnswer(p, String(a * r ** (n - 1)))).toBe(true);
      }
      break;
    }
    case "fb-poly-remainder": {
      const m = prompt.match(
        /f\(x\)\s*=\s*(\d*)x³\s*([+-−])\s*(\d*)x²\s*([+-−])\s*(\d+)x\s*([+-−])\s*(\d+)\s*is divided by\s*\(x\s*([+-−])\s*(\d+)\)/,
      );
      if (m) {
        const c3 = m[1] ? Number(m[1]) : 1;
        const c2 = (m[2] === "+" ? 1 : -1) * (m[3] ? Number(m[3]) : 1);
        const c1 = (m[4] === "+" ? 1 : -1) * Number(m[5]);
        const c0 = (m[6] === "+" ? 1 : -1) * Number(m[7]);
        const k = m[8] === "+" ? -Number(m[9]) : Number(m[9]);
        const rem = c3 * k ** 3 + c2 * k ** 2 + c1 * k + c0;
        expect(checkProblemAnswer(p, String(rem))).toBe(true);
      }
      break;
    }

    // ---------------- WORKSHOP ----------------
    case "ws-perim-box": {
      const m = prompt.match(/(\d+)\s*m by\s+(\d+)\s*m/);
      expect(m).not.toBeNull();
      expect(checkProblemAnswer(p, String(2 * (Number(m![1]) + Number(m![2]))))).toBe(true);
      break;
    }
    case "ws-shape-sides": {
      const sidesMap: Record<string, number> = {
        Triangle: 3,
        Square: 4,
        Pentagon: 5,
        Hexagon: 6,
      };
      const m = prompt.match(/weld\s+(\d+)\s+separate\s+(\w+)/);
      expect(m).not.toBeNull();
      const total = Number(m![1]) * sidesMap[m![2]!]!;
      expect(p.displayAnswer).toBe(String(total));
      break;
    }
    case "ws-line-cm": {
      const nums = getAllNums(prompt);
      expect(nums).toHaveLength(2);
      const ans = prompt.includes("cuts") ? nums[0]! - nums[1]! : nums[0]! + nums[1]!;
      expect(checkProblemAnswer(p, String(ans))).toBe(true);
      break;
    }
    case "ws-tile-count": {
      const m = prompt.match(/(\d+)\s+rows of\s+(\d+)\s+tiles/);
      expect(m).not.toBeNull();
      expect(checkProblemAnswer(p, String(Number(m![1]) * Number(m![2])))).toBe(true);
      break;
    }
    case "ws-line-angle": {
      const m = prompt.match(/One angle is\s+(\d+)°/);
      expect(m).not.toBeNull();
      expect(checkProblemAnswer(p, String(180 - Number(m![1])))).toBe(true);
      break;
    }
    case "ws-area-rect": {
      const m = prompt.match(/(\d+)\s*m by\s+(\d+)\s*m/);
      expect(m).not.toBeNull();
      expect(checkProblemAnswer(p, String(Number(m![1]) * Number(m![2])))).toBe(true);
      break;
    }
    case "ws-perim-lshape": {
      const nums = getAllNums(prompt);
      expect(nums).toHaveLength(6);
      const sum = nums.reduce((a, b) => a + b, 0);
      expect(checkProblemAnswer(p, String(sum))).toBe(true);
      break;
    }
    case "ws-cuboid-vol": {
      const m = prompt.match(/(\d+)\s*m by\s+(\d+)\s*m by\s+(\d+)\s*m/);
      expect(m).not.toBeNull();
      expect(checkProblemAnswer(p, String(Number(m![1]) * Number(m![2]) * Number(m![3])))).toBe(
        true,
      );
      break;
    }
    case "ws-pythagoras": {
      const nums = getAllNums(prompt);
      if (prompt.includes("from wall and reaches")) {
        const c = Math.hypot(nums[0]!, nums[1]!);
        expect(Number.isInteger(c)).toBe(true);
        expect(checkProblemAnswer(p, String(c))).toBe(true);
      } else if (prompt.includes("ladder has foot")) {
        const b = Math.sqrt(nums[0]! ** 2 - nums[1]! ** 2);
        expect(Number.isInteger(b)).toBe(true);
        expect(checkProblemAnswer(p, String(b))).toBe(true);
      }
      break;
    }
    case "ws-poly-angle": {
      const m = prompt.match(/(\d+)\s+sides/);
      if (m) {
        const n = Number(m[1]);
        const sum = (n - 2) * 180;
        if (prompt.includes("interior angle sum")) {
          expect(p.displayAnswer).toBe(`${sum}°`);
        } else if (prompt.includes("EACH interior angle")) {
          expect(p.displayAnswer).toBe(`${sum / n}°`);
        }
      }
      break;
    }
    case "ws-cylinder-vol": {
      const m = prompt.match(/r\s*=\s*(\d+)\s*cm.*h\s*=\s*(\d+)\s*cm/);
      expect(m).not.toBeNull();
      const vol = (22 / 7) * Number(m![1]) ** 2 * Number(m![2]);
      expect(Number.isInteger(vol)).toBe(true);
      expect(checkProblemAnswer(p, String(vol))).toBe(true);
      break;
    }
    case "ws-congruent-scale": {
      const m = prompt.match(/base\s+(\d+)\s*m,\s*height\s+(\d+)\s*m\.\s*Large base is\s+(\d+)\s*m/);
      expect(m).not.toBeNull();
      const h2 = (Number(m![3]) / Number(m![1])) * Number(m![2]);
      expect(Number.isInteger(h2)).toBe(true);
      expect(checkProblemAnswer(p, String(h2))).toBe(true);
      break;
    }
    case "ws-circle-thm": {
      const m = prompt.match(/(\d+)°/);
      expect(m).not.toBeNull();
      if (/subtends\s+\d+°\s+at the circumference/.test(prompt)) {
        expect(checkProblemAnswer(p, String(Number(m![1]) * 2))).toBe(true);
      } else {
        expect(checkProblemAnswer(p, String(Number(m![1]) / 2))).toBe(true);
      }
      break;
    }
    case "ws-sector-arc": {
      const m = prompt.match(/radius\s+(\d+)\s*cm and angle\s+(\d+)°/);
      expect(m).not.toBeNull();
      const r = Number(m![1]);
      const theta = Number(m![2]);
      if (prompt.includes("sector area")) {
        const area = (theta * 22 * r * r) / (360 * 7);
        expect(Number.isInteger(area)).toBe(true);
        expect(checkProblemAnswer(p, String(area))).toBe(true);
      } else if (prompt.includes("arc length")) {
        const arc = (theta * 2 * 22 * r) / (360 * 7);
        expect(Number.isInteger(arc)).toBe(true);
        expect(checkProblemAnswer(p, String(arc))).toBe(true);
      } else if (prompt.includes("total perimeter")) {
        const arc = (theta * 2 * 22 * r) / (360 * 7);
        expect(Number.isInteger(arc)).toBe(true);
        expect(checkProblemAnswer(p, String(arc + 2 * r))).toBe(true);
      }
      break;
    }
    case "ws-cosine-rule": {
      const m = prompt.match(/sides\s+(\d+)\s*m and\s+(\d+)\s*m with\s+(\d+)°/);
      if (m) {
        const a = Number(m[1]);
        const b = Number(m[2]);
        const deg = Number(m[3]);
        const cosVal = deg === 60 ? 0.5 : deg === 120 ? -0.5 : Math.cos((deg * Math.PI) / 180);
        const c = Math.sqrt(a * a + b * b - 2 * a * b * cosVal);
        expect(Number.isInteger(c)).toBe(true);
        if (prompt.includes("total perimeter")) {
          expect(checkProblemAnswer(p, String(a + b + c))).toBe(true);
        } else {
          expect(checkProblemAnswer(p, String(c))).toBe(true);
        }
      }
      break;
    }
    case "ws-statics-force": {
      const dyn = prompt.match(/pulls\s+(\d+)\s*kg.*with\s+(\d+)\s*N against\s+(\d+)\s*N/);
      if (dyn) {
        const [m, pull, drag] = [Number(dyn[1]), Number(dyn[2]), Number(dyn[3])];
        const a = (pull - drag) / m;
        expect(Number.isInteger(a)).toBe(true);
        if (prompt.includes("from rest for")) {
          const tMatch = prompt.match(/for\s+(\d+)\s*s/);
          expect(tMatch).not.toBeNull();
          expect(checkProblemAnswer(p, String(a * Number(tMatch![1])))).toBe(true);
        } else {
          expect(checkProblemAnswer(p, String(a))).toBe(true);
        }
      }
      const eq = prompt.match(/Left forces are\s+(\d+)\s*N and\s+(\d+)\s*N/);
      if (eq) {
        expect(checkProblemAnswer(p, String(Number(eq[1]) + Number(eq[2])))).toBe(true);
      }
      break;
    }

    // ---------------- SOLAR LAB ----------------
    case "sl-place-value": {
      const m = prompt.match(/(\d+)\s+hundreds,\s*(\d+)\s+tens,\s*(\d+)\s+units/);
      expect(m).not.toBeNull();
      const val = Number(m![1]) * 100 + Number(m![2]) * 10 + Number(m![3]);
      expect(checkProblemAnswer(p, String(val))).toBe(true);
      break;
    }
    case "sl-skip-pattern": {
      const nums = getAllNums(prompt);
      expect(nums).toHaveLength(4);
      const step = nums[1]! - nums[0]!;
      expect(nums[2]! - nums[1]!).toBe(step);
      expect(nums[3]! - nums[2]!).toBe(step);
      expect(p.displayAnswer).toBe(String(nums[3]! + step));
      break;
    }
    case "sl-compare-num": {
      if (p.diagram?.kind === "sequence-tiles") {
        const vals = p.diagram.terms.map(Number);
        const target = prompt.includes("LARGEST") ? Math.max(...vals) : Math.min(...vals);
        expect(p.displayAnswer).toBe(String(target));
      }
      break;
    }
    case "sl-odd-even-code": {
      if (p.diagram?.kind === "sequence-tiles") {
        const evens = p.diagram.terms.map(Number).filter((n) => n % 2 === 0);
        expect(evens).toHaveLength(2);
        expect(checkProblemAnswer(p, String(evens[0]! + evens[1]!))).toBe(true);
      }
      break;
    }
    case "sl-lcm-sync": {
      const m = prompt.match(/every\s+(\d+)\s*s and Light B every\s+(\d+)\s*s/);
      expect(m).not.toBeNull();
      expect(checkProblemAnswer(p, String(lcm(Number(m![1]), Number(m![2]))))).toBe(true);
      break;
    }
    case "sl-hcf-pack": {
      const m = prompt.match(/Pack\s+(\d+)\s+bulbs and\s+(\d+)\s+wires/);
      expect(m).not.toBeNull();
      expect(p.displayAnswer).toBe(String(gcd(Number(m![1]), Number(m![2]))));
      break;
    }
    case "sl-prime-factor": {
      const m = prompt.match(/Express\s+(\d+)\s+as/);
      expect(m).not.toBeNull();
      const target = Number(m![1]);
      if (p.interaction.kind === "choice") {
        const correctId = p.interaction.correctId;
        const correct = p.interaction.options.find((o) => o.id === correctId)!;
        const factors = correct.text.en.split("×").map((s) => Number(s.trim()));
        const prod = factors.reduce((a, b) => a * b, 1);
        expect(prod).toBe(target);
        for (const f of factors) {
          expect(f).toBeGreaterThanOrEqual(2);
          for (let d = 2; d * d <= f; d++) expect(f % d).not.toBe(0);
        }
      }
      break;
    }
    case "sl-roman-num": {
      const m = prompt.match(/stamped\s+([IVXLCDM]+)/);
      expect(m).not.toBeNull();
      const map: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100 };
      const rom = m![1]!;
      let total = 0;
      for (let i = 0; i < rom.length; i++) {
        const cur = map[rom[i]!]!;
        const nxt = i + 1 < rom.length ? map[rom[i + 1]!]! : 0;
        total += cur < nxt ? -cur : cur;
      }
      expect(checkProblemAnswer(p, String(total))).toBe(true);
      break;
    }
    case "sl-binary-switch": {
      const m = prompt.match(/needs\s+(\d+)\s*W/);
      expect(m).not.toBeNull();
      expect(checkProblemAnswer(p, Number(m![1]))).toBe(true);
      break;
    }
    case "sl-base-convert": {
      if (prompt.includes("from Base 2 to Base 10")) {
        const m = prompt.match(/signal\s+([01]+)₂/);
        expect(m).not.toBeNull();
        expect(checkProblemAnswer(p, String(parseInt(m![1]!, 2)))).toBe(true);
      } else if (prompt.includes("from Base 5 to Base 10")) {
        const m = prompt.match(/Convert\s+([0-4]+)₅/);
        expect(m).not.toBeNull();
        expect(checkProblemAnswer(p, String(parseInt(m![1]!, 5)))).toBe(true);
      } else if (prompt.includes("to Base 2")) {
        const m = prompt.match(/Convert\s+(\d+)₁₀/);
        expect(m).not.toBeNull();
        expect(checkProblemAnswer(p, Number(m![1]).toString(2))).toBe(true);
      }
      break;
    }
    case "sl-venn-sets": {
      const m = prompt.match(/Out of\s+(\d+).*?(\d+)\s+learn Python and\s+(\d+)\s+learn Solar/);
      if (m) {
        const both = Number(m[2]) + Number(m[3]) - Number(m[1]);
        expect(both).toBeGreaterThan(0);
        expect(checkProblemAnswer(p, String(both))).toBe(true);
      }
      break;
    }
    case "sl-matrix-det": {
      if (p.diagram?.kind === "matrix-2x2") {
        const { a, b, c, d } = p.diagram;
        if (prompt.includes("|M|")) {
          expect(checkProblemAnswer(p, String(a * d - b * c))).toBe(true);
        }
      }
      break;
    }
    case "sl-prob-grid": {
      const m = prompt.match(/holds\s+(\d+)\s+12V cells and\s+(\d+)\s+24V cells/);
      if (m) {
        const k = Number(m[1]);
        const other = Number(m[2]);
        expect(checkProblemAnswer(p, `${k}/${k + other}`)).toBe(true);
      }
      break;
    }
    case "sl-matrix-inv": {
      if (p.diagram?.kind === "matrix-2x2") {
        const { a, b, c, d } = p.diagram;
        const det = a * d - b * c;
        expect(det, `Zero determinant matrix in ${p.topicId}`).not.toBe(0);
        const m = prompt.match(/\[(-?\d+),\s*(-?\d+)\]ᵀ.*find\s+(x|y)/);
        if (m) {
          const pVal = Number(m[1]);
          const qVal = Number(m[2]);
          const x = (d * pVal - b * qVal) / det;
          const y = (-c * pVal + a * qVal) / det;
          expect(Number.isInteger(x)).toBe(true);
          expect(Number.isInteger(y)).toBe(true);
          expect(checkProblemAnswer(p, String(m[3] === "x" ? x : y))).toBe(true);
        }
      }
      break;
    }
    case "mp-quant-apt": {
      const age = prompt.match(/(\d+)\s+years older.*add up to\s+(\d+)\s+years/);
      if (age) {
        const older = (Number(age[2]) + Number(age[1])) / 2;
        expect(Number.isInteger(older)).toBe(true);
        expect(checkProblemAnswer(p, String(older))).toBe(true);
      } else {
        const rule = prompt.match(/\(2 # 3\)\s*=\s*(\d+).*find\s+\((\d+)\s*#\s*(\d+)\)/);
        expect(rule).not.toBeNull();
        const c = Number(rule![1]) - 6;
        const ans = Number(rule![2]) * Number(rule![3]) + c;
        expect(checkProblemAnswer(p, String(ans))).toBe(true);
      }
      break;
    }
    case "mk-mixture-avg": {
      const blend = prompt.match(/blends\s+(\d+)\s*kg.*₦(\d+)\/kg with\s+(\d+)\s*kg.*₦(\d+)\/kg/);
      if (blend) {
        const [m1, p1, m2, p2] = [Number(blend[1]), Number(blend[2]), Number(blend[3]), Number(blend[4])];
        const avg = (m1 * p1 + m2 * p2) / (m1 + m2);
        expect(Number.isInteger(avg)).toBe(true);
        expect(checkProblemAnswer(p, String(avg))).toBe(true);
      } else {
        const req = prompt.match(/₦(\d+)\/kg garri must be mixed with\s+(\d+)\s*kg of ₦(\d+)\/kg.*₦(\d+)\/kg/);
        expect(req).not.toBeNull();
        const [p2, m1, p1, target] = [Number(req![1]), Number(req![2]), Number(req![3]), Number(req![4])];
        const x = ((target - p1) * m1) / (p2 - target);
        expect(Number.isInteger(x)).toBe(true);
        expect(checkProblemAnswer(p, String(x))).toBe(true);
      }
      break;
    }
    case "fb-func-comp": {
      if (prompt.includes("fg(")) {
        const m = prompt.match(/f\(x\)\s*=\s*(\d+)x\s*([+-−])\s*(\d+)\s+and\s+g\(x\)\s*=\s*x²\s*\+\s*(\d+).*fg\((\d+)\)/);
        expect(m).not.toBeNull();
        const a = Number(m![1]);
        const b = (m![2] === "+" ? 1 : -1) * Number(m![3]);
        const c = Number(m![4]);
        const k = Number(m![5]);
        expect(checkProblemAnswer(p, String(a * (k * k + c) + b))).toBe(true);
      } else {
        const m = prompt.match(/f\(x\)\s*=\s*(\d+)x\s*([+-−])\s*(\d+).*f⁻¹\((\d+)\)/);
        expect(m).not.toBeNull();
        const a = Number(m![1]);
        const b = (m![2] === "+" ? 1 : -1) * Number(m![3]);
        const y = Number(m![4]);
        expect(checkProblemAnswer(p, String((y - b) / a))).toBe(true);
      }
      break;
    }
    case "fb-quad-nature": {
      if (prompt.includes("equal real roots")) {
        const m = prompt.match(/(\d*)x²\s*−\s*(\d+)x\s*\+\s*k\s*=\s*0/);
        expect(m).not.toBeNull();
        const a = m![1] ? Number(m![1]) : 1;
        const b = Number(m![2]);
        expect(checkProblemAnswer(p, String((b * b) / (4 * a)))).toBe(true);
      } else {
        const m = prompt.match(/x²\s*−\s*(\d+)x\s*\+\s*(\d+)\s*=\s*0/);
        expect(m).not.toBeNull();
        const s = Number(m![1]);
        const prod = Number(m![2]);
        expect(checkProblemAnswer(p, String(s * s - 2 * prod))).toBe(true);
      }
      break;
    }
    case "ws-cyclic-tangent": {
      if (prompt.includes("cyclic quadrilateral")) {
        const m = prompt.match(/∠ABC\s*=\s*(\d+)°/);
        expect(m).not.toBeNull();
        expect(checkProblemAnswer(p, String(180 - Number(m![1])))).toBe(true);
      } else {
        const m = prompt.match(/at\s+(\d+)°/);
        expect(m).not.toBeNull();
        expect(checkProblemAnswer(p, String(180 - 2 * Number(m![1])))).toBe(true);
      }
      break;
    }
    case "sl-data-suff": {
      expect(p.interaction.kind).toBe("choice");
      if (prompt.includes("x² =")) {
        expect(p.displayAnswer).toBe("(1) alone is sufficient, (2) alone is not");
      } else if (prompt.includes("Find p + q")) {
        expect(p.displayAnswer).toBe("(2) alone is sufficient, (1) alone is not");
      } else if (prompt.includes("x − y =")) {
        expect(p.displayAnswer).toBe("Both (1) and (2) together are sufficient");
      } else {
        expect(p.displayAnswer).toBe("Neither statement is sufficient, even together");
      }
      break;
    }
    case "cl-work-rate": {
      const work = prompt.match(/in\s+(\d+)\s+hours alone, while Nurse B takes\s+(\d+)\s+hours/);
      if (work) {
        const a = Number(work[1]);
        const b = Number(work[2]);
        expect(checkProblemAnswer(p, String((a * b) / (a + b)))).toBe(true);
      } else {
        const pipe = prompt.match(/in\s+(\d+)\s+hours, while an open drain empties it in\s+(\d+)\s+hours/);
        expect(pipe).not.toBeNull();
        const f = Number(pipe![1]);
        const d = Number(pipe![2]);
        expect(checkProblemAnswer(p, String((f * d) / (d - f)))).toBe(true);
      }
      break;
    }
  }
}

describe("Brute-force curriculum audit across 300 seeds per topic", () => {
  it("validates every practice topic across 300 seeds for math correctness, UI contracts, and word caps", () => {
    const practiceWorlds = CURRICULUM_WORLDS.filter((w) => w.id !== "exam-hall");
    let totalGenerated = 0;

    for (const world of practiceWorlds) {
      for (const band of CLASS_BANDS) {
        for (const topicMeta of world.bandTopics[band]) {
          for (const seed of SEEDS) {
            const p = generateVariantForProblem(world.id, band, topicMeta.id, seed);
            totalGenerated++;
            assertTrue(p.worldId === world.id, `worldId mismatch on ${topicMeta.id}`);
            assertTrue(p.band === band, `band mismatch on ${topicMeta.id}`);
            assertTrue(p.topicId === topicMeta.id, `topicId mismatch on ${topicMeta.id}`);
            if (topicMeta.track) {
              assertTrue(p.track === topicMeta.track, `track mismatch on ${topicMeta.id}`);
            }
            assertUiContracts(p, band);
            verifyTopicMath(p);
          }
        }
      }
    }

    expect(totalGenerated).toBeGreaterThanOrEqual(88 * 300);
  }, 90000);

  it("checks hint/diagram anti-spoiler rules across all topics", () => {
    for (const world of CURRICULUM_WORLDS.filter((w) => w.id !== "exam-hall")) {
      for (const band of CLASS_BANDS) {
        for (const topicMeta of world.bandTopics[band]) {
          for (let seed = 1; seed <= 60; seed++) {
            const p = generateVariantForProblem(world.id, band, topicMeta.id, seed);
            // sl-ineq-grid must never leak k.5 in hint
            if (p.topicId === "sl-ineq-grid" && p.interaction.kind === "keypad") {
              expect(p.hint.en).not.toContain(`${p.interaction.answer}.5`);
              expect(p.hint.pcm).not.toContain(`${p.interaction.answer}.5`);
            }
            // sl-matrix-inv must never spell out the full inverse matrix M⁻¹ = [[...]]
            if (p.topicId === "sl-matrix-inv") {
              expect(p.hint.en).not.toMatch(/M⁻¹\s*=\s*\[\[/);
              expect(p.hint.pcm).not.toMatch(/M⁻¹\s*=\s*\[\[/);
            }
            // ws-congruent-scale must never label hypotenuse with ×k
            if (p.topicId === "ws-congruent-scale" && p.diagram?.kind === "shape-measure") {
              expect(p.diagram.labels.join(" ")).not.toMatch(/×\d+/);
            }
            // mp-vector-dot must never leak resultant coordinates in hint
            if (p.topicId === "mp-vector-dot") {
              expect(p.hint.pcm).not.toMatch(/first\s*\(-?\d+,\s*-?\d+\)/i);
            }
          }
        }
      }
    }
  });

  it("verifies Exam Hall strictly respects secondaryFocus even when weakTopics contain opposite-track items", () => {
    const mixedWeak = [
      {
        topicId: "ws-circle-thm",
        worldId: "workshop" as const,
        band: "sss" as const,
        missedCount: 5,
        lastMissedAt: "2026-11-14",
      },
      {
        topicId: "fb-calc-diff",
        worldId: "football" as const,
        band: "sss" as const,
        missedCount: 5,
        lastMissedAt: "2026-11-14",
      },
      {
        topicId: "mp-coord-grad",
        worldId: "motor-park" as const,
        band: "sss" as const,
        missedCount: 4,
        lastMissedAt: "2026-11-14",
      },
      {
        topicId: "sl-matrix-inv",
        worldId: "solar-lab" as const,
        band: "sss" as const,
        missedCount: 4,
        lastMissedAt: "2026-11-14",
      },
    ];

    for (const seed of [1, 7, 42, 99, 512]) {
      const core = generateWorldSession("exam-hall", "sss", {
        seed,
        weakTopics: mixedWeak,
        secondaryFocus: "core",
      });
      expect(core).toHaveLength(5);
      for (const p of core) {
        expect(p.track).toBe("core");
        assertUiContracts(p, "sss");
      }

      const further = generateWorldSession("exam-hall", "sss", {
        seed,
        weakTopics: mixedWeak,
        secondaryFocus: "further",
      });
      expect(further).toHaveLength(5);
      for (const p of further) {
        expect(p.track).toBe("further");
        assertUiContracts(p, "sss");
      }
    }
  });
});
