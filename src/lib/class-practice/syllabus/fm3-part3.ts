// src/lib/class-practice/syllabus/fm3-part3.ts
// SSS 3 Further Mathematics, chapters 12–16 (Third Term), in the section order
// of New Further Mathematics Project 3 (contents page only). SabiMaths originals.
import type { BoardWorking } from "@/lib/past-questions/types";
import { frac, nonZero, num, round, signed } from "./helpers";
import { facts, mk } from "./jss1";
import type { MadeQuestion, Maker, SyllabusChapter } from "./types";

const bracket = (x: number) => (x < 0 ? `(${signed(x)})` : String(x));

function withBoard(q: MadeQuestion, board: BoardWorking): MadeQuestion {
  return { ...q, board };
}

/** Format a 2D vector (ai + bj) cleanly. */
function vec2(x: number, y: number): string {
  if (x === 0 && y === 0) return "0";
  if (x === 0) return y === 1 ? "j" : y === -1 ? "−j" : `${signed(y)}j`;
  const xPart = x === 1 ? "i" : x === -1 ? "−i" : `${signed(x)}i`;
  if (y === 0) return xPart;
  const yAbs = Math.abs(y) === 1 ? "j" : `${Math.abs(y)}j`;
  return `${xPart} ${y > 0 ? "+" : "−"} ${yAbs}`;
}

// ---------------- Chapter 12: Composition and resolution of coplanar forces ----------------

const forceBasicFacts: Maker = facts([
  {
    q: "Forces whose lines of action all lie in the same flat plane are called:",
    a: "coplanar forces",
    w: ["collinear forces", "parallel forces only", "balanced forces"],
    why: "Coplanar means lying in the same plane; concurrent means meeting at one point.",
  },
  {
    q: "Forces whose lines of action all pass through a single common point are called:",
    a: "concurrent forces",
    w: ["coplanar forces", "equal forces", "opposite forces"],
    why: "Concurrent forces meet at one point; they may or may not be in equilibrium.",
  },
  {
    q: "Why is force a vector quantity rather than a scalar?",
    a: "It has both magnitude and direction (and a line of action)",
    w: ["It is measured in newtons", "It can never be zero", "It always acts downwards"],
    why: "Combining two forces depends on the angle between them, not just their sizes.",
  },
  {
    q: "Forces acting along the exact same straight line are called:",
    a: "collinear forces",
    w: ["perpendicular forces", "couples", "normal reactions"],
    why: "Collinear forces share one line of action, so they simply add or subtract.",
  },
]);

const forceComposition: Maker = (rng) => {
  const mode = rng.int(0, 2);
  if (mode === 0) {
    // Perpendicular forces using exact Pythagorean triples
    const triples: readonly [number, number, number][] = [
      [3, 4, 5],
      [6, 8, 10],
      [5, 12, 13],
      [9, 12, 15],
      [8, 15, 17],
      [12, 16, 20],
    ];
    const [p, q, r] = rng.pick(triples);
    return mk(
      `Two forces of ${p} N and ${q} N act at right angles (90°) on a particle. Find the magnitude of their resultant.`,
      `${r} N`,
      [`${p + q} N`, `${Math.abs(q - p)} N`, `${r + 2} N`],
      [
        `At 90°, cos 90° = 0, so R = √(P² + Q²).`,
        `R = √(${p}² + ${q}²) = √${r * r} = ${r} N.`,
      ],
      (k) => `${r + k + 2} N`,
      "At right angles, two forces combine by Pythagoras: R = √(P² + Q²).",
    );
  }
  if (mode === 1) {
    // 60° or 120° exact integer cosine-rule triples!
    const cases: readonly [number, number, number, number][] = [
      [3, 5, 60, 7], // 9 + 25 + 15 = 49
      [6, 10, 60, 14],
      [7, 8, 60, 13], // 49 + 64 + 56 = 169
      [3, 8, 120, 7], // 9 + 64 - 24 = 49
      [5, 8, 120, 7], // 25 + 64 - 40 = 49
      [6, 16, 120, 14],
      [7, 15, 120, 13], // 49 + 225 - 105 = 169
    ];
    const [p, q, deg, r] = rng.pick(cases);
    const cosVal = deg === 60 ? "1/2" : "−1/2";
    const signOp = deg === 60 ? "+" : "−";
    return mk(
      `Two forces of ${p} N and ${q} N act at a point with an angle of ${deg}° between them. Find the magnitude of their resultant.`,
      `${r} N`,
      [`${p + q} N`, `${Math.abs(q - p)} N`, `${num(round(Math.sqrt(p * p + q * q), 1))} N`],
      [
        `Parallelogram law: R² = P² + Q² + 2PQ cos θ, with cos ${deg}° = ${cosVal}.`,
        `R² = ${p * p} + ${q * q} ${signOp} ${p * q} = ${r * r}, so R = ${r} N.`,
      ],
      (k) => `${r + k + 1} N`,
      "Notice the PLUS sign in the parallelogram law R² = P² + Q² + 2PQ cos θ (unlike the triangle cosine rule).",
    );
  }
  const p = rng.int(12, 35);
  const q = rng.int(4, p - 2);
  const same = rng.int(0, 1) === 0;
  const ans = same ? p + q : p - q;
  return mk(
    `Two forces of ${p} N and ${q} N act on a particle in ${same ? "the same direction (0°)" : "opposite directions (180°)"}. Find the magnitude of their resultant.`,
    `${ans} N`,
    [`${same ? p - q : p + q} N`, `${num(round(Math.sqrt(p * p + q * q), 1))} N`, `${Math.round((p + q) / 2)} N`],
    [
      same
        ? `Same direction gives the maximum resultant: P + Q = ${p} + ${q} = ${ans} N.`
        : `Opposite directions give the minimum resultant: |P − Q| = ${p} − ${q} = ${ans} N.`,
    ],
    (k) => `${ans + k + 2} N`,
    "Resultant always lies between |P − Q| (at 180°) and P + Q (at 0°).",
  );
};

const forceResolution: Maker = (rng) => {
  const mode = rng.int(0, 1);
  if (mode === 0) {
    // 3-4-5 or 5-12-13 triangle angle so cos and sin are exact fractions!
    const k = rng.pick([2, 3, 4, 5, 6]);
    const use345 = rng.int(0, 1) === 0;
    const F = use345 ? 5 * k : 13 * k;
    const fx = use345 ? 4 * k : 12 * k;
    const fy = use345 ? 3 * k : 5 * k;
    const askHoriz = rng.int(0, 1) === 0;
    const ans = askHoriz ? fx : fy;
    const trigInfo = use345 ? "cos θ = 4/5 and sin θ = 3/5" : "cos θ = 12/13 and sin θ = 5/13";
    return mk(
      `A force of ${F} N acts at an acute angle θ above the horizontal, where ${trigInfo}. Find its ${askHoriz ? "horizontal" : "vertical"} component.`,
      `${ans} N`,
      [`${askHoriz ? fy : fx} N`, `${F} N`, `${Math.abs(fx - fy)} N`],
      [
        askHoriz
          ? `Horizontal component = F cos θ = ${F} × ${use345 ? "4/5" : "12/13"} = ${fx} N.`
          : `Vertical component = F sin θ = ${F} × ${use345 ? "3/5" : "5/13"} = ${fy} N.`,
      ],
      (n) => `${ans + n + 2} N`,
      "Quick rule: the component NEXT to the given angle uses cos; the one OPPOSITE uses sin.",
    );
  }
  // Resolve at 30° or 60° where one component is exact F/2
  const F = rng.pick([10, 12, 16, 20, 24, 30, 40]);
  const deg = rng.pick([30, 60] as const);
  const askHoriz = deg === 60; // cos 60° = 1/2, sin 30° = 1/2
  const ans = F / 2;
  return mk(
    `A force of ${F} N is inclined at ${deg}° to the horizontal. Find the exact ${askHoriz ? "horizontal" : "vertical"} component.`,
    `${ans} N`,
    [`${ans}√3 N`, `${F} N`, `${ans}√2 N`],
    [
      askHoriz
        ? `Horizontal component = ${F} cos 60° = ${F} × 1/2 = ${ans} N.`
        : `Vertical component = ${F} sin 30° = ${F} × 1/2 = ${ans} N.`,
    ],
    (k) => `${ans + k + 1} N`,
    "Memorise sin 30° = cos 60° = 1/2 so these components take two seconds.",
  );
};

