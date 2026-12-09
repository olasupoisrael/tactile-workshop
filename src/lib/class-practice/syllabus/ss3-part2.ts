// src/lib/class-practice/syllabus/ss3-part2.ts
// SSS 3 Chapters 8–14 (New Concept Mathematics SS 3, second term): longitude
// and latitude, coordinate geometry, the straight line, inequalities,
// differentiation, integration and binary operations.
import type { Rng } from "@/lib/curriculum/types";
import { coordFigure, twoLinesFigure } from "@/lib/geometry/coord-figures";
import { earthSliceFigure, globeFigure, polarViewFigure } from "@/lib/geometry/globe";
import { commas, frac, lead, lin, nonZero, num, options, quad, signed, sup, term } from "./helpers";
import { SS1_PLANE_MENSURATION } from "./ss1-trig-mensuration";
import { SS2_GRADIENT } from "./ss2-algebra";
import { SS2_INEQUALITIES } from "./ss2-reasoning";
import type { SyllabusChapter } from "./types";

const R = 6400;
const PI = 22 / 7;
const rad = (d: number) => (d * Math.PI) / 180;
const km = (x: number) => `${commas(Math.round(x))} km`;
const lat = (d: number) => (d === 0 ? "0°" : `${Math.abs(d)}°${d > 0 ? "N" : "S"}`);
const lng = (d: number) => (d === 0 ? "0°" : `${Math.abs(d)}°${d > 0 ? "E" : "W"}`);
const PIT = "Take π = 22/7 and the radius of the earth R = 6400 km.";