const resultantConcurrent: Maker = (rng) => {
  // Choose 3 forces whose sum is a clean Pythagorean triple (rx, ry) -> R
  const targets: readonly [number, number, number][] = [
    [3, 4, 5],
    [6, 8, 10],
    [5, 12, 13],
    [8, 15, 17],
    [-3, 4, 5],
    [4, -3, 5],
    [-6, -8, 10],
  ];
  const [rx, ry, R] = rng.pick(targets);
  const x1 = nonZero(rng, -5, 6);
  const x2 = nonZero(rng, -5, 6);
  const x3 = rx - x1 - x2;
  const y1 = nonZero(rng, -5, 6);
  const y2 = nonZero(rng, -5, 6);
  const y3 = ry - y1 - y2;
  const askMag = rng.int(0, 1) === 0;
  const f1 = `(${vec2(x1, y1)}) N`;
  const f2 = `(${vec2(x2, y2)}) N`;
  const f3 = `(${vec2(x3, y3)}) N`;
  return withBoard(
    mk(
      `Three concurrent forces ${f1}, ${f2} and ${f3} act on a particle. Find ${askMag ? "the magnitude of their resultant" : "their resultant vector"}.`,
      askMag ? `${R} N` : `(${vec2(rx, ry)}) N`,
      askMag
        ? [`${Math.abs(rx) + Math.abs(ry)} N`, `${Math.abs(Math.abs(rx) - Math.abs(ry))} N`, `${R * R} N`]
        : [`(${vec2(-rx, -ry)}) N`, `(${vec2(ry, rx)}) N`, `(${vec2(rx + 1, ry - 1)}) N`],
      [
        `Sum horizontal (i) parts: ${signed(x1)} + ${bracket(x2)} + ${bracket(x3)} = ${signed(rx)}.`,
        `Sum vertical (j) parts: ${signed(y1)} + ${bracket(y2)} + ${bracket(y3)} = ${signed(ry)}.`,
        askMag
          ? `Magnitude R = √(${bracket(rx)}² + ${bracket(ry)}²) = √${R * R} = ${R} N.`
          : `Resultant = (${vec2(rx, ry)}) N.`,
      ],
      (k) => (askMag ? `${R + k + 2} N` : `(${vec2(rx + k + 1, ry)}) N`),
      "Put all forces into an i / j table, sum each column separately, then use Pythagoras for the magnitude.",
    ),
    {
      kind: "table",
      layout: "place",
      headers: ["Force", "i-component", "j-component"],
      rows: [
        { c: ["F₁", signed(x1), signed(y1)] },
        { c: ["F₂", signed(x2), signed(y2)] },
        { c: ["F₃", signed(x3), signed(y3)] },
        { c: ["Resultant", signed(rx), signed(ry)], line: true, answer: true },
      ],
      note: `Magnitude R = √(${rx * rx} + ${ry * ry}) = ${R} N.`,
    },
  );
};

const C12: SyllabusChapter = {
  n: 12,
  title: "Composition and resolution of coplanar forces",
  term: 3,
  world: "motor-park",
  sections: [
    { title: "Basic concepts", makers: [forceBasicFacts] },
    { title: "Composition of forces", makers: [forceComposition] },
    { title: "Resolution of forces", makers: [forceResolution] },
    { title: "Resultant of several concurrent forces", makers: [resultantConcurrent] },
  ],
};

// ---------------- Chapter 13: Equilibrium ----------------

const translationalEquil: Maker = (rng) => {
  const x1 = nonZero(rng, -6, 7);
  const y1 = nonZero(rng, -6, 7);
  const x2 = nonZero(rng, -6, 7);
  const y2 = nonZero(rng, -6, 7);
  const sx = x1 + x2;
  const sy = y1 + y2;
  const ex = -sx;
  const ey = -sy;
  if (ex === 0 && ey === 0) {
    return mk(
      `Two forces (${vec2(x1, y1)}) N and (${vec2(-x1, -y1)}) N act on a particle. What third force keeps it in translational equilibrium?`,
      "0 N",
      [`(${vec2(2 * x1, 2 * y1)}) N`, `(${vec2(x1, y1)}) N`, `(${vec2(-x1, -y1)}) N`],
      [`Their sum is already (0, 0), so no extra force (0 N) is needed.`],
      (k) => `${k} N`,
      "Equilibrium means the vector sum of all forces is zero.",
    );
  }
  return mk(
    `Two forces (${vec2(x1, y1)}) N and (${vec2(x2, y2)}) N act on a particle. Find the third force (equilibrant) needed to keep the particle in equilibrium.`,
    `(${vec2(ex, ey)}) N`,
    [`(${vec2(sx, sy)}) N`, `(${vec2(ex, sy)}) N`, `(${vec2(sx, ey)}) N`],
    [
      `Resultant of the two forces is (${vec2(sx, sy)}) N.`,
      `For equilibrium, F₁ + F₂ + F₃ = 0, so F₃ = −(${vec2(sx, sy)}) = (${vec2(ex, ey)}) N.`,
    ],
    (k) => `(${vec2(ex + k + 1, ey)}) N`,
    "The equilibrant is equal in size and OPPOSITE in direction to the resultant.",
  );
};

const triangleOfForces: Maker = (rng) => {
  const mode = rng.int(0, 1);
  if (mode === 0) {
    // Lami's theorem with 90°, 120°, 150°!
    // P opposite 90° (sin = 1), Q opposite 150° (sin = 1/2), R opposite 120° (sin = √3/2)
    const P = rng.pick([10, 16, 20, 24, 30, 40]);
    const Q = P / 2;
    const askR = rng.int(0, 1) === 1;
    const ans = askR ? `${Q}√3 N` : `${Q} N`;
    return mk(
      `Three coplanar forces P = ${P} N, Q and R keep a particle in equilibrium. The angle opposite P is 90°, the angle opposite Q is 150° and the angle opposite R is 120°. Use Lami's theorem to find ${askR ? "R" : "Q"}.`,
      ans,
      askR
        ? [`${Q} N`, `${P}√3 N`, `${P} N`]
        : [`${Q}√3 N`, `${P * 2} N`, `${P} N`],
      [
        `Lami's theorem: P/sin 90° = Q/sin 150° = R/sin 120°.`,
        `Since sin 90° = 1, the common ratio is ${P}.`,
        askR
          ? `R = ${P} × sin 120° = ${P} × (√3/2) = ${Q}√3 N.`
          : `Q = ${P} × sin 150° = ${P} × (1/2) = ${Q} N.`,
      ],
      (k) => `${Q + k} N`,
      "Lami's theorem: each force divided by the sine of the angle OPPOSITE it is the same.",
    );
  }
  const triples: readonly [number, number, number][] = [
    [6, 8, 10],
    [5, 12, 13],
    [9, 12, 15],
    [8, 15, 17],
    [12, 16, 20],
  ];
  const [a, b, c] = rng.pick(triples);
  return mk(
    `Three forces in equilibrium form a right-angled triangle of forces. Two of them are ${a} N and ${b} N perpendicular to each other. Find the magnitude of the third force.`,
    `${c} N`,
    [`${a + b} N`, `${Math.abs(b - a)} N`, `${a * b} N`],
    [
      `By the triangle of forces, the three vectors close head-to-tail.`,
      `Hypotenuse = √(${a}² + ${b}²) = √${c * c} = ${c} N.`,
    ],
    (k) => `${c + k + 2} N`,
    "Three concurrent forces are in equilibrium if and only if they can form a closed triangle in order.",
  );
};

const polygonOfForces: Maker = (rng) => {
  const x1 = nonZero(rng, -5, 6);
  const x2 = nonZero(rng, -5, 6);
  const x3 = nonZero(rng, -5, 6);
  const y1 = nonZero(rng, -5, 6);
  const y2 = nonZero(rng, -5, 6);
  const y3 = nonZero(rng, -5, 6);
  const ex = -(x1 + x2 + x3);
  const ey = -(y1 + y2 + y3);
  const sx = x1 + x2 + x3;
  const sy = y1 + y2 + y3;
  if (sx === 0 && sy === 0) {
    return mk(
      `Forces (${vec2(x1, y1)}) N, (${vec2(x2, y2)}) N and (${vec2(x3, y3)}) N already form a closed polygon. What is their resultant?`,
      "0 N",
      [`(${vec2(x1, y1)}) N`, `(${vec2(x2, y2)}) N`, `(${vec2(x3, y3)}) N`],
      [`A closed polygon of forces taken in order has zero resultant.`],
      (k) => `${k} N`,
      "Closed force polygon ⇔ zero resultant ⇔ translational equilibrium.",
    );
  }
  return mk(
    `Four concurrent forces are in equilibrium (forming a closed polygon of forces). Three of them are (${vec2(x1, y1)}) N, (${vec2(x2, y2)}) N and (${vec2(x3, y3)}) N. Find the fourth force.`,
    `(${vec2(ex, ey)}) N`,
    [`(${vec2(sx, sy)}) N`, `(${vec2(ex, sy)}) N`, `(${vec2(sx, ey)}) N`],
    [
      `Sum the three known forces: x-sum = ${signed(sx)}, y-sum = ${signed(sy)}.`,
      `To close the polygon back to the start, the fourth force must cancel them: (${vec2(ex, ey)}) N.`,
    ],
    (k) => `(${vec2(ex + k + 1, ey)}) N`,
    "In a closed polygon of forces, ΣFₓ = 0 and ΣFᵧ = 0.",
  );
};

const rotationalEquil: Maker = (rng) => {
  const mode = rng.int(0, 2);
  if (mode === 0) {
    // Uniform beam of length L and weight W on two supports A (at 0) and B (at L), plus an extra load P at distance d from A
    const L = rng.pick([4, 6, 8]);
    const W = rng.pick([20, 40, 60, 80]);
    const P = rng.pick([20, 40, 60]);
    const d = rng.int(1, L - 1);
    // Moments about A: R_B * L = W*(L/2) + P*d
    const momentA = W * (L / 2) + P * d;
    const rb = frac(momentA, L);
    const rbNum = momentA / L;
    const ra = frac((W + P) * L - momentA, L);
    const askA = rng.int(0, 1) === 1;
    const ans = askA ? `${ra} N` : `${rb} N`;
    return withBoard(
      mk(
        `A uniform beam AB of length ${L} m and weight ${W} N rests horizontally on supports at A and B. A ${P} N load hangs ${d} m from A. Find the reaction at ${askA ? "A" : "B"}.`,
        ans,
        [
          `${askA ? rb : ra} N`,
          `${num((W + P) / 2)} N`,
          `${W + P} N`,
        ].filter((s) => s !== ans),
        [
          `The uniform beam's weight ${W} N acts at its midpoint, ${L / 2} m from A.`,
          `Take moments about A: R_B × ${L} = ${W}(${L / 2}) + ${P}(${d}) = ${momentA}, so R_B = ${rb} N.`,
          askA
            ? `Vertical equilibrium: R_A + R_B = ${W + P}, so R_A = ${W + P} − ${num(round(rbNum, 2))} = ${ra} N.`
            : `So the upward reaction at B is ${rb} N.`,
        ],
        (k) => `${num(round(rbNum + k + 3, 1))} N`,
        "Take moments about one support to eliminate its unknown reaction in a single line!",
      ),
      {
        kind: "table",
        headers: ["Force", "Distance from A", "Clockwise moment"],
        rows: [
          { c: [`Weight ${W} N`, `${L / 2} m (centre)`, `${W * (L / 2)} Nm`] },
          { c: [`Load ${P} N`, `${d} m`, `${P * d} Nm`] },
          { c: [`Reaction R_B`, `${L} m (anticlockwise)`, `${momentA} ÷ ${L} = ${rb} N`], line: true, answer: !askA },
          ...(askA ? [{ c: [`Reaction R_A`, `${W + P} − R_B`, `${ra} N`], answer: true }] : []),
        ],
      },
    );
  }
  if (mode === 1) {
    // Simple seesaw balance
    const f1 = rng.pick([15, 20, 24, 30, 40]);
    const d1 = rng.pick([2, 3, 4]);
    const d2 = rng.pick([2, 3, 4, 5, 6]);
    const ans = frac(f1 * d1, d2);
    return mk(
      `A light rod is pivoted at O. A ${f1} N weight hangs ${d1} m to the left of O. What vertical force ${d2} m to the right of O keeps the rod balanced?`,
      `${ans} N`,
      [`${frac(f1 * d2, d1)} N`, `${f1 * d1} N`, `${f1} N`].filter((s) => s !== `${ans} N`),
      [
        `Principle of moments: clockwise moment = anticlockwise moment.`,
        `F × ${d2} = ${f1} × ${d1} = ${f1 * d1}, so F = ${f1 * d1} ÷ ${d2} = ${ans} N.`,
      ],
      (k) => `${f1 + k + 2} N`,
      "Moment = force × perpendicular distance from the pivot.",
    );
  }
  // Moment of a couple
  const F = rng.pick([8, 12, 15, 20, 25]);
  const d = rng.pick([2, 3, 4, 5]);
  const couple = F * d;
  return mk(
    `Two equal and opposite parallel forces of ${F} N each are separated by a perpendicular distance of ${d} m, forming a couple. Find the moment (torque) of the couple.`,
    `${couple} Nm`,
    [`${2 * couple} Nm`, `${frac(F, d)} Nm`, `${F + d} Nm`],
    [
      `Moment of a couple = one force × perpendicular distance between the two forces.`,
      `${F} × ${d} = ${couple} Nm.`,
    ],
    (k) => `${couple + k + 3} Nm`,
    "Do NOT multiply by 2 for a couple — the formula is just F × d (one force times the full separation).",
  );
};

const C13: SyllabusChapter = {
  n: 13,
  title: "Equilibrium",
  term: 3,
  world: "motor-park",
  sections: [
    { title: "Translational equilibrium", makers: [translationalEquil] },
    { title: "Triangle of forces", makers: [triangleOfForces] },
    { title: "Polygon of forces", makers: [polygonOfForces] },
    { title: "Rotational equilibrium", makers: [rotationalEquil] },
  ],
};

// ---------------- Chapter 14: Friction ----------------