export const SS3_LATITUDE: SyllabusChapter = {
  n: 8,
  title: "Longitude and latitude",
  term: 2,
  world: "motor-park",
  sections: [
    {
      title: "The earth as a sphere: poles, axis and great circles",
      makers: [
        (rng) => {
          const f = rng.pick([
            {
              q: "Which of these is a great circle?",
              a: "The equator",
              w: ["The parallel of latitude 30°N", "The Tropic of Cancer (23½°N)", "The Arctic Circle"],
            },
            {
              q: "Lines of longitude (meridians) run from:",
              a: "the North Pole to the South Pole",
              w: [
                "east to west round the earth",
                "the equator to the Tropic of Cancer",
                "Greenwich to the equator only",
              ],
            },
            { q: "The prime (Greenwich) meridian is the longitude:", a: "0°", w: ["90°E", "180°", "0° latitude"] },
            {
              q: "Parallels of latitude are:",
              a: "circles parallel to the equator, smaller towards the poles",
              w: ["great circles through both poles", "all the same size as the equator", "lines joining the poles"],
            },
            { q: "The latitude of the North Pole is:", a: "90°N", w: ["0°", "180°N", "90°E"] },
          ]);
          return {
            prompt: f.q,
            options: [f.a, f.w[0], f.w[1], f.w[2]],
            steps: [
              `${f.a.charAt(0).toUpperCase()}${f.a.slice(1)}.`,
              "A great circle has its centre at the centre of the earth: the equator and every meridian circle are great circles.",
            ],
          };
        },
      ],
    },
    {
      title: "Angles of latitude and longitude (differences and time)",
      makers: [
        (rng) => {
          const a = nonZero(rng, -8, 8) * 5;
          let b = nonZero(rng, -8, 8) * 5;
          if (b === a) b = -a;
          const d = Math.abs(a - b);
          return {
            prompt: `Find the difference in longitude between P(${lat(rng.int(1, 6) * 10)}, ${lng(a)}) and Q(${lat(rng.int(1, 6) * 10)}, ${lng(b)}).`,
            figure: polarViewFigure({
              rays: [
                { name: "P", lon: a },
                { name: "Q", lon: b },
              ],
              angles: [{ a: "P", b: "Q", label: "?" }],
              tags: [
                { name: "P", text: lng(a) },
                { name: "Q", text: lng(b) },
              ],
              alt: `Looking down on the North Pole: P on ${lng(a)}, Q on ${lng(b)}.`,
            }),
            options: options(
              `${d}°`,
              [
                `${Math.abs(Math.abs(a) - Math.abs(b)) || d + 10}°`,
                `${Math.abs(a) + Math.abs(b) + 10}°`,
                `${360 - d}°`,
              ],
              (k) => `${d + 5 * k}°`,
            ),
            steps: [
              a > 0 === b > 0
                ? "Both are on the same side of Greenwich: subtract."
                : "They are on opposite sides of Greenwich: add.",
              `Difference = ${d}°.`,
            ],
            tip: "Same side (both E or both N): subtract. Opposite sides: add.",
          };
        },
        (rng) => {
          const d = rng.int(1, 8) * 15;
          const east = rng.next() < 0.5;
          const h = rng.int(6, 15);
          const t = h + (east ? 1 : -1) * (d / 15);
          return {
            prompt: `When it is ${h}:00 at Greenwich (0°), what is the local time at a town on longitude ${d}°${east ? "E" : "W"}?`,
            figure: polarViewFigure({
              rays: [{ name: "T", lon: east ? d : -d }],
              angles: [{ a: "G", b: "T", label: `${d}°` }],
              alt: `Looking down on the North Pole: the town T is ${d}° ${east ? "east" : "west"} of Greenwich.`,
            }),
            options: options(
              `${((t % 24) + 24) % 24}:00`,
              [`${(((h + (east ? -1 : 1) * (d / 15)) % 24) + 24) % 24}:00`, `${h}:00`, `${(h + d / 15 + 2) % 24}:00`],
              (k) => `${(t + k + 24) % 24}:00`,
            ),
            steps: [
              "The earth turns 360° in 24 hours, so 15° = 1 hour.",
              `${d}° = ${d / 15} hour${d === 15 ? "" : "s"}. Places east are ahead; places west are behind.`,
              `Local time = ${((t % 24) + 24) % 24}:00.`,
            ],
          };
        },
      ],
    },
    {
      title: "Radius of a parallel of latitude",
      makers: [
        (rng) => {
          const t = rng.int(1, 8) * 10;
          const r = R * Math.cos(rad(t));
          return {
            prompt: `Find the radius of the parallel of latitude ${t}°N, to the nearest km. (R = 6400 km)`,
            figure: earthSliceFigure({
              places: [{ name: "P", lat: t }],
              parallelAt: { name: "P", r: "r = ?", R: "6400 km", theta: `${t}°` },
              alt: `Slice through the poles: the parallel ${t}°N has radius r.`,
            }),
            options: options(km(r), [km(R * Math.sin(rad(t))), km(R - t * 10), km(R / Math.cos(rad(t)))], (k) =>
              km(r + 100 * k),
            ),
            steps: ["The radius of the circle of latitude θ is r = R cos θ.", `r = 6400 × cos ${t}° = ${km(r)}.`],
            tip: "Latitude circles shrink as you go towards the poles: r = R cos θ.",
          };
        },
      ],
    },
    {
      title: "Length of an arc of a circle (revision)",
      makers: SS1_PLANE_MENSURATION.sections.find((s) => s.title === "Length of an arc")!.makers,
    },
    {
      title: "Distance along a great circle (a meridian)",
      makers: [
        (rng) => {
          const a = rng.int(-6, 8) * 5;
          let b = rng.int(-6, 8) * 5;
          if (b === a) b = a + 15;
          const d = Math.abs(a - b);
          const long = rng.pick([0, 15, 20, 36, 45]) * (rng.next() < 0.5 ? 1 : -1);
          const dist = (d / 360) * 2 * PI * R;
          return {
            prompt: `P(${lat(a)}, ${lng(long)}) and Q(${lat(b)}, ${lng(long)}) are on the same meridian. Find the distance PQ along the meridian, to the nearest km. ${PIT}`,
            figure: earthSliceFigure({
              places: [
                { name: "P", lat: a },
                { name: "Q", lat: b },
              ],
              arcs: [{ from: a, to: b }],
              tags: [
                { name: "P", text: lat(a) },
                { name: "Q", text: lat(b) },
              ],
              alt: `Slice along the meridian: P at ${lat(a)} and Q at ${lat(b)}.`,
            }),
            options: options(
              km(dist),
              [
                km((d / 360) * PI * R),
                km((d / 360) * 2 * PI * R * Math.cos(rad(Math.max(Math.abs(a), Math.abs(b))))),
                km((d / 180) * 2 * PI * R),
              ],
              (k) => km(dist + 50 * k),
            ),
            steps: [
              `Angle between them at the centre = difference in latitude = ${d}°.`,
              `Distance = θ/360 × 2πR = ${d}/360 × 2 × 22/7 × 6400 = ${km(dist)}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Distance along a parallel of latitude",
      makers: [
        (rng) => {
          const t = rng.pick([30, 45, 60, 20, 40, 50]);
          const a = nonZero(rng, -10, 10) * 5;
          let b = nonZero(rng, -10, 10) * 5;
          if (b === a) b = -a;
          const d = Math.abs(a - b);
          const dist = (d / 360) * 2 * PI * R * Math.cos(rad(t));
          return {
            prompt: `X(${t}°N, ${lng(a)}) and Y(${t}°N, ${lng(b)}) are on the same parallel of latitude. Find the distance XY along the parallel, to the nearest km. ${PIT}`,
            figure: globeFigure({
              view: { yaw: -(a + b) / 2, tilt: 24 },
              parallels: [t],
              meridians: [a, b],
              paths: [{ kind: "parallel", at: t, from: Math.min(a, b), to: Math.max(a, b), tone: "ankara" }],
              places: [
                { name: "X", lat: t, lon: a },
                { name: "Y", lat: t, lon: b },
              ],
              alt: `Globe: X and Y on the parallel ${t}°N at ${lng(a)} and ${lng(b)}.`,
            }),
            options: options(
              km(dist),
              [
                km((d / 360) * 2 * PI * R),
                km((d / 360) * 2 * PI * R * Math.sin(rad(t))),
                km((d / 360) * PI * R * Math.cos(rad(t))),
              ],
              (k) => km(dist + 50 * k),
            ),
            steps: [
              `Difference in longitude = ${d}°.`,
              `Radius of the parallel = R cos ${t}°.`,
              `Distance = ${d}/360 × 2 × 22/7 × 6400 × cos ${t}° = ${km(dist)}.`,
            ],
            tip: "Along a parallel, use the difference in LONGITUDE and multiply by cos(latitude).",
          };
        },
      ],
    },
    {
      title: "Shortest distance on the earth's surface",
      makers: [
        (rng) => {
          const t = rng.pick([30, 40, 45, 50, 60, 70]);
          const a = rng.int(0, 17) * 10;
          const ang = 180 - 2 * t;
          const dist = (ang / 360) * 2 * PI * R;
          const par = (180 / 360) * 2 * PI * R * Math.cos(rad(t));
          return {
            prompt: `A(${t}°N, ${lng(a)}) and B(${t}°N, ${lng(a - 180)}) lie on opposite meridians. Find the shortest distance between them over the North Pole, to the nearest km. ${PIT}`,
            figure: earthSliceFigure({
              places: [
                { name: "A", lat: t, side: 1 },
                { name: "B", lat: t, side: -1 },
              ],
              arcs: [
                { from: t, to: 90, side: 1 },
                { from: t, to: 90, side: -1 },
              ],
              angles: [
                { a: "E", b: "A", label: `${t}°` },
                { a: "B", b: "W", label: `${t}°` },
              ],
              alt: `Slice through the poles: A and B both at ${t}°N on opposite meridians; the route goes over N.`,
            }),
            options: options(km(dist), [km(par), km(((2 * t) / 360) * 2 * PI * R), km((t / 360) * 2 * PI * R)], (k) =>
              km(dist + 100 * k),
            ),
            steps: [
              `The meridians are 180° apart, so the route over the pole is a great circle.`,
              `Angle at the centre = 180° − 2 × ${t}° = ${ang}°.`,
              `Distance = ${ang}/360 × 2 × 22/7 × 6400 = ${km(dist)}, shorter than ${km(par)} along the parallel.`,
            ],
          };
        },
      ],
    },
  ],
};

// ---------- Coordinate geometry ----------

const TR = [
  [3, 4, 5],
  [5, 12, 13],
  [6, 8, 10],
  [8, 15, 17],
] as const;
const pt = (x: number, y: number) => `(${signed(x)}, ${signed(y)})`;

export const SS3_COORDINATES: SyllabusChapter = {
  n: 9,
  title: "Coordinate geometry of straight lines",
  term: 2,
  world: "motor-park",
  sections: [
    {
      title: "The Cartesian rectangular coordinates",
      makers: [
        (rng) => {
          const x = nonZero(rng, -9, 9);
          const y = nonZero(rng, -9, 9);
          const q = x > 0 ? (y > 0 ? 1 : 4) : y > 0 ? 2 : 3;
          return {
            prompt: `In which quadrant is the point ${pt(x, y)}?`,
            figure: coordFigure({ quadrants: true, alt: "The x and y axes split the plane into four quadrants." }),
            options: [`Quadrant ${q}`, ...[1, 2, 3, 4].filter((z) => z !== q).map((z) => `Quadrant ${z}`)] as [
              string,
              string,
              string,
              string,
            ],
            steps: ["Quadrant 1: (+, +); 2: (−, +); 3: (−, −); 4: (+, −).", `${pt(x, y)} is in quadrant ${q}.`],
          };
        },
      ],
    },
    {
      title: "Plotting a linear graph",
      makers: [
        (rng) => {
          const m = nonZero(rng, -4, 4);
          const c = rng.int(-6, 6);
          const x = rng.int(-3, 4);
          const y = m * x + c;
          return {
            prompt: `Complete the table of values for y = ${lin(m, c)}: find y when x = ${signed(x)}.`,
            figure: coordFigure({
              lines: [{ m, c }],
              points: [{ name: "P", at: [x, y], tag: `x = ${signed(x)}, y = ?` }],
              alt: `The line y = ${lin(m, c)} with the point where x = ${signed(x)}.`,
            }),
            options: options(signed(y), [signed(m + x + c), signed(-y), signed(m * x - c)], (k) => signed(y + k)),
            steps: [`y = ${signed(m)}(${signed(x)})${term(c)} = ${signed(y)}.`],
          };
        },
        (rng) => {
          const m = nonZero(rng, -4, 4);
          const x0 = nonZero(rng, -5, 5);
          const c = -m * x0;
          return {
            prompt: `Where does the line y = ${lin(m, c)} cut the x-axis and the y-axis?`,
            figure: coordFigure({
              lines: [{ m, c }],
              points: [
                { name: "A", at: [x0, 0], tag: "?" },
                { name: "B", at: [0, c], tag: "?" },
              ],
              alt: `The line y = ${lin(m, c)} cutting the axes at A and B.`,
            }),
            options: options(
              `${pt(x0, 0)} and ${pt(0, c)}`,
              [`${pt(0, x0)} and ${pt(c, 0)}`, `${pt(-x0, 0)} and ${pt(0, c)}`, `${pt(c, 0)} and ${pt(0, x0)}`],
              (k) => `${pt(x0 + k, 0)} and ${pt(0, c)}`,
            ),
            steps: [`y-axis: put x = 0, y = ${signed(c)}.`, `x-axis: put y = 0, ${lin(m, c)} = 0, x = ${signed(x0)}.`],
          };
        },
      ],
    },
    {
      title: "Distance between two points",
      makers: [
        (rng) => {
          const [a, b, c] = rng.pick(TR);
          const [x1, y1] = [rng.int(-5, 5), rng.int(-5, 5)];
          const sx = rng.next() < 0.5 ? 1 : -1;
          const sy = rng.next() < 0.5 ? 1 : -1;
          const [x2, y2] = [x1 + sx * a, y1 + sy * b];
          return {
            prompt: `Find the distance between A${pt(x1, y1)} and B${pt(x2, y2)}.`,
            figure: coordFigure({
              points: [
                { name: "A", at: [x1, y1], tag: pt(x1, y1) },
                { name: "B", at: [x2, y2], tag: pt(x2, y2) },
              ],
              segments: [{ a: "A", b: "B", label: "?", tone: "ankara" }],
              slope: { from: [x1, y1], run: x2 - x1, m: (y2 - y1) / (x2 - x1), labels: { run: "Δx", rise: "Δy" } },
              alt: `A${pt(x1, y1)} and B${pt(x2, y2)} with the right-angled triangle under AB.`,
            }),
            options: options(
              `${c} units`,
              [`${a + b} units`, `${num(Math.sqrt(Math.abs(a * a - b * b)), 2)} units`, `${c * c} units`],
              (k) => `${c + k} units`,
            ),
            steps: [
              "AB = √[(x₂ − x₁)² + (y₂ − y₁)²].",
              `= √[(${signed(x2 - x1)})² + (${signed(y2 - y1)})²] = √${c * c} = ${c} units.`,
            ],
          };
        },
      ],
    },
    {
      title: "Mid-point of the line joining two points",
      makers: [
        (rng) => {
          const [x1, y1, x2, y2] = [rng.int(-8, 8), rng.int(-8, 8), rng.int(-8, 8), rng.int(-8, 8)];
          const mx = (x1 + x2) / 2;
          const my = (y1 + y2) / 2;
          const t = (v: number) => num(v).replace(/^-/, "−");
          return {
            prompt: `Find the mid-point of P${pt(x1, y1)} and Q${pt(x2, y2)}.`,
            figure: coordFigure({
              points: [
                { name: "P", at: [x1, y1], tag: pt(x1, y1) },
                { name: "Q", at: [x2, y2], tag: pt(x2, y2) },
                { name: "M", at: [mx, my], tag: "?" },
              ],
              segments: [
                { a: "P", b: "M", ticks: 1 },
                { a: "M", b: "Q", ticks: 1 },
              ],
              alt: `P${pt(x1, y1)} and Q${pt(x2, y2)} with the mid-point M.`,
            }),
            options: options(
              `(${t(mx)}, ${t(my)})`,
              [`(${t((x2 - x1) / 2)}, ${t((y2 - y1) / 2)})`, `(${t(x1 + x2)}, ${t(y1 + y2)})`, `(${t(my)}, ${t(mx)})`],
              (k) => `(${t(mx + k)}, ${t(my)})`,
            ),
            steps: [
              "Mid-point = ((x₁ + x₂)/2, (y₁ + y₂)/2).",
              `= ((${signed(x1)} + ${x2 < 0 ? `(${signed(x2)})` : x2})/2, (${signed(y1)} + ${y2 < 0 ? `(${signed(y2)})` : y2})/2) = (${t(mx)}, ${t(my)}).`,
            ],
          };
        },
      ],
    },
    {
      title: "Practical applications of coordinate geometry",
      makers: [
        (rng) => {
          const [ax, ay, mx, my] = [rng.int(-6, 6), rng.int(-6, 6), rng.int(-6, 6), rng.int(-6, 6)];
          const [bx, by] = [2 * mx - ax, 2 * my - ay];
          return {
            prompt: `M${pt(mx, my)} is the mid-point of AB, and A is ${pt(ax, ay)}. Find B.`,
            figure: coordFigure({
              points: [
                { name: "A", at: [ax, ay], tag: pt(ax, ay) },
                { name: "M", at: [mx, my], tag: pt(mx, my) },
                { name: "B", at: [bx, by], tag: "?" },
              ],
              segments: [
                { a: "A", b: "M", ticks: 1 },
                { a: "M", b: "B", ticks: 1 },
              ],
              alt: `A${pt(ax, ay)}, the mid-point M${pt(mx, my)} and the unknown end B.`,
            }),
            options: options(
              pt(bx, by),
              [pt((ax + mx) / 2, (ay + my) / 2).replace(/\.5/g, ".5"), pt(mx - ax, my - ay), pt(ax + mx, ay + my)],
              (k) => pt(bx + k, by),
            ),
            steps: [
              `(${signed(ax)} + x)/2 = ${signed(mx)} gives x = ${signed(bx)}.`,
              `(${signed(ay)} + y)/2 = ${signed(my)} gives y = ${signed(by)}.`,
            ],
          };
        },
        (rng) => {
          const [a, b] = [rng.int(2, 9), rng.int(2, 9)];
          const [x, y] = [rng.int(-4, 4), rng.int(-4, 4)];
          return {
            prompt: `A rectangle has vertices ${pt(x, y)}, ${pt(x + a, y)}, ${pt(x + a, y + b)} and ${pt(x, y + b)}. Find its area.`,
            figure: coordFigure({
              points: [
                { name: "A", at: [x, y], tag: pt(x, y) },
                { name: "B", at: [x + a, y], tag: pt(x + a, y) },
                { name: "C", at: [x + a, y + b], tag: pt(x + a, y + b) },
                { name: "D", at: [x, y + b], tag: pt(x, y + b) },
              ],
              segments: [
                { a: "A", b: "B", tone: "adire" },
                { a: "B", b: "C", tone: "adire" },
                { a: "C", b: "D", tone: "adire" },
                { a: "D", b: "A", tone: "adire" },
              ],
              alt: "The rectangle ABCD on the axes.",
            }),
            options: options(
              `${a * b} square units`,
              [`${2 * (a + b)} square units`, `${a + b} square units`, `${(a * b) / 2} square units`],
              (k) => `${a * b + k} square units`,
            ),
            steps: [
              `Length = ${a}, width = ${b} (difference in x and in y).`,
              `Area = ${a} × ${b} = ${a * b} square units.`,
            ],
          };
        },
      ],
    },
  ],
};

// ---------- Equation of a straight line ----------

export const SS3_STRAIGHT_LINE: SyllabusChapter = {
  n: 10,
  title: "Equation of a straight line",
  term: 2,
  world: "motor-park",
  sections: [
    {
      title: "Gradient and intercept",
      makers: [
        ...SS2_GRADIENT.sections[1].makers,
        (rng) => {
          let a = nonZero(rng, -6, 6);
          const b = nonZero(rng, -6, 6);
          const c = rng.int(-12, 12);
          if (a === b) a += 1;
          const m = frac(-a, b);
          const ci = frac(c, b);
          return {
            prompt: `Find the gradient and the y-intercept of the line ${lin(a, 0)}${term(b, "y")} = ${signed(c)}.`,
            figure: coordFigure({
              lines: [{ m: -a / b, c: c / b }],
              slope: { from: [0, c / b], run: 1, m: -a / b },
              alt: "The line with a rise-over-run triangle at the y-axis.",
            }),
            options: options(
              `gradient ${m}, intercept ${ci}`,
              [
                `gradient ${frac(a, b)}, intercept ${ci}`,
                `gradient ${frac(-b, a)}, intercept ${frac(c, a)}`,
                `gradient ${signed(a)}, intercept ${signed(c)}`,
              ],
              (k) => `gradient ${m}, intercept ${frac(c + k * b, b)}`,
            ),
            steps: [
              "Make y the subject to get y = mx + c.",
              `y = ${m === "1" ? "" : m === "−1" ? "−" : m}x + (${ci}), so the gradient is ${m} and the y-intercept is ${ci}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Angle between two lines; parallel and perpendicular lines",
      makers: [
        (rng) => {
          const p = nonZero(rng, -5, 5);
          const q = rng.int(1, 4);
          const perp = rng.next() < 0.5;
          const ans = perp ? frac(-q, p) : frac(p, q);
          return {
            prompt: `A line has gradient ${frac(p, q)}. What is the gradient of a line ${perp ? "perpendicular" : "parallel"} to it?`,
            figure: coordFigure({
              lines: [
                { m: p / q, c: 0, label: `m = ${frac(p, q)}` },
                { m: perp ? -q / p : p / q, c: perp ? 0 : 2, tone: "ankara", label: "m = ?" },
              ],
              alt: `A line of gradient ${frac(p, q)} and a ${perp ? "perpendicular" : "parallel"} line.`,
            }),
            options: options(
              ans,
              [perp ? frac(p, q) : frac(-q, p), perp ? frac(q, p) : frac(-p, q), perp ? frac(-p, q) : frac(q, p)],
              (k) => frac(p + k, q),
            ),
            steps: [
              perp ? "Perpendicular lines: m₁ × m₂ = −1, so m₂ = −1/m₁." : "Parallel lines have equal gradients.",
              `Gradient = ${ans}.`,
            ],
            tip: "Perpendicular: flip the fraction and change the sign.",
          };
        },
        (rng) => {
          const [m1, m2] = rng.pick([
            [1, 0],
            [2, -3],
            [3, 0.5],
            [1, -2],
            [0.5, -0.25],
            [2, 1],
          ] as const);
          const t = Math.abs((m1 - m2) / (1 + m1 * m2));
          const th = (Math.atan(t) * 180) / Math.PI;
          return {
            prompt: `Find the acute angle between lines with gradients ${num(m1).replace("-", "−")} and ${num(m2).replace("-", "−")}, to the nearest degree.`,
            figure: twoLinesFigure(m1, m2, `m = ${num(m1)}`, `m = ${num(m2)}`, "?"),
            options: options(
              `${Math.round(th)}°`,
              [
                `${Math.round(90 - th)}°`,
                `${Math.round((Math.atan(Math.abs(m1 - m2)) * 180) / Math.PI) + (Math.round(th) === Math.round((Math.atan(Math.abs(m1 - m2)) * 180) / Math.PI) ? 7 : 0)}°`,
                `${Math.round(180 - th)}°`,
              ],
              (k) => `${Math.round(th) + k}°`,
            ),
            steps: [
              "tan θ = |(m₁ − m₂) ÷ (1 + m₁m₂)|.",
              `= |(${num(m1 - m2)}) ÷ (${num(1 + m1 * m2)})| = ${num(t, 4)}.`,
              `θ ≈ ${Math.round(th)}°.`,
            ],
          };
        },
      ],
    },
    {
      title: "Determining the equation from gradient and intercept",
      makers: [
        (rng) => {
          const m = nonZero(rng, -5, 5);
          const c = rng.int(-8, 8);
          return {
            prompt: `Find the equation of the line with gradient ${signed(m)} and y-intercept ${signed(c)}.`,
            figure: coordFigure({
              lines: [{ m, c }],
              points: [{ name: "C", at: [0, c], tag: `(0, ${signed(c)})` }],
              slope: { from: [0, c], run: 1, m },
              alt: `A line through (0, ${signed(c)}) with gradient ${signed(m)}.`,
            }),
            options: options(
              `y = ${lin(m, c)}`,
              [`y = ${lin(c || 1, m)}`, `y = ${lin(-m, c)}`, `y = ${lin(m, -c || 1)}`],
              (k) => `y = ${lin(m, c + k)}`,
            ),
            steps: ["y = mx + c.", `y = ${lin(m, c)}.`],
          };
        },
      ],
    },
    {
      title: "Point-gradient form of the equation of a line",
      makers: [
        (rng) => {
          const m = nonZero(rng, -4, 4);
          const [x1, y1] = [rng.int(-5, 5), rng.int(-5, 5)];
          const c = y1 - m * x1;
          return {
            prompt: `Find the equation of the line through ${pt(x1, y1)} with gradient ${signed(m)}.`,
            figure: coordFigure({
              lines: [{ m, c }],
              points: [{ name: "P", at: [x1, y1], tag: pt(x1, y1) }],
              slope: { from: [x1, y1], run: 1, m },
              alt: `A line through ${pt(x1, y1)} with gradient ${signed(m)}.`,
            }),
            options: options(
              `y = ${lin(m, c)}`,
              [`y = ${lin(m, y1 + m * x1)}`, `y = ${lin(-m, c)}`, `y = ${lin(m, c + 1)}`],
              (k) => `y = ${lin(m, c + k + 1)}`,
            ),
            steps: [
              "y − y₁ = m(x − x₁).",
              `y − (${signed(y1)}) = ${signed(m)}(x − (${signed(x1)})).`,
              `y = ${lin(m, c)}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Equation of a line through two points",
      makers: [
        (rng) => {
          const m = nonZero(rng, -3, 3);
          const [x1, y1] = [rng.int(-5, 5), rng.int(-5, 5)];
          const dx = rng.int(1, 4);
          const [x2, y2] = [x1 + dx, y1 + m * dx];
          const c = y1 - m * x1;
          return {
            prompt: `Find the equation of the line through ${pt(x1, y1)} and ${pt(x2, y2)}.`,
            figure: coordFigure({
              lines: [{ m, c: y1 - m * x1 }],
              points: [
                { name: "A", at: [x1, y1], tag: pt(x1, y1) },
                { name: "B", at: [x2, y2], tag: pt(x2, y2) },
              ],
              alt: `The line through ${pt(x1, y1)} and ${pt(x2, y2)}.`,
            }),
            options: options(
              `y = ${lin(m, c)}`,
              [`y = ${lin(-m, c)}`, `y = ${lin(m, c + m)}`, `y = ${lin(c || 2, m)}`],
              (k) => `y = ${lin(m, c + k + 2)}`,
            ),
            steps: [
              `Gradient = (${signed(y2)} − (${signed(y1)})) ÷ (${signed(x2)} − (${signed(x1)})) = ${signed(m)}.`,
              `y − (${signed(y1)}) = ${signed(m)}(x − (${signed(x1)})), so y = ${lin(m, c)}.`,
            ],
          };
        },
      ],
    },
  ],
};

// ---------- Inequalities ----------

export const SS3_INEQUALITIES: SyllabusChapter = {
  n: 11,
  title: "Inequalities",
  term: 2,
  world: "football",
  sections: [
    {
      title: "Linear inequalities",
      makers: [...SS2_INEQUALITIES.sections[0].makers, ...SS2_INEQUALITIES.sections[1].makers],
    },
    {
      title: "Inequalities in two variables",
      makers: [...SS2_INEQUALITIES.sections[2].makers, ...SS2_INEQUALITIES.sections[3].makers],
    },
    {
      title: "Quadratic inequalities",
      makers: [
        (rng) => {
          let a = rng.int(-6, 5);
          let b = rng.int(-5, 7);
          if (a === b) b += 2;
          if (a > b) [a, b] = [b, a];
          const less = rng.next() < 0.5;
          const ans = less ? `${signed(a)} < x < ${signed(b)}` : `x < ${signed(a)} or x > ${signed(b)}`;
          return {
            prompt: `Solve ${quad(1, -(a + b), a * b)} ${less ? "<" : ">"} 0.`,
            options: options(
              ans,
              [
                less ? `x < ${signed(a)} or x > ${signed(b)}` : `${signed(a)} < x < ${signed(b)}`,
                less ? `${signed(-b)} < x < ${signed(-a)}` : `x < ${signed(-b)} or x > ${signed(-a)}`,
                `x > ${signed(b)}`,
              ],
              (k) => `${signed(a - k)} < x < ${signed(b)}`,
            ),
            steps: [
              `Factorise: (${lin(1, -a)})(${lin(1, -b)}) ${less ? "<" : ">"} 0. The roots are ${signed(a)} and ${signed(b)}.`,
              `The parabola opens upwards, so it is ${less ? "below the x-axis BETWEEN the roots" : "above the x-axis OUTSIDE the roots"}.`,
              ans + ".",
            ],
            tip: "For (x − a)(x − b): '< 0' gives between the roots; '> 0' gives outside the roots.",
          };
        },
      ],
    },
    {
      title: "Word problems involving inequalities",
      makers: [
        ...SS2_INEQUALITIES.sections[4].makers,
        (rng) => {
          const price = rng.pick([150, 250, 350, 450, 600]);
          const budget = 1000 * rng.int(3, 20) + rng.int(1, 9) * 50;
          const fee = rng.pick([200, 500, 1000]);
          const n = Math.floor((budget - fee) / price);
          return {
            prompt: `A student has ₦${commas(budget)}. After paying a ₦${commas(fee)} fee, she buys exercise books at ₦${price} each. What is the greatest number she can buy?`,
            options: options(
              String(n),
              [String(n + 1), String(Math.floor(budget / price)), String(Math.ceil((budget - fee) / price) + 1)],
              (k) => String(n - k),
            ),
            steps: [
              `${fee} + ${price}x ≤ ${budget}, so x ≤ ${num((budget - fee) / price, 2)}.`,
              `x must be a whole number: the greatest is ${n}.`,
            ],
          };
        },
      ],
    },
  ],
};

// ---------- Differentiation ----------

/** a·xⁿ as text for derivative answers. */
function mono(a: number, n: number): string {
  if (a === 0) return "0";
  if (n === 0) return signed(a);
  return lead(a, n === 1 ? "x" : `x${sup(n)}`);
}
const pw = (n: number) => (n === 1 ? "" : sup(n));
function poly(terms: [number, number][]): string {
  const t = terms.filter(([a]) => a !== 0);
  if (!t.length) return "0";
  return t
    .map(([a, n], i) => (i === 0 ? mono(a, n) : n === 0 ? term(a) : term(a, n === 1 ? "x" : `x${sup(n)}`)))
    .join("");
}

export const SS3_DIFFERENTIATION: SyllabusChapter = {
  n: 12,
  title: "Differentiation of algebraic functions",
  term: 2,
  world: "workshop",
  sections: [
    {
      title: "Concept of derivative: the gradient of a curve",
      makers: [
        ...SS2_GRADIENT.sections[3].makers,
        (rng) => {
          const a = rng.int(-3, 3);
          const b = a + rng.int(1, 4);
          return {
            prompt: `Find the gradient of the chord joining the points on y = x² where x = ${signed(a)} and x = ${signed(b)}.`,
            options: options(signed(a + b), [signed(b - a), signed(b * b - a * a), signed(2 * b)], (k) =>
              signed(a + b + k),
            ),
            steps: [
              `Points: ${pt(a, a * a)} and ${pt(b, b * b)}.`,
              `Gradient = (${b * b} − ${a * a}) ÷ (${signed(b)} − (${signed(a)})) = ${signed(a + b)}.`,
              "As the two points move together, the chord's gradient approaches the gradient of the curve.",
            ],
          };
        },
      ],
    },
    {
      title: "Differentiation from first principles",
      makers: [
        (rng) => {
          const a = nonZero(rng, -4, 5);
          const b = rng.int(-6, 6);
          const c = rng.int(-9, 9);
          return {
            prompt: `From first principles, find dy/dx for y = ${quad(a, b, c)}.`,
            options: options(
              poly([
                [2 * a, 1],
                [b, 0],
              ]),
              [
                poly([
                  [a, 1],
                  [b, 0],
                ]),
                poly([
                  [2 * a, 1],
                  [b + c, 0],
                ]),
                poly([
                  [2 * a, 2],
                  [b, 1],
                ]),
              ],
              (k) =>
                poly([
                  [2 * a, 1],
                  [b + k, 0],
                ]),
            ),
            steps: [
              `y + δy = ${a === 1 ? "" : signed(a)}(x + δx)²${term(b, "(x + δx)")}${term(c)}.`,
              `Subtract y: δy = ${signed(2 * a)}x·δx + ${signed(a)}(δx)²${term(b, "δx")}.`,
              `Divide by δx and let δx → 0: dy/dx = ${poly([
                [2 * a, 1],
                [b, 0],
              ])}.`,
            ],
            tip: "First principles: dy/dx = limit of [f(x + δx) − f(x)] ÷ δx as δx → 0.",
          };
        },
      ],
    },
    {
      title: "Rules of differentiation",
      makers: [
        (rng) => {
          const terms: [number, number][] = [
            [nonZero(rng, -5, 6), rng.int(3, 5)],
            [nonZero(rng, -6, 6), 2],
            [rng.int(-9, 9), 1],
            [rng.int(-9, 9), 0],
          ];
          const d: [number, number][] = terms.filter(([, n]) => n > 0).map(([a, n]) => [a * n, n - 1]);
          return {
            prompt: `Differentiate y = ${poly(terms)} with respect to x.`,
            options: options(
              poly(d),
              [
                poly(terms.map(([a, n]) => [a * n, n])),
                poly(terms.filter(([, n]) => n > 0).map(([a, n]) => [a, n - 1])),
                poly([...d, [terms[3][0] || 1, 0]]),
              ],
              (k) => poly([[d[0][0] + k, d[0][1]], ...d.slice(1)]),
            ),
            steps: ["d/dx(axⁿ) = naxⁿ⁻¹, and the derivative of a constant is 0.", `dy/dx = ${poly(d)}.`],
            tip: "Multiply by the power, then reduce the power by one.",
          };
        },
        (rng) => {
          const a = nonZero(rng, -4, 5);
          const b = nonZero(rng, -6, 6);
          const n = rng.int(2, 6);
          return {
            prompt: `Differentiate y = (${lin(a, b)})${sup(n)}.`,
            options: options(
              `${signed(n * a)}(${lin(a, b)})${pw(n - 1)}`,
              [
                `${n}(${lin(a, b)})${pw(n - 1)}`,
                `${signed(n * a)}(${lin(a, b)})${sup(n)}`,
                `${signed(a)}(${lin(a, b)})${pw(n - 1)}`,
              ],
              (k) => `${signed(n * a + k)}(${lin(a, b)})${pw(n - 1)}`,
            ),
            steps: [
              "Chain rule: let u = " + lin(a, b) + ", so y = u" + sup(n) + ".",
              `dy/dx = ${n}u${pw(n - 1)} × du/dx = ${n}(${lin(a, b)})${pw(n - 1)} × ${signed(a)}.`,
              `= ${signed(n * a)}(${lin(a, b)})${pw(n - 1)}.`,
            ],
            tip: "Chain rule: differentiate the outside, keep the inside, then multiply by the derivative of the inside.",
          };
        },
      ],
    },
    {
      title: "Applications: tangents, maximum and minimum points",
      makers: [
        (rng) => {
          const a = nonZero(rng, -3, 3);
          const b = rng.int(-6, 6);
          const c = rng.int(-6, 6);
          const x0 = rng.int(-3, 3);
          const g = 2 * a * x0 + b;
          const y0 = a * x0 * x0 + b * x0 + c;
          const k = y0 - g * x0;
          return {
            prompt: `Find the equation of the tangent to y = ${quad(a, b, c)} at the point where x = ${signed(x0)}.`,
            options: options(
              `y = ${lin(g, k)}`,
              [`y = ${lin(g, y0)}`, `y = ${lin(-g || 1, k)}`, `y = ${lin(g, k + 1)}`],
              (j) => `y = ${lin(g, k + j + 1)}`,
            ),
            steps: [
              `dy/dx = ${poly([
                [2 * a, 1],
                [b, 0],
              ])}; at x = ${signed(x0)} the gradient is ${signed(g)}.`,
              `The point is ${pt(x0, y0)}.`,
              `y − (${signed(y0)}) = ${signed(g)}(x − (${signed(x0)})), so y = ${lin(g, k)}.`,
            ],
          };
        },
        (rng) => {
          const p = rng.int(1, 3);
          // y = x³ − 3p²x + c has turning points at x = ±p
          const c = rng.int(-5, 5);
          const ymax = 2 * p ** 3 + c;
          const ymin = -2 * p ** 3 + c;
          return {
            prompt: `Find the maximum and minimum values of y = x³ − ${3 * p * p}x${term(c)}.`,
            options: options(
              `max ${signed(ymax)}, min ${signed(ymin)}`,
              [
                `max ${signed(ymin)}, min ${signed(ymax)}`,
                `max ${signed(p)}, min ${signed(-p)}`,
                `max ${signed(ymax + 2)}, min ${signed(ymin - 2)}`,
              ],
              (k) => `max ${signed(ymax + k)}, min ${signed(ymin)}`,
            ),
            steps: [
              `dy/dx = 3x² − ${3 * p * p} = 0 gives x = ±${p}.`,
              `d²y/dx² = 6x: at x = −${p} it is negative (maximum), at x = ${p} positive (minimum).`,
              `y(−${p}) = ${signed(ymax)} and y(${p}) = ${signed(ymin)}.`,
            ],
            tip: "Turning points: dy/dx = 0. Then d²y/dx² < 0 means maximum, > 0 means minimum.",
          };
        },
        (rng) => {
          const P = 4 * rng.int(5, 50);
          const s = P / 4;
          return {
            prompt: `A farmer has ${P} m of fencing for a rectangular plot. Find the greatest area he can enclose.`,
            options: options(
              `${s * s} m²`,
              [`${(P / 2) ** 2} m²`, `${s * (s + 1)} m²`, `${P * 2} m²`],
              (k) => `${s * s - k} m²`,
            ),
            steps: [
              `If one side is x, the other is ${P / 2} − x and A = x(${P / 2} − x).`,
              `dA/dx = ${P / 2} − 2x = 0 gives x = ${s}.`,
              `Greatest area = ${s} × ${s} = ${s * s} m² (a square).`,
            ],
          };
        },
      ],
    },
    {
      title: "Velocity, acceleration and rates of change",
      makers: [
        (rng) => {
          const [a, b, c] = [rng.int(1, 3), rng.int(-6, 6), rng.int(-5, 9)];
          const t = rng.int(1, 4);
          const v = 3 * a * t * t + 2 * b * t + c;
          const acc = 6 * a * t + 2 * b;
          const askV = rng.next() < 0.5;
          const ans = askV ? `${signed(v)} m/s` : `${signed(acc)} m/s²`;
          return {
            prompt: `A particle moves so that s = ${poly([
              [a, 3],
              [b, 2],
              [c, 1],
            ]).replace(
              /x/g,
              "t",
            )} metres after t seconds. Find its ${askV ? "velocity" : "acceleration"} when t = ${t}.`,
            options: options(
              ans,
              askV
                ? [`${signed(a * t ** 3 + b * t * t + c * t)} m/s`, `${signed(acc)} m/s`, `${signed(v + c)} m/s`]
                : [`${signed(v)} m/s²`, `${signed(6 * a * t)} m/s²`, `${signed(acc + 2)} m/s²`],
              (k) => (askV ? `${signed(v + k)} m/s` : `${signed(acc + k)} m/s²`),
            ),
            steps: [
              `v = ds/dt = ${poly([
                [3 * a, 2],
                [2 * b, 1],
                [c, 0],
              ]).replace(/x/g, "t")}.`,
              `a = dv/dt = ${poly([
                [6 * a, 1],
                [2 * b, 0],
              ]).replace(/x/g, "t")}.`,
              `At t = ${t}: ${askV ? `v = ${signed(v)} m/s` : `a = ${signed(acc)} m/s²`}.`,
            ],
            tip: "Velocity = ds/dt; acceleration = dv/dt.",
          };
        },
        (rng) => {
          const r = rng.int(2, 14);
          const dr = rng.pick([0.5, 1, 2, 3]);
          const rate = 2 * PI * r * dr;
          return {
            prompt: `The radius of a circular oil spill grows at ${dr} m/s. How fast is its area growing when the radius is ${r} m? (Take π = 22/7)`,
            options: options(
              `${num(rate, 2)} m²/s`,
              [`${num(PI * r * r * dr, 2)} m²/s`, `${num(2 * PI * r, 2)} m²/s`, `${num(PI * r * dr, 2)} m²/s`],
              (k) => `${num(rate + k, 2)} m²/s`,
            ),
            steps: [
              "A = πr², so dA/dr = 2πr.",
              `dA/dt = dA/dr × dr/dt = 2 × 22/7 × ${r} × ${dr} = ${num(rate, 2)} m²/s.`,
            ],
          };
        },
      ],
    },
  ],
};

// ---------- Integration ----------

/** a/b·xⁿ as text, e.g. "2x³", "(3/2)x²", "x". */
function fx(n: number, d: number, p: number): string {
  if (n === 0) return "0";
  const f = frac(n, d);
  const v = p === 0 ? "" : p === 1 ? "x" : `x${sup(p)}`;
  if (!v) return f;
  if (f === "1") return v;
  if (f === "−1") return `−${v}`;
  return f.includes("/") ? `${f.startsWith("−") ? "−" : ""}(${f.replace("−", "")})${v}` : `${f}${v}`;
}
const plusF = (s: string) => (s.startsWith("−") ? ` − ${s.slice(1)}` : ` + ${s}`);

export const SS3_INTEGRATION: SyllabusChapter = {
  n: 13,
  title: "Integration of simple algebraic functions",
  term: 2,
  world: "workshop",
  sections: [
    {
      title: "Integration as the reverse of differentiation; standard integrals",
      makers: [
        (rng) => {
          const n = rng.int(1, 6);
          const a = nonZero(rng, -6, 8);
          return {
            prompt: `Find ∫ ${mono(a, n)} dx.`,
            options: options(
              `${fx(a, n + 1, n + 1)} + C`,
              [`${fx(a * n, 1, n - 1)} + C`, `${fx(a, n, n + 1)} + C`, `${fx(a, n + 1, n)} + C`],
              (k) => `${fx(a + k, n + 1, n + 1)} + C`,
            ),
            steps: ["∫ axⁿ dx = a xⁿ⁺¹ ÷ (n + 1) + C.", `= ${fx(a, n + 1, n + 1)} + C.`],
            tip: "Add one to the power, then divide by the new power. Never forget + C.",
          };
        },
      ],
    },
    {
      title: "Integrating a sum or difference of functions",
      makers: [
        (rng) => {
          const [a, b, c] = [3 * nonZero(rng, -3, 3), 2 * nonZero(rng, -4, 4), nonZero(rng, -9, 9)];
          return {
            prompt: `Find ∫ (${quad(a, b, c)}) dx.`,
            options: options(
              `${fx(a, 3, 3)}${plusF(fx(b, 2, 2))}${plusF(fx(c, 1, 1))} + C`,
              [
                `${fx(2 * a, 1, 1)}${plusF(fx(b, 1, 0))} + C`,
                `${fx(a, 2, 3)}${plusF(fx(b, 1, 2))}${plusF(fx(c, 1, 1))} + C`,
                `${fx(a, 3, 3)}${plusF(fx(b, 2, 2))} + C`,
              ],
              (k) => `${fx(a, 3, 3)}${plusF(fx(b, 2, 2))}${plusF(fx(c + k, 1, 1))} + C`,
            ),
            steps: ["Integrate term by term.", `${fx(a, 3, 3)}${plusF(fx(b, 2, 2))}${plusF(fx(c, 1, 1))} + C.`],
          };
        },
      ],
    },
    {
      title: "Integration of simple trigonometric functions",
      makers: [
        (rng) => {
          const k = rng.int(1, 5);
          const sin = rng.next() < 0.5;
          const kx = k === 1 ? "x" : `${k}x`;
          const coef = k === 1 ? "" : `(1/${k})`;
          const ans = sin ? `−${coef}cos ${kx} + C` : `${coef}sin ${kx} + C`;
          return {
            prompt: `Find ∫ ${sin ? "sin" : "cos"} ${kx} dx.`,
            options: options(
              ans,
              [
                sin ? `${coef}cos ${kx} + C` : `−${coef}sin ${kx} + C`,
                sin ? `−${k === 1 ? "" : k}cos ${kx} + C` : `${k === 1 ? "" : k}sin ${kx} + C`,
                sin ? `${coef}sin ${kx} + C` : `${coef}cos ${kx} + C`,
              ],
              (j) => `${sin ? "−" : ""}(1/${k + j})${sin ? "cos" : "sin"} ${kx} + C`,
            ),
            steps: [
              sin ? "∫ sin kx dx = −(1/k) cos kx + C." : "∫ cos kx dx = (1/k) sin kx + C.",
              `So the answer is ${ans}.`,
            ],
            tip: "Check by differentiating your answer: you should get back what you integrated.",
          };
        },
      ],
    },
    {
      title: "Definite integrals",
      makers: [
        (rng) => {
          const a = rng.int(-2, 2);
          const b = a + rng.int(1, 3);
          const [p, q] = [nonZero(rng, -3, 3), rng.int(-5, 5)];
          // ∫ (3p x² + q) dx = p x³ + q x
          const F = (x: number) => p * x ** 3 + q * x;
          const v = F(b) - F(a);
          return {
            prompt: `Evaluate ∫ from ${signed(a)} to ${signed(b)} of (${quad(3 * p, 0, q)}) dx.`,
            options: options(
              signed(v),
              [signed(F(b) + F(a)), signed(F(a) - F(b)), signed(3 * p * (b * b - a * a) + q)],
              (k) => signed(v + k),
            ),
            steps: [
              `Integrate: ${poly([
                [p, 3],
                [q, 1],
              ])}.`,
              `[${poly([
                [p, 3],
                [q, 1],
              ])}] from ${signed(a)} to ${signed(b)} = (${signed(F(b))}) − (${signed(F(a))}) = ${signed(v)}.`,
            ],
            tip: "Definite integral: substitute the upper limit, then subtract the value at the lower limit. No + C.",
          };
        },
      ],
    },
    {
      title: "Integration by substitution",
      makers: [
        (rng) => {
          const a = rng.int(2, 5);
          const b = nonZero(rng, -6, 6);
          const n = rng.int(2, 5);
          return {
            prompt: `Find ∫ (${lin(a, b)})${sup(n)} dx.`,
            options: options(
              `(${lin(a, b)})${sup(n + 1)}/${a * (n + 1)} + C`,
              [
                `(${lin(a, b)})${sup(n + 1)}/${n + 1} + C`,
                `${a * n}(${lin(a, b)})${sup(n - 1)} + C`,
                `(${lin(a, b)})${sup(n + 1)}/${a * n} + C`,
              ],
              (k) => `(${lin(a, b)})${sup(n + 1)}/${a * (n + 1) + k} + C`,
            ),
            steps: [
              `Let u = ${lin(a, b)}, so du = ${a} dx and dx = du/${a}.`,
              `∫ u${sup(n)} du/${a} = u${sup(n + 1)}/${a * (n + 1)} + C.`,
              `= (${lin(a, b)})${sup(n + 1)}/${a * (n + 1)} + C.`,
            ],
          };
        },
        (rng) => {
          const c = rng.int(1, 9);
          const n = rng.int(2, 4);
          return {
            prompt: `Find ∫ 2x(x² + ${c})${sup(n)} dx.`,
            options: options(
              `(x² + ${c})${sup(n + 1)}/${n + 1} + C`,
              [
                `(x² + ${c})${sup(n + 1)} + C`,
                `x²(x² + ${c})${sup(n + 1)}/${n + 1} + C`,
                `2(x² + ${c})${sup(n - 1)} + C`,
              ],
              (k) => `(x² + ${c})${sup(n + 1)}/${n + 1 + k} + C`,
            ),
            steps: [
              `Let u = x² + ${c}; then du = 2x dx.`,
              `∫ u${sup(n)} du = u${sup(n + 1)}/${n + 1} + C = (x² + ${c})${sup(n + 1)}/${n + 1} + C.`,
            ],
          };
        },
      ],
    },
    {
      title: "Integration by parts and by partial fractions",
      makers: [
        (rng) => {
          const f = rng.pick([
            {
              q: "x cos x",
              a: "x sin x + cos x + C",
              w: ["x sin x − cos x + C", "−x sin x + cos x + C", "½x² sin x + C"],
              s: "u = x, dv = cos x dx: x sin x − ∫ sin x dx = x sin x + cos x + C.",
            },
            {
              q: "x sin x",
              a: "−x cos x + sin x + C",
              w: ["x cos x + sin x + C", "−x cos x − sin x + C", "½x² cos x + C"],
              s: "u = x, dv = sin x dx: −x cos x + ∫ cos x dx = −x cos x + sin x + C.",
            },
          ]);
          return {
            prompt: `Use integration by parts to find ∫ ${f.q} dx.`,
            options: [f.a, f.w[0], f.w[1], f.w[2]],
            steps: ["∫ u dv = uv − ∫ v du.", f.s],
            tip: "In ∫ x·(trig) dx, let u = x so that it disappears when differentiated.",
          };
        },
        (rng) => {
          let a = rng.int(-5, 5);
          let b = rng.int(-5, 5);
          if (a === b) b = a + rng.int(1, 3);
          if (a < b) [a, b] = [b, a];
          const d = a - b;
          const xa = lin(1, -a);
          const xb = lin(1, -b);
          const part = (k: number, x: string) => (k === 1 ? `1/(${x})` : `1/[${k}(${x})]`);
          return {
            prompt: `Express 1/[(${xa})(${xb})] in partial fractions.`,
            options: options(
              `${part(d, xa)} − ${part(d, xb)}`,
              [
                `${part(d, xb)} − ${part(d, xa)}`,
                `${part(d + 1, xa)} − ${part(d + 1, xb)}`,
                `${part(d, xa)} + ${part(d, xb)}`,
              ],
              (k) => `${part(d + k + 1, xa)} − ${part(d + k + 1, xb)}`,
            ),
            steps: [
              `1 = A(${xb}) + B(${xa}).`,
              `x = ${signed(a)}: 1 = ${d}A, so A = 1/${d}. x = ${signed(b)}: 1 = −${d}B, so B = −1/${d}.`,
              `Each part then integrates to a logarithm.`,
            ],
          };
        },
      ],
    },
    {
      title: "Equation of a curve from its gradient function",
      makers: [
        (rng) => {
          const a = nonZero(rng, -3, 3);
          const b = rng.int(-6, 6);
          const [x0, y0] = [rng.int(-2, 3), rng.int(-6, 9)];
          const c = y0 - a * x0 * x0 - b * x0;
          return {
            prompt: `dy/dx = ${lin(2 * a, b)} and the curve passes through ${pt(x0, y0)}. Find the equation of the curve.`,
            options: options(
              `y = ${quad(a, b, c)}`,
              [`y = ${quad(a, b, y0)}`, `y = ${quad(2 * a, b, c)}`, `y = ${quad(a, b, c + 1)}`],
              (k) => `y = ${quad(a, b, c + k + 1)}`,
            ),
            steps: [
              `Integrate: y = ${quad(a, b, 0)} + C.`,
              `At ${pt(x0, y0)}: ${signed(y0)} = ${signed(a * x0 * x0 + b * x0)} + C, so C = ${signed(c)}.`,
              `y = ${quad(a, b, c)}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Areas under and between curves",
      makers: [
        (rng) => {
          const k = rng.int(1, 4) * 3;
          const c = rng.int(0, 5);
          const area = k ** 3 / 3 + c * k;
          return {
            prompt: `Find the area between the curve y = x²${term(c)}, the x-axis and the lines x = 0 and x = ${k}.`,
            options: options(
              `${num(area)} square units`,
              [
                `${k * k + c} square units`,
                `${num(k ** 3 / 2 + c * k)} square units`,
                `${num(k ** 3 / 3)} square units`,
              ],
              (j) => `${num(area + 3 * j)} square units`,
            ),
            steps: [
              `Area = ∫ from 0 to ${k} of (x²${term(c)}) dx.`,
              `= [x³/3${c ? ` + ${c}x` : ""}] from 0 to ${k} = ${num(area)}.`,
            ],
          };
        },
        (rng) => {
          const k = rng.int(1, 6);
          const area = k ** 3 / 6;
          return {
            prompt: `Find the area enclosed between y = x² and y = ${k === 1 ? "" : k}x.`,
            options: options(
              `${frac(k ** 3, 6)} square units`,
              [`${frac(k ** 3, 3)} square units`, `${frac(k ** 3, 2)} square units`, `${frac(k * k, 6)} square units`],
              (j) => `${frac(k ** 3 + j * 6, 6)} square units`,
            ),
            steps: [
              `They meet where x² = ${k}x: x = 0 and x = ${k}.`,
              `Area = ∫ from 0 to ${k} of (${k}x − x²) dx = [${frac(k, 2)}x² − x³/3] = ${frac(k ** 3, 6)}.`,
              `≈ ${num(area, 2)} square units.`,
            ],
            tip: "Area between curves = ∫ (upper curve − lower curve) dx between the crossing points.",
          };
        },
        (rng) => {
          const k = rng.int(2, 5);
          return {
            prompt: `Find the area between the curve x = y², the y-axis and the line y = ${k}.`,
            options: options(
              `${frac(k ** 3, 3)} square units`,
              [`${frac(k ** 3, 2)} square units`, `${frac(2 * k ** 3, 3)} square units`, `${k * k} square units`],
              (j) => `${frac(k ** 3 + 3 * j, 3)} square units`,
            ),
            steps: [
              "For area against the y-axis, integrate x with respect to y.",
              `Area = ∫ from 0 to ${k} of y² dy = [y³/3] = ${frac(k ** 3, 3)}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Trapezoidal rule and Simpson's rule",
      makers: [
        (rng) => {
          const c = rng.int(0, 4);
          const f = (x: number) => x * x + c;
          const ys = [0, 1, 2, 3, 4].map(f);
          const trap = 0.5 * (ys[0] + 2 * (ys[1] + ys[2] + ys[3]) + ys[4]);
          const simp = (1 / 3) * (ys[0] + 4 * ys[1] + 2 * ys[2] + 4 * ys[3] + ys[4]);
          const useS = rng.next() < 0.5;
          const ans = useS ? simp : trap;
          return {
            prompt: `Use ${useS ? "Simpson's rule" : "the trapezoidal rule"} with 4 strips (h = 1) to estimate ∫ from 0 to 4 of ${c ? `(x²${term(c)})` : "x²"} dx. (y-values: ${ys.join(", ")})`,
            options: options(
              num(ans, 2),
              [
                num(useS ? trap : simp + 1, 2),
                num(
                  ys.reduce((s, v) => s + v, 0),
                  2,
                ),
                num(ans * 2, 2),
              ],
              (k) => num(ans + k, 2),
            ),
            steps: useS
              ? [
                  "Simpson's rule: (h/3)[y₀ + 4(y₁ + y₃) + 2y₂ + y₄].",
                  `= (1/3)[${ys[0]} + 4(${ys[1]} + ${ys[3]}) + 2(${ys[2]}) + ${ys[4]}] = ${num(simp, 2)}.`,
                ]
              : [
                  "Trapezoidal rule: (h/2)[y₀ + 2(y₁ + y₂ + y₃) + y₄].",
                  `= ½[${ys[0]} + 2(${ys[1]} + ${ys[2]} + ${ys[3]}) + ${ys[4]}] = ${num(trap, 2)}.`,
                ],
            tip: "Simpson's rule needs an EVEN number of strips and is exact for quadratics and cubics.",
          };
        },
      ],
    },
  ],
};

// ---------- Binary operations ----------

type Op = {
  text: string;
  f: (a: number, b: number) => number;
  comm: boolean;
  id?: (k: number) => number;
  idText?: string;
};

function ops(rng: Rng): Op {
  const k = rng.int(1, 5);
  return rng.pick<Op>([
    { text: `a * b = a + b − ${k}`, f: (a, b) => a + b - k, comm: true, id: () => k, idText: `${k}` },
    { text: `a * b = a + b + ab`, f: (a, b) => a + b + a * b, comm: true, id: () => 0, idText: "0" },
    { text: `a * b = ${k}a − b`, f: (a, b) => k * a - b, comm: false },
    { text: `a * b = a² + ${k}b`, f: (a, b) => a * a + k * b, comm: false },
    { text: `a * b = ab − ${k}`, f: (a, b) => a * b - k, comm: true },
    { text: `a * b = (a + b)/${k + 1}`, f: (a, b) => (a + b) / (k + 1), comm: true },
  ]);
}

export const SS3_BINARY_OPS: SyllabusChapter = {
  n: 14,
  title: "Binary operations",
  term: 2,
  world: "solar-lab",
  sections: [
    {
      title: "Binary operations on sets of numbers",
      makers: [
        (rng) => {
          const o = ops(rng);
          const [a, b] = [rng.int(-4, 6), rng.int(-4, 6)];
          const v = o.f(a, b);
          return {
            prompt: `A binary operation * is defined on the real numbers by ${o.text}. Evaluate ${signed(a)} * ${signed(b)}.`,
            options: options(
              num(v, 2).replace("-", "−"),
              [
                num(o.f(b, a) === v ? v + 2 : o.f(b, a), 2).replace("-", "−"),
                num(a * b, 2).replace("-", "−"),
                num(a + b, 2).replace("-", "−"),
              ],
              (k) => num(v + k, 2).replace("-", "−"),
            ),
            steps: [
              `Replace a with ${signed(a)} and b with ${signed(b)} in ${o.text.slice(8)}.`,
              `= ${num(v, 2).replace("-", "−")}.`,
            ],
          };
        },
        (rng) => {
          const o = ops(rng);
          const [a, b, c] = [rng.int(-2, 4), rng.int(-2, 4), rng.int(-2, 4)];
          const ab = o.f(a, b);
          const v = o.f(ab, c);
          return {
            prompt: `If ${o.text}, find (${signed(a)} * ${signed(b)}) * ${signed(c)}.`,
            options: options(
              num(v, 2).replace("-", "−"),
              [
                num(o.f(a, o.f(b, c)) === v ? v + 1 : o.f(a, o.f(b, c)), 2).replace("-", "−"),
                num(ab, 2).replace("-", "−"),
                num(v + 3, 2).replace("-", "−"),
              ],
              (k) => num(v - k, 2).replace("-", "−"),
            ),
            steps: [
              `Brackets first: ${signed(a)} * ${signed(b)} = ${num(ab, 2).replace("-", "−")}.`,
              `Then ${num(ab, 2).replace("-", "−")} * ${signed(c)} = ${num(v, 2).replace("-", "−")}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Properties: closure, commutativity and associativity",
      makers: [
        (rng) => {
          const o = ops(rng);
          return {
            prompt: `Is the operation ${o.text} commutative on the real numbers?`,
            options: [
              o.comm ? "Yes, a * b = b * a for all a, b" : "No, a * b ≠ b * a in general",
              o.comm ? "No, a * b ≠ b * a in general" : "Yes, a * b = b * a for all a, b",
              "Only for positive numbers",
              "Only when a = 0",
            ],
            steps: [
              "Commutative means a * b = b * a for every a and b.",
              o.comm
                ? "Swapping a and b gives the same expression."
                : `Try a = 1, b = 2: ${num(o.f(1, 2))} ≠ ${num(o.f(2, 1))}.`,
            ],
          };
        },
        (rng) => {
          const s = rng.pick([
            {
              set: "the odd whole numbers",
              op: "addition",
              a: "No: 1 + 3 = 4, which is not odd",
              w: "Yes: the sum of two odd numbers is odd",
            },
            {
              set: "the even whole numbers",
              op: "addition",
              a: "Yes: the sum of two even numbers is even",
              w: "No: 2 + 4 = 6 is not even",
            },
            {
              set: "the natural numbers",
              op: "subtraction",
              a: "No: 2 − 5 = −3 is not a natural number",
              w: "Yes: the difference of natural numbers is natural",
            },
            {
              set: "the integers",
              op: "multiplication",
              a: "Yes: the product of two integers is an integer",
              w: "No: 2 × 3 = 6 is not an integer",
            },
            {
              set: "the integers",
              op: "division",
              a: "No: 1 ÷ 2 = ½ is not an integer",
              w: "Yes: an integer divided by an integer is an integer",
            },
          ]);
          return {
            prompt: `Is the set of ${s.set} closed under ${s.op}?`,
            options: [s.a, s.w, "Only for numbers less than 10", "It depends on the order"],
            steps: [
              "A set is closed under an operation if combining any two members always gives a member of the set.",
              s.a + ".",
            ],
          };
        },
      ],
    },
    {
      title: "Identity and inverse elements",
      makers: [
        (rng) => {
          const k = rng.int(1, 6);
          const a = rng.int(-5, 9);
          const inv = 2 * k - a;
          const askInv = rng.next() < 0.5;
          return askInv
            ? {
                prompt: `For a * b = a + b − ${k} on the real numbers, the identity is e = ${k}. Find the inverse of ${signed(a)}.`,
                options: options(signed(inv), [signed(-a), signed(k - a), frac(1, a || 2)], (j) => signed(inv + j)),
                steps: [
                  `The inverse a⁻¹ satisfies ${signed(a)} * a⁻¹ = e = ${k}.`,
                  `${signed(a)} + a⁻¹ − ${k} = ${k}, so a⁻¹ = ${signed(inv)}.`,
                ],
              }
            : {
                prompt: `Find the identity element of the operation a * b = a + b − ${k} on the real numbers.`,
                options: options(String(k), [String(-k), "0", "1"], (j) => String(k + j)),
                steps: ["The identity e satisfies a * e = a.", `a + e − ${k} = a, so e = ${k}.`],
                tip: "Find the identity first; the inverse of a is the element that combines with a to give that identity.",
              };
        },
        (rng) => {
          const k = rng.int(2, 6);
          return {
            prompt: `For a ∘ b = ab/${k} on the non-zero real numbers, find the identity element.`,
            options: options(String(k), ["1", `1/${k}`, "0"], (j) => String(k + j)),
            steps: ["a ∘ e = a.", `ae/${k} = a, so e = ${k}.`],
          };
        },
      ],
    },
    {
      title: "The distributive property",
      makers: [
        (rng) => {
          const ops = [
            { rule: "a + b", f: (a: number, b: number) => a + b, show: (a: number, b: number) => `${a} + ${b}` },
            { rule: "a − b", f: (a: number, b: number) => a - b, show: (a: number, b: number) => `${a} − ${b}` },
            {
              rule: "2a + b",
              f: (a: number, b: number) => 2 * a + b,
              show: (a: number, b: number) => `2 × ${a} + ${b}`,
            },
            {
              rule: "a + b + 1",
              f: (a: number, b: number) => a + b + 1,
              show: (a: number, b: number) => `${a} + ${b} + 1`,
            },
            {
              rule: "a + b − 3",
              f: (a: number, b: number) => a + b - 3,
              show: (a: number, b: number) => `${a} + ${b} − 3`,
            },
            { rule: "ab", f: (a: number, b: number) => a * b, show: (a: number, b: number) => `${a} × ${b}` },
          ];
          const o = rng.pick(ops);
          const p = rng.int(2, 5);
          const q = rng.int(1, 6);
          const r = rng.int(1, 6);
          const inner = o.f(q, r);
          const left = p * inner;
          const right = o.f(p * q, p * r);
          const equal = left === right;
          const yes = `Yes: both sides equal ${signed(left)}`;
          const no = `No: ${signed(left)} ≠ ${signed(right)}`;
          return {
            prompt: `a * b = ${o.rule} on the real numbers. Work out ${p} × (${q} * ${r}) and (${p} × ${q}) * (${p} × ${r}). Is × distributive over * here?`,
            options: options(
              equal ? yes : no,
              equal
                ? [
                    `No: ${signed(left)} ≠ ${signed(left + p)}`,
                    `Yes: both sides equal ${signed(inner)}`,
                    `No: ${signed(inner)} ≠ ${signed(left)}`,
                  ]
                : [
                    `Yes: both sides equal ${signed(left)}`,
                    `Yes: both sides equal ${signed(right)}`,
                    `No: ${signed(inner)} ≠ ${signed(right)}`,
                  ],
              (k) => `No: ${signed(left + k)} ≠ ${signed(right)}`,
            ),
            steps: [
              `${q} * ${r} = ${o.show(q, r)} = ${signed(inner)}, so ${p} × (${q} * ${r}) = ${p} × ${signed(inner)} = ${signed(left)}.`,
              `${p} × ${q} = ${p * q} and ${p} × ${r} = ${p * r}, so ${p * q} * ${p * r} = ${o.show(p * q, p * r)} = ${signed(right)}.`,
              equal
                ? `Both sides are ${signed(left)}. In fact p(${o.rule.replace(/a/g, "q").replace(/b/g, "r")}) = ${o.rule.replace(/a/g, "pq").replace(/b/g, "pr")} for all values, so × is distributive over *.`
                : `${signed(left)} ≠ ${signed(right)}, so × is NOT distributive over *: one counter-example is enough.`,
            ],
            tip: "∘ is distributive over * when p ∘ (q * r) = (p ∘ q) * (p ∘ r) for ALL p, q, r.",
          };
        },
      ],
    },
  ],
};