const frictionBasicTrap: Maker = (rng) => {
  const m = rng.pick([4, 5, 6, 8, 10]);
  const mu = rng.pick([0.3, 0.4, 0.5]);
  const R = m * 10;
  const maxF = round(mu * R, 1);
  const pushBelow = rng.int(4, Math.max(5, Math.floor(maxF) - 4));
  const below = rng.int(0, 1) === 0;
  if (below) {
    return mk(
      `A ${m} kg block rests on a rough horizontal floor with μ = ${mu} (g = 10 m/s²). A gentle horizontal push of ${pushBelow} N is applied. What is the actual frictional force acting on the block?`,
      `${pushBelow} N`,
      [`${num(maxF)} N`, `${R} N`, "0 N"],
      [
        `First find the maximum (limiting) friction: F_max = μR = ${mu} × ${R} = ${num(maxF)} N.`,
        `Because the push (${pushBelow} N) is smaller than ${num(maxF)} N, the block stays still.`,
        `Static friction only matches the applied push: F = ${pushBelow} N.`,
      ],
      (k) => `${pushBelow + k + 2} N`,
      "Watch this WAEC trap! Static friction equals μR ONLY when the body is on the verge of moving (or sliding); below that, F = applied force.",
    );
  }
  const pushAbove = Math.round(maxF) + rng.pick([6, 10, 14, 18]);
  const acc = frac(pushAbove - Math.round(maxF), m);
  return mk(
    `A ${m} kg block on a rough horizontal floor (μ = ${mu}, g = 10 m/s²) is pulled horizontally by a ${pushAbove} N force. Find its acceleration.`,
    `${acc} m/s²`,
    [
      `${frac(pushAbove, m)} m/s²`,
      `${frac(pushAbove + Math.round(maxF), m)} m/s²`,
      `${pushAbove - Math.round(maxF)} m/s²`,
    ].filter((s) => s !== `${acc} m/s²`),
    [
      `Limiting friction F = μmg = ${mu} × ${R} = ${num(maxF)} N.`,
      `Net force = ${pushAbove} − ${num(maxF)} = ${pushAbove - Math.round(maxF)} N.`,
      `Acceleration a = F_net ÷ m = ${pushAbove - Math.round(maxF)} ÷ ${m} = ${acc} m/s².`,
    ],
    (k) => `${k + 1} m/s²`,
    "Once the pull exceeds μR, use Newton's second law: P − μR = ma.",
  );
};

const frictionCharacteristics: Maker = facts([
  {
    q: "Which of the following does limiting frictional force depend on?",
    a: "The normal reaction and the nature of the two surfaces in contact",
    w: [
      "The surface area in contact only",
      "The speed of sliding only",
      "The colour of the surfaces",
    ],
    why: "Dry friction is proportional to the normal reaction (F = μR) and depends on surface roughness, not apparent contact area.",
  },
  {
    q: "How does the coefficient of dynamic (sliding) friction compare with the coefficient of static (limiting) friction?",
    a: "Dynamic friction is slightly less than limiting static friction",
    w: [
      "Dynamic friction is always double static friction",
      "They are always zero",
      "Dynamic friction is always greater than static friction",
    ],
    why: "It takes slightly more force to start an object sliding than to keep it sliding steadily.",
  },
  {
    q: "If λ is the angle of friction (between the total reaction and the normal reaction at limiting friction), then tan λ equals:",
    a: "μ (the coefficient of limiting friction)",
    w: ["1/μ", "μ²", "mg"],
    why: "Total reaction has components R (normal) and F = μR (parallel), so tan λ = F/R = μ.",
  },
  {
    q: "In which direction does dry friction always act?",
    a: "Parallel to the contact surface, opposing relative motion or tendency to move",
    w: [
      "Perpendicular to the surface, upwards",
      "Always towards the right",
      "In the same direction as the velocity",
    ],
    why: "Friction resists sliding along the boundary between two surfaces.",
  },
]);

const limitingFrictionMaker: Maker = (rng) => {
  const mode = rng.int(0, 1);
  if (mode === 0) {
    // Horizontal block: find μ or F
    const m = rng.pick([5, 8, 10, 12, 15]);
    const mu = rng.pick([0.2, 0.25, 0.3, 0.4, 0.5]);
    const R = m * 10;
    const F = round(mu * R, 1);
    const askMu = rng.int(0, 1) === 1;
    if (askMu) {
      return mk(
        `A horizontal force of ${num(F)} N is just enough to start a ${m} kg block sliding on a rough level floor (g = 10 m/s²). Find the coefficient of limiting friction μ.`,
        num(mu),
        [num(round(F / m, 2)), num(round(R / F, 2)), num(round(mu * 10, 1))].filter((s) => s !== num(mu)),
        [
          `Normal reaction R = mg = ${m} × 10 = ${R} N.`,
          `At limiting equilibrium, μ = F ÷ R = ${num(F)} ÷ ${R} = ${num(mu)}.`,
        ],
        (k) => num(round(mu + 0.1 * k, 2)),
        "Remember to multiply mass by g = 10 m/s² to get weight R before dividing F by R!",
      );
    }
    return mk(
      `A ${m} kg crate sits on a rough level floor with μ = ${mu} (g = 10 m/s²). Find the limiting frictional force.`,
      `${num(F)} N`,
      [`${num(round(mu * m, 2))} N`, `${R} N`, `${num(round(R / mu, 1))} N`],
      [`R = mg = ${m} × 10 = ${R} N.`, `F = μR = ${mu} × ${R} = ${num(F)} N.`],
      (k) => `${num(F + k + 2)} N`,
      "On a flat floor with purely horizontal forces, R = mg and F_max = μmg.",
    );
  }
  // Pulling at 30° above the horizontal reduces normal reaction: R = mg − P sin 30°
  const m = rng.pick([5, 6, 8, 10]);
  const P = rng.pick([20, 30, 40]);
  const R = m * 10 - P / 2;
  const mu = rng.pick([0.2, 0.4, 0.5]);
  const F = round(mu * R, 1);
  return mk(
    `A ${m} kg block on a rough horizontal floor (μ = ${mu}, g = 10 m/s²) is pulled by a ${P} N force angled 30° ABOVE the horizontal. Find the limiting frictional force.`,
    `${num(F)} N`,
    [`${num(round(mu * m * 10, 1))} N`, `${num(round(mu * (m * 10 + P / 2), 1))} N`, `${R} N`],
    [
      `The upward pull reduces the normal reaction: R = mg − P sin 30° = ${m * 10} − ${P}(0.5) = ${R} N.`,
      `Limiting friction F = μR = ${mu} × ${R} = ${num(F)} N.`,
    ],
    (k) => `${num(F + k + 2)} N`,
    "Pulling slightly upwards lowers R (and friction); pushing downwards increases R (and friction)!",
  );
};

const roughInclinedPlane: Maker = (rng) => {
  const mode = rng.int(0, 1);
  if (mode === 0) {
    // On the point of sliding down -> μ = tan α
    const angles: readonly [string, string, string][] = [
      ["30°", "1/√3", "√3"],
      ["45°", "1", "1/2"],
      ["60°", "√3", "1/√3"],
      ["an angle α where sin α = 3/5 and cos α = 4/5", "3/4", "4/3"],
      ["an angle α where sin α = 5/13 and cos α = 12/13", "5/12", "12/5"],
    ];
    const [desc, ans, flip] = rng.pick(angles);
    return mk(
      `A block rests on a rough plane inclined at ${desc} and is just on the point of sliding down under its own weight. Find the coefficient of friction μ.`,
      ans,
      [flip, "1/2", "3/5"].filter((s) => s !== ans),
      [
        `Perpendicular to the plane: R = mg cos α. Along the plane: F = mg sin α.`,
        `At limiting equilibrium, μ = F ÷ R = (mg sin α) ÷ (mg cos α) = tan α = ${ans}.`,
      ],
      (k) => `${k + 2}`,
      "When a body is just about to slide down under gravity alone, μ = tan α (independent of its mass!).",
    );
  }
  // Force parallel to a 3-4-5 rough plane (sin α = 3/5, cos α = 4/5) to just pull UP or hold from sliding DOWN
  const m = rng.pick([5, 10, 15, 20]);
  const W = m * 10;
  const sinPart = (W * 3) / 5; // mg sin α
  const cosPart = (W * 4) / 5; // R = mg cos α
  const mu = rng.pick([0.25, 0.5]);
  const fric = round(mu * cosPart, 1);
  const pullUp = rng.int(0, 1) === 0;
  const P = pullUp ? sinPart + fric : sinPart - fric;
  return withBoard(
    mk(
      `A ${m} kg block sits on a rough plane inclined at α (sin α = 3/5, cos α = 4/5) with μ = ${mu} (g = 10 m/s²). Find the force parallel to the plane needed to ${pullUp ? "just start pulling the block UP" : "just prevent the block from sliding DOWN"}.`,
      `${num(P)} N`,
      [
        `${num(pullUp ? sinPart - fric : sinPart + fric)} N`,
        `${num(sinPart)} N`,
        `${num(cosPart + fric)} N`,
      ],
      [
        `Weight W = ${W} N. Component down the slope: W sin α = ${W} × 3/5 = ${sinPart} N.`,
        `Normal reaction R = W cos α = ${W} × 4/5 = ${cosPart} N, so limiting friction F = μR = ${mu} × ${cosPart} = ${num(fric)} N.`,
        pullUp
          ? `Pulling UP fights BOTH weight and friction: P = ${sinPart} + ${num(fric)} = ${num(P)} N.`
          : `Preventing downward slip lets friction HELP you: P = ${sinPart} − ${num(fric)} = ${num(P)} N.`,
      ],
      (k) => `${num(P + k + 2)} N`,
      "Up the plane: friction acts DOWN (P = mg sin α + μmg cos α). Holding from slipping down: friction acts UP (P = mg sin α − μmg cos α).",
    ),
    {
      kind: "table",
      headers: ["Component", "Formula", "Value"],
      rows: [
        { c: ["Down slope", "mg sin α", `${sinPart} N`] },
        { c: ["Normal R", "mg cos α", `${cosPart} N`] },
        { c: ["Friction F", "μR", `${num(fric)} N (${pullUp ? "down" : "up"})`] },
        { c: ["Required force P", pullUp ? "mg sin α + F" : "mg sin α − F", `${num(P)} N`], line: true, answer: true },
      ],
    },
  );
};

const C14: SyllabusChapter = {
  n: 14,
  title: "Friction",
  term: 3,
  world: "motor-park",
  sections: [
    { title: "Basic concept", makers: [frictionBasicTrap] },
    { title: "Characteristics of frictional forces", makers: [frictionCharacteristics] },
    { title: "Coefficient of limiting friction", makers: [limitingFrictionMaker] },
    { title: "Forces acting on a body placed on a rough inclined plane", makers: [roughInclinedPlane] },
  ],
};

// ---------------- Chapter 15: Mathematical modelling ----------------

const modellingConceptFacts: Maker = facts([
  {
    q: "What is the first step when building a mathematical model of a real-life problem?",
    a: "Identify the problem clearly and state simplifying assumptions",
    w: [
      "Solve a quadratic equation immediately",
      "Ignore all data and guess an answer",
      "Draw a pie chart of the final result",
    ],
    why: "Clear problem definition and explicit assumptions decide which variables matter before any equation is written.",
  },
  {
    q: "After deriving predictions from a mathematical model, what must be done before trusting it?",
    a: "Validate the predictions against real-world data and refine if needed",
    w: [
      "Delete all variables from the formula",
      "Assume the model is exact forever",
      "Replace every constant with zero",
    ],
    why: "Validation checks whether the simplifying assumptions hold well enough in reality.",
  },
  {
    q: "Why do mathematical models use simplifying assumptions?",
    a: "To keep the main behaviour manageable without losing essential accuracy",
    w: [
      "To make the final answer random",
      "To avoid using any algebra",
      "Because real numbers cannot be measured",
    ],
    why: "Real systems have countless minor effects; good models capture the dominant factors first.",
  },
  {
    q: "If a model's predictions consistently disagree with new observations, the best response is to:",
    a: "revise the assumptions and update the model",
    w: [
      "discard the observations",
      "keep the same model unchanged",
      "multiply every output by 10",
    ],
    why: "Mathematical modelling is cyclic: test → spot mismatch → refine assumptions → re-test.",
  },
]);

const modellingUsesMaker: Maker = (rng) => {
  const mode = rng.int(0, 1);
  if (mode === 0) {
    const fixedCost = rng.pick([2000, 3000, 5000, 6000]);
    const unitCost = rng.pick([150, 200, 250, 300]);
    const qty = rng.pick([10, 20, 30, 40]);
    const total = fixedCost + unitCost * qty;
    return mk(
      `A tailor models weekly cost (in ₦) as C(n) = ${fixedCost} + ${unitCost}n for n shirts. Use the model to forecast the cost of sewing ${qty} shirts.`,
      `₦${total.toLocaleString("en-GB")}`,
      [
        `₦${(fixedCost + unitCost).toLocaleString("en-GB")}`,
        `₦${(unitCost * qty).toLocaleString("en-GB")}`,
        `₦${(fixedCost * qty + unitCost).toLocaleString("en-GB")}`,
      ],
      [
        `Substitute n = ${qty} into C(n) = ${fixedCost} + ${unitCost}n.`,
        `C(${qty}) = ${fixedCost} + ${unitCost} × ${qty} = ₦${total.toLocaleString("en-GB")}.`,
      ],
      (k) => `₦${(total + 500 * k).toLocaleString("en-GB")}`,
      "Models let planners forecast costs and test “what-if” quantities before spending money.",
    );
  }
  return facts([
    {
      q: "Which of the following is a major advantage of using a mathematical model in engineering or economics?",
      a: "Testing scenarios safely and cheaply before building or spending",
      w: [
        "Eliminating the need for any real measurements",
        "Guaranteeing 100% zero error in every situation",
        "Replacing all physical laws with guesses",
      ],
      why: "Models enable safe simulation, forecasting, and optimization at a fraction of real-trial cost.",
    },
    {
      q: "Using a traffic-flow model to choose green-light timings before changing road signals is an example of:",
      a: "decision-making and optimization through modelling",
      w: ["random guessing", "pure geometry", "data deletion"],
      why: "Planners simulate outcomes first to pick timings that cut congestion.",
    },
    {
      q: "Predicting next year's electricity demand from past usage and population growth illustrates the use of modelling for:",
      a: "forecasting and capacity planning",
      w: ["factorising polynomials", "measuring angles", "solving friction problems"],
      why: "Forecasting helps utilities size generators and grids ahead of demand.",
    },
    {
      q: "Changing one parameter in a model to see how much the output shifts is known as:",
      a: "sensitivity analysis",
      w: ["random sampling", "dimensional error", "extrapolation bias"],
      why: "Sensitivity analysis reveals which assumptions matter most to the conclusions.",
    },
  ])(rng);
};

const modellingExamples: Maker = (rng) => {
  const mode = rng.int(0, 2);
  if (mode === 0) {
    // Exponential population growth P(t) = P0 (1 + r)^2
    const p0 = rng.pick([400, 500, 800, 1000, 2000]);
    const rPct = rng.pick([10, 20]);
    const factor = 1 + rPct / 100;
    const p2 = Math.round(p0 * factor * factor);
    const linearTrap = Math.round(p0 * (1 + (2 * rPct) / 100));
    return mk(
      `A town's population is modelled by P(t) = ${p0}(${factor})ᵗ, where t is in years. Predict the population after 2 years.`,
      p2.toLocaleString("en-GB"),
      [linearTrap.toLocaleString("en-GB"), Math.round(p0 * factor).toLocaleString("en-GB"), (p0 * 2).toLocaleString("en-GB")],
      [
        `Substitute t = 2: P(2) = ${p0} × (${factor})² = ${p0} × ${round(factor * factor, 2)}.`,
        `= ${p2.toLocaleString("en-GB")}.`,
      ],
      (k) => (p2 + 50 * k).toLocaleString("en-GB"),
      "In exponential growth, year 2 grows on top of year 1's total — it is higher than simple linear addition.",
    );
  }
  if (mode === 1) {
    // Half-life decay model N(t) = N0 (1/2)^(t / T)
    const steps = rng.pick([2, 3, 4]);
    const T = rng.pick([2, 3, 5]);
    const endVal = rng.pick([5, 10, 15, 20]);
    const n0 = endVal * 2 ** steps;
    const t = steps * T;
    return mk(
      `A medicine's concentration decays with half-life ${T} hours according to N(t) = ${n0}(1/2)^(t/${T}). Find the concentration after ${t} hours.`,
      `${endVal} mg`,
      [`${endVal * 2} mg`, `${num(round(n0 / steps, 1))} mg`, `${Math.max(1, n0 - steps * 20)} mg`],
      [
        `Number of half-lives = ${t} ÷ ${T} = ${steps}.`,
        `N(${t}) = ${n0} × (1/2)^${steps} = ${n0} ÷ ${2 ** steps} = ${endVal} mg.`,
      ],
      (k) => `${endVal + k + 3} mg`,
      "Each half-life cuts the remaining amount in half: divide by 2 once per half-life.",
    );
  }
  // Linear depreciation V(t) = V0 - d t
  const v0 = rng.pick([80000, 100000, 120000, 150000]);
  const d = rng.pick([10000, 12000, 15000]);
  const t = rng.pick([3, 4, 5]);
  const val = v0 - d * t;
  return mk(
    `A generator's value (in ₦) after t years is modelled by V(t) = ${v0.toLocaleString("en-GB")} − ${d.toLocaleString("en-GB")}t. Find its value after ${t} years.`,
    `₦${val.toLocaleString("en-GB")}`,
    [
      `₦${(v0 + d * t).toLocaleString("en-GB")}`,
      `₦${(v0 - d).toLocaleString("en-GB")}`,
      `₦${(d * t).toLocaleString("en-GB")}`,
    ],
    [
      `Total depreciation over ${t} years = ${d.toLocaleString("en-GB")} × ${t} = ${(d * t).toLocaleString("en-GB")}.`,
      `V(${t}) = ${v0.toLocaleString("en-GB")} − ${(d * t).toLocaleString("en-GB")} = ₦${val.toLocaleString("en-GB")}.`,
    ],
    (k) => `₦${(val - 2000 * k).toLocaleString("en-GB")}`,
    "Linear depreciation subtracts the same fixed amount every year.",
  );
};

const modellingVariables: Maker = facts([
  {
    q: "In the cost model C(x) = 4,000 + 250x (where x is units made), which quantity is the INDEPENDENT variable?",
    a: "x (the number of units made)",
    w: ["C (the total cost)", "4,000 (the fixed cost)", "250 (the unit cost)"],
    why: "You choose or vary x freely, and the dependent variable C responds to it.",
  },
  {
    q: "In the growth model P(t) = P₀ e^(kt), what role do P₀ and k play?",
    a: "Parameters (constants fixed for a given population)",
    w: ["Dependent variables", "Independent variables", "Random errors"],
    why: "t is the independent variable, P is the dependent variable, and P₀, k are model parameters.",
  },
  {
    q: "In the stopping-distance model d = 0.7v + 0.05v², which quantity is the DEPENDENT variable?",
    a: "d (the stopping distance)",
    w: ["v (the speed)", "0.7", "0.05"],
    why: "Stopping distance d depends on the vehicle's speed v.",
  },
  {
    q: "In a cooling model T(t) = 25 + 60e^(−0.1t), what does the constant 25 represent physically?",
    a: "The surrounding room temperature as t gets large",
    w: ["The starting temperature at t = 0", "The time in minutes", "The cooling rate"],
    why: "As t → ∞, e^(−0.1t) → 0, so T(t) approaches 25°C (room temperature).",
  },
]);

const modellingApplication: Maker = (rng) => {
  // Break-even modelling: Revenue p*x = Fixed F + Variable v*x => x = F / (p - v)
  const margin = rng.pick([100, 150, 200, 250, 300]);
  const v = rng.pick([200, 300, 400, 500]);
  const p = v + margin;
  const x = rng.pick([20, 30, 40, 50, 60]);
  const F = margin * x;
  const askProfit = rng.int(0, 1) === 1;
  if (!askProfit) {
    return withBoard(
      mk(
        `A small press has fixed weekly cost ₦${F.toLocaleString("en-GB")} and variable cost ₦${v} per book. Each book sells for ₦${p}. How many books must be sold to break even?`,
        `${x} books`,
        [`${Math.round(F / p)} books`, `${Math.round(F / v)} books`, `${x + 10} books`].filter((s) => s !== `${x} books`),
        [
          `Cost C(x) = ${F} + ${v}x; Revenue R(x) = ${p}x.`,
          `At break-even, R(x) = C(x): ${p}x = ${F} + ${v}x ⇒ ${margin}x = ${F}.`,
          `x = ${F} ÷ ${margin} = ${x} books.`,
        ],
        (k) => `${x + 5 * k} books`,
        "Break-even quantity = Fixed cost ÷ (Selling price − Variable cost per unit).",
      ),
      {
        kind: "table",
        headers: ["Quantity", "Expression", "Value"],
        rows: [
          { c: ["Contribution per book", `₦${p} − ₦${v}`, `₦${margin}`] },
          { c: ["Fixed cost", "Weekly overhead", `₦${F.toLocaleString("en-GB")}`] },
          { c: ["Break-even x", `Fixed ÷ Contribution`, `${x} books`], line: true, answer: true },
        ],
      },
    );
  }
  const sold = x + rng.pick([10, 20, 30]);
  const profit = margin * (sold - x);
  return mk(
    `A business has cost C(x) = ${F.toLocaleString("en-GB")} + ${v}x and revenue R(x) = ${p}x (in ₦). Find the weekly profit when ${sold} items are sold.`,
    `₦${profit.toLocaleString("en-GB")}`,
    [
      `₦${(p * sold).toLocaleString("en-GB")}`,
      `₦${(margin * sold).toLocaleString("en-GB")}`,
      `₦${(profit + F).toLocaleString("en-GB")}`,
    ],
    [
      `Profit P(x) = R(x) − C(x) = ${margin}x − ${F.toLocaleString("en-GB")}.`,
      `At x = ${sold}: P(${sold}) = ${margin}(${sold}) − ${F.toLocaleString("en-GB")} = ₦${profit.toLocaleString("en-GB")}.`,
    ],
    (k) => `₦${(profit + 1000 * k).toLocaleString("en-GB")}`,
    "Profit = Revenue − Total Cost = (p − v)x − Fixed cost.",
  );
};

const C15: SyllabusChapter = {
  n: 15,
  title: "Mathematical modelling",
  term: 3,
  world: "market",
  sections: [
    { title: "Concept of mathematical modelling", makers: [modellingConceptFacts] },
    { title: "Uses of mathematical modelling", makers: [modellingUsesMaker] },
    { title: "Examples of mathematical models", makers: [modellingExamples] },
    { title: "Variables in mathematical models", makers: [modellingVariables] },
    { title: "Application of mathematical modelling", makers: [modellingApplication] },
  ],
};

// ---------------- Chapter 16: Game theory ----------------

const gameIntroFacts: Maker = facts([
  {
    q: "What does game theory primarily study?",
    a: "Strategic decision-making when outcomes depend on the choices of competing players",
    w: [
      "Only board games played by chance with dice",
      "Differentiating trigonometric functions",
      "Measuring angles in polygons",
    ],
    why: "Game theory models conflict and cooperation among rational decision-makers.",
  },
  {
    q: "Which assumption is standard for players in basic game theory?",
    a: "Each player is rational and tries to maximise their own payoff (or minimise their loss)",
    w: [
      "Players pick moves completely blindly without knowing payoffs",
      "Players always help their opponent win",
      "Only one player is allowed to choose a strategy",
    ],
    why: "Rationality means each player chooses the best possible response knowing the opponent will do the same.",
  },
  {
    q: "Two rival supermarkets setting prices while anticipating each other's reaction is an application of:",
    a: "game theory",
    w: ["conic sections", "approximate integration", "rotational equilibrium"],
    why: "Each firm's profit depends jointly on its own price and its rival's price.",
  },
  {
    q: "In a two-person competitive game, a player's complete plan of action is called a:",
    a: "strategy",
    w: ["determinant", "modulus", "directrix"],
    why: "A strategy specifies the choice a player makes in the game.",
  },
]);

const gameTermsFacts: Maker = facts([
  {
    q: "When is a two-person zero-sum game called a FAIR game?",
    a: "When the value of the game is 0",
    w: ["When every entry in the matrix is positive", "When Player A always wins", "When there are only two rows"],
    why: "Value V = 0 means neither player has a long-run advantage when both play optimally.",
  },
  {
    q: "What is the difference between a pure strategy and a mixed strategy?",
    a: "A pure strategy always picks one fixed move; a mixed strategy chooses moves with set probabilities",
    w: [
      "A pure strategy uses fractions; a mixed strategy uses whole numbers",
      "A pure strategy is only for Player B",
      "There is no difference",
    ],
    why: "Games with a saddle point have pure-strategy solutions; games without one need mixed probabilities.",
  },
  {
    q: "If every payoff in row A₁ is strictly less than the matching payoff in row A₂, row A₁ is said to be:",
    a: "dominated by row A₂ (and can be deleted)",
    w: ["a saddle point", "the value of the game", "a minimax strategy"],
    why: "Player A (maximiser) would never choose a row that always pays less than another available row.",
  },
  {
    q: "In a payoff matrix written for Player A, what does an entry of −4 mean in a zero-sum game?",
    a: "Player A loses 4 units and Player B gains 4 units",
    w: [
      "Both players lose 4 units",
      "Player A gains 4 units",
      "The game ends in a draw",
    ],
    why: "In a zero-sum game, A's loss is B's exact gain.",
  },
]);

const gameTypesFacts: Maker = facts([
  {
    q: "In a two-person ZERO-SUM game, the sum of Player A's payoff and Player B's payoff is always:",
    a: "zero",
    w: ["one", "positive", "equal to the number of strategies"],
    why: "Zero-sum means whatever one player wins, the other loses: gain_A + gain_B = 0.",
  },
  {
    q: "A game whose maximin equals its minimax (so it has a saddle point) is called:",
    a: "strictly determined",
    w: ["non-strictly determined", "non-zero-sum", "an infinite game"],
    why: "A strictly determined game has an optimal pure strategy for each player at its saddle point.",
  },
  {
    q: "A two-person zero-sum game where maximin < minimax has:",
    a: "no saddle point, so it requires mixed strategies",
    w: ["two different values of the game", "no solution at all", "a pure saddle-point solution"],
    why: "When maximin < minimax, the true value V lies strictly between them and is reached with mixed strategies.",
  },
  {
    q: "Two firms whose joint advertising expands the whole market so BOTH earn higher profit are in a:",
    a: "non-zero-sum game",
    w: ["two-person zero-sum game", "fair zero-sum game", "pure dominance game"],
    why: "When total gains do not add to zero, the game is non-zero-sum.",
  },
]);

const payoffMatrixMaker: Maker = (rng) => {
  const a11 = rng.int(-3, 7);
  const a12 = rng.int(-3, 7);
  const a21 = rng.int(-3, 7);
  const a22 = rng.int(-3, 7);
  const row = rng.int(1, 2);
  const col = rng.int(1, 2);
  const rSub = row === 1 ? "₁" : "₂";
  const cSub = col === 1 ? "₁" : "₂";
  const entry = row === 1 ? (col === 1 ? a11 : a12) : col === 1 ? a21 : a22;
  const askB = rng.int(0, 1) === 1;
  const ans = askB ? -entry : entry;
  return withBoard(
    mk(
      `A two-person zero-sum payoff matrix for Player A has row A₁ = (${signed(a11)}, ${signed(a12)}) and row A₂ = (${signed(a21)}, ${signed(a22)}) against columns B₁ and B₂. If A plays A${rSub} and B plays B${cSub}, what is Player ${askB ? "B's" : "A's"} payoff?`,
      signed(ans),
      [signed(-ans), signed(entry + 2), signed(a11 + a22)].filter((s) => s !== signed(ans)),
      [
        `Row A${rSub}, column B${cSub} gives ${signed(entry)} for Player A.`,
        askB ? `Because the game is zero-sum, Player B's payoff is the negative: −(${signed(entry)}) = ${signed(ans)}.` : `So Player A's payoff is ${signed(entry)}.`,
      ],
      (k) => signed(ans + k + 3),
      "Payoff tables show Row Player A's gains; Column Player B's payoff in a zero-sum game is the negative of the entry.",
    ),
    {
      kind: "table",
      layout: "place",
      headers: ["A \\ B", "B₁", "B₂"],
      rows: [
        { c: ["A₁", signed(a11), signed(a12)], answer: row === 1 },
        { c: ["A₂", signed(a21), signed(a22)], answer: row === 2 },
      ],
      note: `Cell (A${rSub}, B${cSub}) = ${signed(entry)} for A, ${signed(-entry)} for B.`,
    },
  );
};

const maximinMinimaxMaker: Maker = (rng) => {
  // 2×3 payoff matrix; compute maximin (A) or minimax (B)
  const r1 = [rng.int(-2, 8), rng.int(-2, 8), rng.int(-2, 8)];
  const r2 = [rng.int(-2, 8), rng.int(-2, 8), rng.int(-2, 8)];
  const rowMin1 = Math.min(...r1);
  const rowMin2 = Math.min(...r2);
  const maximin = Math.max(rowMin1, rowMin2);
  const colMax = [0, 1, 2].map((j) => Math.max(r1[j], r2[j]));
  const minimax = Math.min(...colMax);
  const askMaximin = rng.int(0, 1) === 0;
  const ans = askMaximin ? maximin : minimax;
  const wrong1 = askMaximin ? Math.min(rowMin1, rowMin2) : Math.max(...colMax);
  const wrong2 = askMaximin ? Math.max(...r1, ...r2) : Math.min(...r1, ...r2);
  return withBoard(
    mk(
      `A zero-sum payoff matrix for Player A has row A₁ = (${r1.map(signed).join(", ")}) and row A₂ = (${r2.map(signed).join(", ")}). Find the ${askMaximin ? "maximin value (for Player A)" : "minimax value (for Player B)"}.`,
      signed(ans),
      [signed(wrong1), signed(wrong2), signed(askMaximin ? minimax : maximin)].filter((s) => s !== signed(ans)),
      [
        `Row minima: min(A₁) = ${signed(rowMin1)}, min(A₂) = ${signed(rowMin2)} ⇒ maximin = max(${signed(rowMin1)}, ${signed(rowMin2)}) = ${signed(maximin)}.`,
        `Column maxima: (${colMax.map(signed).join(", ")}) ⇒ minimax = min(${colMax.map(signed).join(", ")}) = ${signed(minimax)}.`,
      ],
      (k) => signed(ans + k + 2),
      "Maximin = largest of the row minimums (A's guaranteed floor). Minimax = smallest of the column maximums (B's guaranteed ceiling).",
    ),
    {
      kind: "table",
      headers: ["A \\ B", "B₁", "B₂", "B₃", "Row min"],
      rows: [
        { c: ["A₁", signed(r1[0]), signed(r1[1]), signed(r1[2]), signed(rowMin1)] },
        { c: ["A₂", signed(r2[0]), signed(r2[1]), signed(r2[2]), signed(rowMin2)] },
        { c: ["Col max", signed(colMax[0]), signed(colMax[1]), signed(colMax[2]), `Maximin ${signed(maximin)}, Minimax ${signed(minimax)}`], line: true, answer: true },
      ],
    },
  );
};

const saddlePointSolution: Maker = (rng) => {
  // Construct a guaranteed saddle point v at (saddleRow, saddleCol) in a 2×3 matrix:
  // v is minimum in its row and maximum in its column!
  const v = rng.int(1, 6);
  const sRow = rng.int(0, 1);
  const sCol = rng.int(0, 2);
  const grid: [number[], number[]] = [
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (let j = 0; j < 3; j++) {
    if (j === sCol) {
      grid[sRow][j] = v;
      grid[1 - sRow][j] = v - rng.int(1, 4); // strictly smaller so v is col max
    } else {
      grid[sRow][j] = v + rng.int(1, 5); // strictly larger so v is row min
      grid[1 - sRow][j] = v + rng.int(-3, 4);
    }
  }
  const r1 = grid[0];
  const r2 = grid[1];
  const rowMin1 = Math.min(...r1);
  const rowMin2 = Math.min(...r2);
  const colMax = [0, 1, 2].map((j) => Math.max(r1[j], r2[j]));
  const askPair = rng.int(0, 1) === 1;
  const ans = askPair ? `(A${sRow + 1}, B${sCol + 1}), value ${signed(v)}` : signed(v);
  return withBoard(
    mk(
      `Solve the strictly determined zero-sum game with rows A₁ = (${r1.map(signed).join(", ")}) and A₂ = (${r2.map(signed).join(", ")}). Find ${askPair ? "the saddle point and value of the game" : "the value of the game"}.`,
      ans,
      askPair
        ? [
            `(A${2 - sRow}, B${sCol + 1}), value ${signed(grid[1 - sRow][sCol])}`,
            `(A${sRow + 1}, B${((sCol + 1) % 3) + 1}), value ${signed(grid[sRow][(sCol + 1) % 3])}`,
            "No saddle point",
          ]
        : [signed(grid[1 - sRow][sCol]), signed(grid[sRow][(sCol + 1) % 3]), signed(Math.max(...r1, ...r2))].filter((s) => s !== signed(v)),
      [
        `Row minima: A₁ → ${signed(rowMin1)}, A₂ → ${signed(rowMin2)}. So maximin = ${signed(v)}.`,
        `Column maxima: (${colMax.map(signed).join(", ")}). So minimax = ${signed(v)}.`,
        `Maximin = minimax = ${signed(v)} at (A${sRow + 1}, B${sCol + 1}), so the game has a saddle point with value ${signed(v)}.`,
      ],
      (k) => (askPair ? `(A1, B2), value ${signed(v + k + 1)}` : signed(v + k + 2)),
      "A saddle point is simultaneously the smallest number in its row and the largest number in its column.",
    ),
    {
      kind: "table",
      headers: ["A \\ B", "B₁", "B₂", "B₃", "Row min"],
      rows: [
        { c: ["A₁", signed(r1[0]), signed(r1[1]), signed(r1[2]), signed(rowMin1)] },
        { c: ["A₂", signed(r2[0]), signed(r2[1]), signed(r2[2]), signed(rowMin2)] },
        { c: ["Col max", signed(colMax[0]), signed(colMax[1]), signed(colMax[2]), `Saddle = ${signed(v)}`], line: true, answer: true },
      ],
    },
  );
};

const mixedStrategiesMaker: Maker = (rng) => {
  // Construct 2×2 [[a, b], [c, d]] with NO saddle point: a > b, a > c, d > b, d > c
  // Then denom = (a + d) - (b + c) > 0, p(A1) = (d - c)/denom, q(B1) = (d - b)/denom, V = (ad - bc)/denom
  const b = rng.int(1, 4);
  const c = rng.int(1, 4);
  const base = Math.max(b, c);
  const a = base + rng.int(1, 5);
  const d = base + rng.int(1, 5);
  const denom = a + d - (b + c);
  const oddA1 = d - c;
  const oddA2 = a - b;
  const oddB1 = d - b;
  const oddB2 = a - c;
  const pAns = frac(oddA1, denom);
  const qAns = frac(oddB1, denom);
  const vAns = frac(a * d - b * c, denom);
  const ask = rng.pick(["value", "p", "q"] as const);
  const ans = ask === "value" ? vAns : ask === "p" ? pAns : qAns;
  const promptQ =
    ask === "value"
      ? "the value of the game V"
      : ask === "p"
        ? "Player A's optimal probability of playing row A₁"
        : "Player B's optimal probability of playing column B₁";
  const wrongs =
    ask === "value"
      ? [frac(a + b + c + d, 4), frac(a * d + b * c, denom), frac(Math.max(b, c), 1)].filter((s) => s !== ans)
      : ask === "p"
        ? [frac(oddA2, denom), frac(oddB1, denom), "1/2"].filter((s) => s !== ans)
        : [frac(oddB2, denom), frac(oddA1, denom), "1/2"].filter((s) => s !== ans);
  return withBoard(
    mk(
      `A 2 × 2 zero-sum game has no saddle point: row A₁ = (${a}, ${b}) and row A₂ = (${c}, ${d}). Find ${promptQ}.`,
      ans,
      wrongs,
      [
        `Row oddments: |${c} − ${d}| = ${oddA1} (for A₁) and |${a} − ${b}| = ${oddA2} (for A₂), sum = ${denom}.`,
        `Column oddments: |${b} − ${d}| = ${oddB1} (for B₁) and |${a} − ${c}| = ${oddB2} (for B₂), sum = ${denom}.`,
        ask === "value"
          ? `V = (ad − bc) ÷ [(a + d) − (b + c)] = (${a * d} − ${b * c}) ÷ ${denom} = ${vAns}.`
          : ask === "p"
            ? `P(A₁) = ${oddA1} ÷ ${denom} = ${pAns}.`
            : `P(B₁) = ${oddB1} ÷ ${denom} = ${qAns}.`,
      ],
      (k) => frac(k + 1, denom + 1),
      "Oddments trick for 2 × 2 games: subtract across each row and SWAP the differences to get A's weights; V = (ad − bc) ÷ [(a + d) − (b + c)].",
    ),
    {
      kind: "table",
      headers: ["A \\ B", "B₁", "B₂", "A oddment"],
      rows: [
        { c: ["A₁", String(a), String(b), `${oddA1} (p = ${pAns})`] },
        { c: ["A₂", String(c), String(d), `${oddA2} (1 − p = ${frac(oddA2, denom)})`] },
        { c: ["B oddment", `${oddB1} (q = ${qAns})`, `${oddB2}`, `V = ${vAns}`], line: true, answer: true },
      ],
    },
  );
};

const C16: SyllabusChapter = {
  n: 16,
  title: "Game theory",
  term: 3,
  world: "market",
  sections: [
    { title: "Introduction to game theory", makers: [gameIntroFacts] },
    { title: "Definition of terms", makers: [gameTermsFacts] },
    { title: "Types of games", makers: [gameTypesFacts] },
    { title: "Payoff matrix", makers: [payoffMatrixMaker] },
    { title: "Maximin and minimax principles", makers: [maximinMinimaxMaker] },
    { title: "Solution of games", makers: [saddlePointSolution] },
    { title: "Games with mixed strategies", makers: [mixedStrategiesMaker] },
  ],
};

export const FM3_PART3: SyllabusChapter[] = [C12, C13, C14, C15, C16];
