// src/lib/class-practice/syllabus/ss3-extra-geometry.ts
// More kinds of question for SSS 3 Chapters 6–10 (trig graphs, spheres,
// longitude and latitude, coordinate geometry, straight lines). Chapters 6, 8,
// 9 and 10 are diagram chapters: any question with numbers carries a figure,
// and every number printed on it comes from the question.
import { coordFigure } from "@/lib/geometry/coord-figures";
import { earthSliceFigure, globeFigure } from "@/lib/geometry/globe";
import { unitAngleFigure } from "@/lib/geometry/plane-figures";
import { tanGraphFigure, trigGraphFigure } from "@/lib/geometry/trig-figures";
import type { ExtraMakers } from "./extras";
import { commas, frac, lin, nonZero, num, options, signed, term } from "./helpers";

const R = 6400;
const PI = 22 / 7;
const rad = (d: number) => (d * Math.PI) / 180;
const km = (x: number) => `${commas(Math.round(x))} km`;
const lat = (d: number) => (d === 0 ? "0°" : `${Math.abs(d)}°${d > 0 ? "N" : "S"}`);
const lng = (d: number) => (d === 0 ? "0°" : `${Math.abs(d)}°${d > 0 ? "E" : "W"}`);
const PIT = "Take π = 22/7 and the radius of the earth R = 6400 km.";
const ky = (m: number) => (m === 1 ? "y" : m === -1 ? "−y" : `${signed(m)}y`);
const pt = (x: number, y: number) => `(${signed(x)}, ${signed(y)})`;
const TR = [
  [3, 4, 5],
  [5, 12, 13],
  [6, 8, 10],
  [8, 6, 10],
  [4, 3, 5],
] as const;

// ---------- Chapter 6: Trigonometric graphs ----------

const SURD_VAL: Record<number, string> = { 30: "1/2", 45: "1/√2", 60: "√3/2", 90: "1", 0: "0" };

const ch6: ExtraMakers = {
  "6|Trigonometrical ratios of any angle": [
    (rng) => {
      const ref = rng.pick([30, 45, 60]);
      const q = rng.int(2, 4);
      const t = q === 2 ? 180 - ref : q === 3 ? 180 + ref : 360 - ref;
      const f = rng.pick(["sin", "cos"] as const);
      const pos = f === "sin" ? q === 2 : q === 4;
      const v = SURD_VAL[f === "sin" ? ref : 90 - ref];
      const ans = `${pos ? "" : "−"}${v}`;
      return {
        prompt: `Find the exact value of ${f} ${t}°.`,
        figure: unitAngleFigure(t, `${t}°`),
        options: options(ans, [pos ? `−${v}` : v, `${pos ? "" : "−"}${SURD_VAL[f === "sin" ? 90 - ref : ref]}`, `${pos ? "−" : ""}${SURD_VAL[f === "sin" ? 90 - ref : ref]}`], (k) => ["0", "1", "−1", "√3"][k - 1]),
        steps: [`${t}° is in quadrant ${q}; its reference angle is ${ref}°.`, `By CAST, ${f} is ${pos ? "positive" : "negative"} in quadrant ${q}.`, `${f} ${t}° = ${ans}.`],
        tip: "CAST: All positive in Q1, Sin in Q2, Tan in Q3, Cos in Q4.",
      };
    },
  ],
  "6|The cosine graph": [
    (rng) => {
      const a = rng.int(1, 4);
      const c = rng.int(-2, 3);
      return {
        prompt: `What are the greatest and least values of y = ${a === 1 ? "" : a}cos x${term(c)}?`,
        figure: trigGraphFigure("cos", a, c, { label: `y = ${a === 1 ? "" : a}cos x${term(c)}` }),
        options: options(`${signed(a + c)} and ${signed(c - a)}`, [`${signed(a)} and ${signed(-a)}`, `${signed(a + c)} and ${signed(c)}`, `${signed(c + 1)} and ${signed(c - 1)}`], (k) => `${signed(a + c + k)} and ${signed(c - a - k)}`),
        steps: ["cos x goes from −1 to 1.", `Greatest: ${a}(1)${term(c)} = ${signed(a + c)}. Least: ${a}(−1)${term(c)} = ${signed(c - a)}.`],
      };
    },
  ],
  "6|The tangent graph": [
    (rng) => {
      const x = rng.pick([45, 135, 225, 315]);
      const v = x === 45 || x === 225 ? 1 : -1;
      return {
        prompt: `Use the graph of y = tan x to find tan ${x}°.`,
        figure: tanGraphFigure({ mark: x }),
        options: options(signed(v), [signed(-v), "0", "Not defined"], () => "√3"),
        steps: [`The reference angle is 45°, and tan 45° = 1.`, `tan is ${v > 0 ? "positive" : "negative"} at ${x}°, so tan ${x}° = ${signed(v)}.`],
        tip: "tan repeats every 180°: tan(x + 180°) = tan x.",
      };
    },
  ],
  "6|Solving equations from trigonometrical graphs": [
    (rng) => {
      const k = rng.pick([0.5, -0.5]);
      const xs = k > 0 ? [60, 300] : [120, 240];
      return {
        prompt: `From the graph of y = cos x, solve cos x = ${num(k)} for 0° ≤ x ≤ 360°.`,
        figure: trigGraphFigure("cos", 1, 0, { mark: xs[0], markLabel: "?", label: "y = cos x" }),
        options: options(`x = ${xs[0]}° or ${xs[1]}°`, k > 0 ? ["x = 60° or 120°", "x = 30° or 330°", "x = 60° only"] : ["x = 60° or 300°", "x = 120° or 300°", "x = 150° or 210°"], () => "x = 90°"),
        steps: [`Draw the line y = ${num(k)} across the graph; it cuts the curve twice.`, `cos 60° = 0.5, so the reference angle is 60°.`, `cos is ${k > 0 ? "positive in quadrants 1 and 4" : "negative in quadrants 2 and 3"}: x = ${xs[0]}° or ${xs[1]}°.`],
      };
    },
  ],
};

// ---------- Chapter 7: Spheres ----------

const ch7: ExtraMakers = {
  "7|Surface areas and volumes of spheres and hemispheres": [
    (rng) => {
      const r = rng.pick([3, 6, 9, 12]);
      const V = (4 / 3) * Math.PI * r ** 3;
      const Vtext = `${num((4 / 3) * r ** 3)}π`;
      return {
        prompt: `The volume of a sphere is ${Vtext} cm³. Find its radius.`,
        figure: { solid: "sphere", r, label: "r = ?" },
        options: options(`${r} cm`, [`${r * 2} cm`, `${num(r / 2)} cm`, `${num(Math.sqrt((V / Math.PI) * 0.75), 1)} cm`], (k) => `${r + k} cm`),
        steps: [`(4/3)πr³ = ${Vtext}, so r³ = ${num((4 / 3) * r ** 3)} × 3/4 = ${r ** 3}.`, `r = ∛${r ** 3} = ${r} cm.`],
      };
    },
  ],
};

// ---------- Chapter 8: Longitude and latitude ----------

const ch8: ExtraMakers = {
  "8|The earth as a sphere: poles, axis and great circles": [
    (rng) => {
      const f = rng.pick([
        { q: "The axis of the earth is the line joining:", a: "the North and South Poles", w: ["two points on the equator", "Greenwich and the equator", "the Tropics of Cancer and Capricorn"] },
        { q: "Which circle has the same radius as the earth?", a: "Every meridian circle (and the equator)", w: ["Every parallel of latitude", "Only the Arctic Circle", "None of them"] },
        { q: "A small circle on the earth is one whose centre is:", a: "not the centre of the earth", w: ["the centre of the earth", "on the equator", "at the North Pole"] },
      ]);
      return {
        prompt: f.q,
        options: [f.a, ...f.w] as [string, string, string, string],
        steps: [`${f.a.charAt(0).toUpperCase()}${f.a.slice(1)}.`, "Great circles (equator, meridians) are centred at the earth's centre; parallels other than the equator are small circles."],
      };
    },
    (rng) => {
      const f = rng.pick([
        { q: "Which pair of places must lie on the same great circle through both poles?", a: "Two places with the same longitude", w: ["Two places with the same latitude", "Any two places north of the equator", "Two places on the Tropic of Cancer"] },
        { q: "Two places on the equator are always on:", a: "the same great circle", w: ["the same meridian", "the same small circle", "opposite poles"] },
      ]);
      return {
        prompt: f.q,
        options: [f.a, ...f.w] as [string, string, string, string],
        steps: [`${f.a}.`, "A meridian and its opposite meridian make one great circle through both poles; the equator is a great circle."],
      };
    },
  ],
  "8|Angles of latitude and longitude (differences and time)": [
    (rng) => {
      const a = rng.int(1, 7) * 10;
      const north = rng.next() < 0.5;
      const b = rng.int(1, 6) * 10 * (north ? 1 : -1);
      const lA = a;
      const d = Math.abs(lA - b);
      return {
        prompt: `Find the difference in latitude between P(${lat(lA)}, 20°E) and Q(${lat(b)}, 20°E).`,
        figure: earthSliceFigure({
          places: [
            { name: "P", lat: lA },
            { name: "Q", lat: b },
          ],
          angles: [{ a: "P", b: "Q", label: "?" }],
          tags: [
            { name: "P", text: lat(lA) },
            { name: "Q", text: lat(b) },
          ],
          alt: `Slice along the meridian 20°E: P at ${lat(lA)} and Q at ${lat(b)}.`,
        }),
        options: options(`${d}°`, [`${Math.abs(lA + b) === d ? d + 20 : Math.abs(lA + b)}°`, `${180 - d}°`, `${lA}°`], (k) => `${d + 10 * k}°`),
        steps: [b > 0 ? "Both are north: subtract the latitudes." : "One is north and one is south: add the latitudes.", `Difference = ${d}°.`],
        tip: "Same side of the equator: subtract. Opposite sides: add.",
      };
    },
  ],
  "8|Radius of a parallel of latitude": [
    (rng) => {
      const t = rng.pick([60, 30, 45]);
      const r = R * Math.cos(rad(t));
      const len = 2 * PI * r;
      return {
        prompt: `Find the length of the parallel of latitude ${t}°N (the whole circle), to the nearest km. ${PIT}`,
        figure: earthSliceFigure({
          places: [{ name: "P", lat: t }],
          parallelAt: { name: "P", r: "r", R: "6400 km", theta: `${t}°` },
          alt: `Slice through the poles: the parallel ${t}°N has radius r = R cos ${t}°.`,
        }),
        options: options(km(len), [km(2 * PI * R), km(PI * r), km(2 * PI * R * Math.sin(rad(t)))], (k) => km(len + 200 * k)),
        steps: [`r = R cos ${t}° = 6400 × ${num(Math.cos(rad(t)), 4)} = ${km(r)}.`, `Length = 2πr = 2 × 22/7 × ${num(r, 1)} = ${km(len)}.`],
      };
    },
    (rng) => {
      const t = 60;
      const ask = rng.next() < 0.5;
      return {
        prompt: ask ? `The radius of a parallel of latitude is half the radius of the earth. What is its latitude?` : `At which latitude is the radius of the parallel equal to half the earth's radius?`,
        figure: earthSliceFigure({
          places: [{ name: "P", lat: t }],
          parallelAt: { name: "P", r: "½R", R: "R", theta: "θ" },
          alt: "Slice through the poles: the parallel at latitude θ has radius R/2.",
        }),
        options: ["60°N or 60°S", "30°N or 30°S", "45°N or 45°S", "90°N"],
        steps: ["r = R cos θ, so R cos θ = ½R.", "cos θ = ½, so θ = 60° (north or south)."],
      };
    },
  ],
  "8|Length of an arc of a circle (revision)": [
    (rng) => {
      const r = rng.pick([21, 42]);
      const theta = rng.pick([30, 45, 60, 90]);
      const L = Number(num((theta / 360) * 2 * PI * r, 2));
      return {
        prompt: `An arc of a circle of radius ${r} cm is ${L} cm long. Find the angle it makes at the centre, to the nearest degree.`,
        figure: earthSliceFigure({
          places: [
            { name: "A", lat: 0 },
            { name: "B", lat: theta },
          ],
          arcs: [{ from: 0, to: theta }],
          angles: [{ a: "A", b: "B", label: "?" }],
          alt: `A circle with an arc AB of length ${L} cm; the angle at the centre is unknown.`,
        }),
        options: options(`${Math.round(theta)}°`, [`${Math.round(theta / 2)}°`, `${Math.round(2 * theta)}°`, `${Math.round((L * 180) / (PI * r * r))}°`], (k) => `${Math.round(theta) + 5 * k}°`),
        steps: ["Arc length = θ/360 × 2πr.", `θ = ${L} × 360 ÷ (2 × 22/7 × ${r}) = ${num(theta, 1)}° ≈ ${Math.round(theta)}°.`],
      };
    },
  ],
  "8|Distance along a great circle (a meridian)": [
    (rng) => {
      const a = rng.int(1, 6) * 5;
      const b = -rng.int(1, 6) * 5;
      const d = a - b;
      const dist = (d / 360) * 2 * PI * R;
      return {
        prompt: `P(${lat(a)}, 10°W) and Q(${lat(b)}, 10°W) are on the same meridian on opposite sides of the equator. Find PQ along the meridian, to the nearest km. ${PIT}`,
        figure: earthSliceFigure({
          places: [
            { name: "P", lat: a },
            { name: "Q", lat: b },
          ],
          arcs: [{ from: b, to: a }],
          tags: [
            { name: "P", text: lat(a) },
            { name: "Q", text: lat(b) },
          ],
          alt: `Slice along 10°W: P at ${lat(a)}, Q at ${lat(b)}.`,
        }),
        options: options(km(dist), [km((d / 180) * 2 * PI * R), km((d / 360) * PI * R), km((Math.abs(a) / 360) * 2 * PI * R)], (k) => km(dist + 100 * k)),
        steps: [`Opposite sides of the equator: add the latitudes. ${a}° + ${-b}° = ${d}°.`, `PQ = ${d}/360 × 2 × 22/7 × 6400 = ${km(dist)}.`],
      };
    },
    (rng) => {
      const a = rng.int(1, 6) * 10;
      const distDeg = rng.pick([10, 15, 20, 30]);
      const dist = (distDeg / 360) * 2 * PI * R;
      return {
        prompt: `A ship sails due north from P(${lat(a)}, 5°E) a distance of ${km(dist)} along the meridian. Find its new latitude. ${PIT}`,
        figure: earthSliceFigure({
          places: [
            { name: "P", lat: a },
            { name: "Q", lat: Math.min(85, a + distDeg) },
          ],
          arcs: [{ from: a, to: Math.min(85, a + distDeg) }],
          tags: [
            { name: "P", text: lat(a) },
            { name: "Q", text: "?" },
          ],
          alt: `Slice along 5°E: the ship goes from P at ${lat(a)} to Q further north.`,
        }),
        options: options(lat(a + distDeg), [lat(a - distDeg), lat(distDeg), lat(a + 2 * distDeg)], (k) => lat(a + distDeg + 5 * k)),
        steps: [`Angle at the centre θ = distance × 360 ÷ (2πR) = ${commas(Math.round(dist))} × 360 ÷ (2 × 22/7 × 6400) ≈ ${distDeg}°.`, `New latitude = ${a}° + ${distDeg}° = ${lat(a + distDeg)}.`],
      };
    },
  ],
  "8|Distance along a parallel of latitude": [
    (rng) => {
      const t = rng.pick([0, 0, 30, 60]);
      const d = rng.int(2, 9) * 10;
      const dist = (d / 360) * 2 * PI * R * Math.cos(rad(t));
      const a = rng.int(0, 3) * 10;
      return {
        prompt: `A plane flies due east along latitude ${lat(t)} from A(${lat(t)}, ${lng(a)}) to B(${lat(t)}, ${lng(a + d)}). How far does it fly, to the nearest km? ${PIT}`,
        figure: globeFigure({
          view: { yaw: -(a + d / 2), tilt: 24 },
          parallels: [t],
          meridians: [a, a + d],
          paths: [{ kind: "parallel", at: t, from: a, to: a + d, tone: "ankara" }],
          places: [
            { name: "A", lat: t, lon: a },
            { name: "B", lat: t, lon: a + d },
          ],
          alt: `Globe: A and B on ${lat(t)}, at ${lng(a)} and ${lng(a + d)}.`,
        }),
        options: options(km(dist), t === 0 ? [km(dist / 2), km((d / 360) * PI * R), km(dist * 2)] : [km((d / 360) * 2 * PI * R), km((d / 360) * 2 * PI * R * Math.sin(rad(t))), km(dist / 2)], (k) => km(dist + 100 * k)),
        steps: [`Difference in longitude = ${d}°.`, t === 0 ? "On the equator the radius is R itself (cos 0° = 1)." : `Radius of the parallel = R cos ${t}°.`, `Distance = ${d}/360 × 2 × 22/7 × 6400 × cos ${t}° = ${km(dist)}.`],
      };
    },
    (rng) => {
      const t = rng.pick([30, 45, 60]);
      const d = rng.pick([30, 45, 60, 90]);
      const dist = (d / 360) * 2 * PI * R * Math.cos(rad(t));
      const a = rng.int(0, 2) * 10;
      return {
        prompt: `X(${t}°N, ${lng(a)}) and Y(${t}°N, ?) are ${km(dist)} apart along the parallel, with Y east of X. Find the longitude of Y. ${PIT}`,
        figure: globeFigure({
          view: { yaw: -(a + d / 2), tilt: 24 },
          parallels: [t],
          meridians: [a, a + d],
          paths: [{ kind: "parallel", at: t, from: a, to: a + d, tone: "ankara" }],
          places: [
            { name: "X", lat: t, lon: a },
            { name: "Y", lat: t, lon: a + d },
          ],
          alt: `Globe: X at ${t}°N, ${lng(a)} and Y further east on the same parallel.`,
        }),
        options: options(lng(a + d), [lng(a + Math.round(d * Math.cos(rad(t)))), lng(d), lng(a + 2 * d)], (k) => lng(a + d + 5 * k)),
        steps: [`Difference in longitude θ = distance × 360 ÷ (2πR cos ${t}°) = ${d}°.`, `Y is east, so its longitude is ${a}° + ${d}° = ${lng(a + d)}.`],
      };
    },
  ],
  "8|Shortest distance on the earth's surface": [
    (rng) => {
      const t = rng.pick([30, 45, 60]);
      const a = rng.int(0, 17) * 10;
      const over = ((180 - 2 * t) / 360) * 2 * PI * R;
      const along = 0.5 * 2 * PI * R * Math.cos(rad(t));
      return {
        prompt: `A(${t}°N, ${lng(a)}) and B(${t}°N, ${lng(a - 180)}) are on opposite meridians. How much shorter is the route over the North Pole than the route along the parallel, to the nearest km? ${PIT}`,
        figure: earthSliceFigure({
          places: [
            { name: "A", lat: t, side: 1 },
            { name: "B", lat: t, side: -1 },
          ],
          arcs: [
            { from: t, to: 90, side: 1 },
            { from: t, to: 90, side: -1 },
          ],
          parallelAt: { name: "A" },
          alt: `Slice through the poles: A and B at ${t}°N on opposite meridians.`,
        }),
        options: options(km(along - over), [km(over), km(along), km(along + over)], (k) => km(along - over + 100 * k)),
        steps: [`Over the pole: angle 180° − 2 × ${t}° = ${180 - 2 * t}°, distance ${km(over)}.`, `Along the parallel: 180/360 × 2πR cos ${t}° = ${km(along)}.`, `Saving = ${km(along - over)}.`],
        tip: "The shortest path between two places is along a great circle.",
      };
    },
    (rng) => {
      const t = rng.pick([20, 30, 40, 50]);
      const s = -rng.pick([10, 20, 30]);
      const d = t - s;
      const dist = (d / 360) * 2 * PI * R;
      return {
        prompt: `Two towns are on longitude 15°E at ${lat(t)} and ${lat(s)}. Is the shortest distance between them along the meridian, and how long is it, to the nearest km? ${PIT}`,
        figure: earthSliceFigure({
          places: [
            { name: "P", lat: t },
            { name: "Q", lat: s },
          ],
          arcs: [{ from: s, to: t }],
          tags: [
            { name: "P", text: lat(t) },
            { name: "Q", text: lat(s) },
          ],
          alt: `Slice along 15°E: P at ${lat(t)} and Q at ${lat(s)}.`,
        }),
        options: options(`Yes, ${km(dist)}`, [`No, it is over the pole`, `Yes, ${km(((t + s) / 360) * 2 * PI * R)}`, `Yes, ${km((d / 360) * PI * R)}`], (k) => `Yes, ${km(dist + 100 * k)}`),
        steps: ["A meridian is a great circle, so the shortest route between two places on it is along it.", `Angle = ${t}° + ${-s}° = ${d}°; distance = ${d}/360 × 2 × 22/7 × 6400 = ${km(dist)}.`],
      };
    },
  ],
};

// ---------- Chapter 9: Coordinate geometry ----------

const ch9: ExtraMakers = {
  "9|The Cartesian rectangular coordinates": [
    (rng) => {
      const x = nonZero(rng, -6, 6);
      const y = nonZero(rng, -6, 6);
      const axis = rng.pick(["x-axis", "y-axis"] as const);
      const img = axis === "x-axis" ? [x, -y] : [-x, y];
      return {
        prompt: `P${pt(x, y)} is reflected in the ${axis}. Write down the coordinates of its image.`,
        figure: coordFigure({
          points: [{ name: "P", at: [x, y], tag: pt(x, y) }, { name: "P′", at: img as [number, number], tag: "?" }],
          alt: `P${pt(x, y)} and its image P′ in the ${axis}.`,
        }),
        options: options(pt(img[0], img[1]), [pt(-img[0], -img[1]), pt(y, x), pt(-x, -y) === pt(img[0], img[1]) ? pt(x, y) : pt(-x, -y)], (k) => pt(img[0] + k, img[1])),
        steps: [axis === "x-axis" ? "In the x-axis, x stays and y changes sign." : "In the y-axis, y stays and x changes sign.", `Image = ${pt(img[0], img[1])}.`],
      };
    },
    (rng) => {
      const x = rng.int(-6, 6);
      const onX = rng.next() < 0.5;
      const P: [number, number] = onX ? [x === 0 ? 3 : x, 0] : [0, x === 0 ? -3 : x];
      return {
        prompt: `The point ${pt(P[0], P[1])} lies:`,
        figure: coordFigure({ points: [{ name: "P", at: P, tag: pt(P[0], P[1]) }], alt: `The point P${pt(P[0], P[1])}.` }),
        options: onX ? ["on the x-axis", "on the y-axis", "in quadrant 1", "at the origin"] : ["on the y-axis", "on the x-axis", "in quadrant 2", "at the origin"],
        steps: [onX ? "Its y-coordinate is 0, so it is on the x-axis." : "Its x-coordinate is 0, so it is on the y-axis.", "Points on an axis are in no quadrant."],
      };
    },
  ],
  "9|Plotting a linear graph": [
    (rng) => {
      const m = nonZero(rng, -3, 3);
      const c = rng.int(-4, 4);
      const x = nonZero(rng, -3, 3);
      const y = m * x + c;
      const k = y + rng.pick([1, -1, 2]);
      return {
        prompt: `Does the point ${pt(x, k)} lie on the line y = ${lin(m, c)}?`,
        figure: coordFigure({ lines: [{ m, c }], points: [{ name: "P", at: [x, k], tag: pt(x, k) }], alt: `The line y = ${lin(m, c)} and the point P${pt(x, k)}.` }),
        options: [`No: when x = ${signed(x)}, y = ${signed(y)}`, `Yes: it fits the equation`, `No: the gradient is wrong`, `Yes: it is on the y-axis`],
        steps: [`Substitute x = ${signed(x)}: y = ${signed(m)}(${signed(x)})${term(c)} = ${signed(y)}.`, `${signed(y)} ≠ ${signed(k)}, so the point is not on the line.`],
      };
    },
  ],
  "9|Distance between two points": [
    (rng) => {
      const [a, b, c] = rng.pick(TR);
      const x1 = rng.int(-4, 3);
      const y1 = rng.int(-4, 3);
      return {
        prompt: `A(${signed(x1)}, ${signed(y1)}) and B(${signed(x1 + a)}, k), with k > ${signed(y1)}, are ${c} units apart. Find k.`,
        figure: coordFigure({
          points: [{ name: "A", at: [x1, y1], tag: pt(x1, y1) }, { name: "B", at: [x1 + a, y1 + b], tag: "k = ?" }],
          segments: [{ a: "A", b: "B", label: `${c}`, tone: "ankara" }],
          alt: `A and B ${c} units apart.`,
        }),
        options: options(`k = ${signed(y1 + b)}`, [`k = ${signed(y1 - b)}`, `k = ${signed(b)}`, `k = ${signed(y1 + c)}`], (j) => `k = ${signed(y1 + b + j + 1)}`),
        steps: [`(${a})² + (k − ${signed(y1)})² = ${c}².`, `(k − ${signed(y1)})² = ${c * c - a * a}, so k − ${signed(y1)} = ${b}.`, `k = ${signed(y1 + b)}.`],
      };
    },
    (rng) => {
      const [a, b, c] = rng.pick(TR);
      const x = rng.pick([1, -1]) * a;
      const y = rng.pick([1, -1]) * b;
      return {
        prompt: `How far is the point ${pt(x, y)} from the origin?`,
        figure: coordFigure({ points: [{ name: "P", at: [x, y], tag: pt(x, y) }, { name: "O", at: [0, 0] }], segments: [{ a: "O", b: "P", label: "?", tone: "ankara" }], alt: `The point P${pt(x, y)} joined to the origin O.` }),
        options: options(`${c} units`, [`${a + b} units`, `${c * c} units`, `${Math.abs(a - b)} units`], (k) => `${c + k} units`),
        steps: ["Distance from O = √(x² + y²).", `√(${a * a} + ${b * b}) = √${c * c} = ${c}.`],
      };
    },
  ],
  "9|Mid-point of the line joining two points": [
    (rng) => {
      const x1 = rng.int(-6, 6);
      const y1 = rng.int(-6, 6);
      const x2 = x1 + 2 * rng.int(1, 4);
      const y2 = y1 + 2 * nonZero(rng, -3, 3);
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      return {
        prompt: `A${pt(x1, y1)}, B${pt(x2, y2)}. The point M is the mid-point of AB. Find the distance AM, to 2 d.p.`,
        figure: coordFigure({
          points: [{ name: "A", at: [x1, y1], tag: pt(x1, y1) }, { name: "B", at: [x2, y2], tag: pt(x2, y2) }, { name: "M", at: [mx, my] }],
          segments: [{ a: "A", b: "B", tone: "ankara" }],
          alt: `AB with its mid-point M.`,
        }),
        options: options(num(Math.hypot(mx - x1, my - y1), 2), [num(Math.hypot(x2 - x1, y2 - y1), 2), num(Math.abs(mx - x1) + Math.abs(my - y1), 2), num(Math.hypot(mx, my), 2)], (k) => num(Math.hypot(mx - x1, my - y1) + k / 2, 2)),
        steps: [`M = (${num(mx)}, ${num(my)}).`, `AM = √((${num(mx)} − ${signed(x1)})² + (${num(my)} − ${signed(y1)})²) = ${num(Math.hypot(mx - x1, my - y1), 2)} (half of AB).`],
      };
    },
    (rng) => {
      const x1 = rng.int(-5, 5);
      const y1 = rng.int(-5, 5);
      const x2 = x1 + rng.int(2, 6);
      const y2 = y1 + nonZero(rng, -5, 5);
      const ax = x1 + 2 * rng.int(1, 3);
      const ay = y1 + 2 * nonZero(rng, -3, 3);
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      const D: [number, number] = [x1 + x2 - ax, y1 + y2 - ay];
      return {
        prompt: `ABCD is a parallelogram with A${pt(x1, y1)}, B${pt(ax, ay)} and C${pt(x2, y2)}. The diagonals bisect each other. Find D.`,
        figure: coordFigure({
          points: [{ name: "A", at: [x1, y1], tag: pt(x1, y1) }, { name: "B", at: [ax, ay], tag: pt(ax, ay) }, { name: "C", at: [x2, y2], tag: pt(x2, y2) }, { name: "D", at: D, tag: "?" }],
          segments: [{ a: "A", b: "B" }, { a: "B", b: "C" }, { a: "C", b: "D" }, { a: "D", b: "A" }, { a: "A", b: "C", dashed: true }],
          alt: "Parallelogram ABCD with diagonal AC.",
        }),
        options: options(pt(D[0], D[1]), [pt(ax + x2 - x1, ay + y2 - y1), pt(mx * 2, ay), pt(-D[0], -D[1])], (k) => pt(D[0] + k, D[1])),
        steps: [`Mid-point of AC = (${num(mx)}, ${num(my)}), and it is also the mid-point of BD.`, `D = 2 × mid-point − B = ${pt(D[0], D[1])}.`],
      };
    },
  ],
  "9|Practical applications of coordinate geometry": [
    (rng) => {
      const [a, b] = rng.pick(TR);
      const x = rng.int(-3, 2);
      const y = rng.int(-3, 2);
      const A: [number, number] = [x, y];
      const B: [number, number] = [x + a, y];
      const C: [number, number] = [x, y + b];
      const area = (a * b) / 2;
      return {
        prompt: `Find the area of the triangle with vertices A${pt(...A)}, B${pt(...B)} and C${pt(...C)}.`,
        figure: coordFigure({
          points: [{ name: "A", at: A, tag: pt(...A) }, { name: "B", at: B, tag: pt(...B) }, { name: "C", at: C, tag: pt(...C) }],
          segments: [{ a: "A", b: "B" }, { a: "A", b: "C" }, { a: "B", b: "C" }],
          alt: "Right-angled triangle ABC with the right angle at A.",
        }),
        options: options(`${num(area)} square units`, [`${a * b} square units`, `${a + b} square units`, `${num(area / 2)} square units`], (k) => `${num(area + k)} square units`),
        steps: [`AB is horizontal (length ${a}) and AC is vertical (length ${b}), so the angle at A is 90°.`, `Area = ½ × ${a} × ${b} = ${num(area)} square units.`],
      };
    },
  ],
};

// ---------- Chapter 10: Straight lines ----------

const ch10: ExtraMakers = {
  "10|Angle between two lines; parallel and perpendicular lines": [
    (rng) => {
      const m = nonZero(rng, -4, 4);
      const k = nonZero(rng, -6, 6);
      const perp = rng.next() < 0.5;
      const n = perp ? -1 / m : m;
      return {
        prompt: `The line y = ${lin(m, 2)} is ${perp ? "perpendicular" : "parallel"} to the line y = kx ${k > 0 ? "+" : "−"} ${Math.abs(k)}. Find k.`,
        figure: coordFigure({
          lines: [
            { m, c: 2, label: `y = ${lin(m, 2)}` },
            { m: n, c: k, tone: "ankara", label: `y = kx ${k > 0 ? "+" : "−"} ${Math.abs(k)}` },
          ],
          alt: `The line y = ${lin(m, 2)} and a ${perp ? "perpendicular" : "parallel"} line y = kx ${k > 0 ? "+" : "−"} ${Math.abs(k)}.`,
        }),
        options: options(`k = ${frac(perp ? -1 : m, perp ? m : 1)}`, [`k = ${frac(perp ? 1 : -m, perp ? m : 1)}`, `k = ${signed(perp ? -m : 1 / m === Math.round(1 / m) ? 1 / m : m + 1)}`, `k = ${signed(k)}`], (j) => `k = ${signed(m + j)}`),
        steps: perp ? [`Perpendicular: m₁ × m₂ = −1.`, `${signed(m)} × k = −1, so k = ${frac(-1, m)}.`] : ["Parallel lines have equal gradients.", `k = ${signed(m)}.`],
      };
    },
  ],
  "10|Determining the equation from gradient and intercept": [
    (rng) => {
      const m = nonZero(rng, -4, 4);
      const c = rng.int(-6, 6);
      return {
        prompt: `A line has gradient ${signed(m)} and passes through (0, ${signed(c)}). Write its equation in the form ax + by + c = 0.`,
        figure: coordFigure({ lines: [{ m, c }], points: [{ name: "C", at: [0, c], tag: pt(0, c) }], alt: `A line through (0, ${signed(c)}).` }),
        options: options(`${lin(m, 0)} − y${term(c)} = 0`, [`${lin(m, 0)} + y${term(c)} = 0`, `${lin(c, 0)} − y${term(m)} = 0`, `${lin(m, 0)} − y${term(-c)} = 0`], (k) => `${lin(m + k, 0)} − y${term(c)} = 0`),
        steps: [`y = ${lin(m, c)}.`, `Move everything to one side: ${lin(m, 0)} − y${term(c)} = 0.`],
      };
    },
    (rng) => {
      const a = nonZero(rng, -5, 5);
      const b = rng.pick([2, 3, 4, 5]);
      const c = rng.int(-8, 8);
      return {
        prompt: `Find the gradient and the y-intercept of the line ${lin(a, 0)} − ${b}y${term(c)} = 0.`,
        figure: coordFigure({ lines: [{ m: a / b, c: c / b }], alt: `The line ${lin(a, 0)} − ${b}y${term(c)} = 0.` }),
        options: options(`gradient ${frac(a, b)}, intercept ${frac(c, b)}`, [`gradient ${frac(-a, b)}, intercept ${frac(c, b)}`, `gradient ${signed(a)}, intercept ${signed(c)}`, `gradient ${frac(b, a)}, intercept ${frac(-c, b)}`], (k) => `gradient ${frac(a + k * b, b)}, intercept ${frac(c, b)}`),
        steps: [`Make y the subject: ${b}y = ${lin(a, c)}.`, `y = ${frac(a, b)}x + (${frac(c, b)}).`, `Gradient ${frac(a, b)}, y-intercept ${frac(c, b)}.`],
      };
    },
  ],
  "10|Point-gradient form of the equation of a line": [
    (rng) => {
      const m = nonZero(rng, -3, 3);
      const x1 = nonZero(rng, -4, 4);
      const y1 = rng.int(-4, 4);
      const n = -1 / m;
      const cc = y1 - n * x1;
      return {
        prompt: `Find the equation of the line through ${pt(x1, y1)} perpendicular to y = ${lin(m, 1)}.`,
        figure: coordFigure({ lines: [{ m, c: 1 }, { m: n, c: cc, tone: "ankara" }], points: [{ name: "P", at: [x1, y1], tag: pt(x1, y1) }], alt: `The line y = ${lin(m, 1)} and a perpendicular line through P.` }),
        options: options(`${ky(m)} = −x${term(m * y1 + x1)}`, [`y = ${lin(m, y1 - m * x1)}`, `${ky(m)} = x${term(m * y1 - x1)}`, `${ky(m)} = −x${term(m * y1 - x1)}`], (k) => `${ky(m)} = −x${term(m * y1 + x1 + k)}`),
        steps: [`Perpendicular gradient = ${frac(-1, m)}.`, `y − ${signed(y1)} = ${frac(-1, m)}(x − ${signed(x1)}).`, `Multiply by ${signed(m)}: ${ky(m)} = −x${term(m * y1 + x1)}.`],
      };
    },
    (rng) => {
      const m = nonZero(rng, -4, 4);
      const x1 = nonZero(rng, -4, 4);
      const y1 = rng.int(-5, 5);
      const c = y1 - m * x1;
      return {
        prompt: `A line of gradient ${signed(m)} passes through ${pt(x1, y1)}. Where does it cut the y-axis?`,
        figure: coordFigure({ lines: [{ m, c }], points: [{ name: "P", at: [x1, y1], tag: pt(x1, y1) }, { name: "C", at: [0, c], tag: "?" }], alt: `The line through P cutting the y-axis at C.` }),
        options: options(pt(0, c), [pt(0, y1 + m * x1), pt(c, 0), pt(0, -c)], (k) => pt(0, c + k)),
        steps: [`y − ${signed(y1)} = ${signed(m)}(x − ${signed(x1)}).`, `Put x = 0: y = ${signed(y1)} − ${signed(m)} × ${signed(x1)} = ${signed(c)}.`],
      };
    },
  ],
  "10|Equation of a line through two points": [
    (rng) => {
      const m = nonZero(rng, -3, 3);
      const c = rng.int(-4, 4);
      const x1 = rng.int(-3, 0);
      const x2 = x1 + rng.int(1, 3);
      const x3 = x2 + rng.int(1, 2);
      const y3 = m * x3 + c;
      return {
        prompt: `The points ${pt(x1, m * x1 + c)}, ${pt(x2, m * x2 + c)} and (${signed(x3)}, k) are collinear. Find k.`,
        figure: coordFigure({ lines: [{ m, c }], points: [{ name: "A", at: [x1, m * x1 + c], tag: pt(x1, m * x1 + c) }, { name: "B", at: [x2, m * x2 + c], tag: pt(x2, m * x2 + c) }, { name: "C", at: [x3, y3], tag: "k = ?" }], alt: "Three points on one straight line." }),
        options: options(`k = ${signed(y3)}`, [`k = ${signed(-y3)}`, `k = ${signed(m * x2 + c + m)}`, `k = ${signed(y3 + m)}`], (j) => `k = ${signed(y3 + j)}`),
        steps: [`Gradient of AB = ${signed(m)}.`, `C on the same line: k = ${signed(m)} × ${signed(x3)}${term(c)} = ${signed(y3)}.`],
      };
    },
    (rng) => {
      const p = nonZero(rng, -6, 6);
      const q = nonZero(rng, -6, 6);
      return {
        prompt: `Find the equation of the line that cuts the x-axis at (${signed(p)}, 0) and the y-axis at (0, ${signed(q)}).`,
        figure: coordFigure({ lines: [{ m: -q / p, c: q }], points: [{ name: "A", at: [p, 0], tag: pt(p, 0) }, { name: "B", at: [0, q], tag: pt(0, q) }], alt: "A line through two points on the axes." }),
        options: options(`x/${signed(p)} + y/${signed(q)} = 1`.replace(/\/−(\d+)/g, "/(−$1)"), [`x/${signed(q)} + y/${signed(p)} = 1`.replace(/\/−(\d+)/g, "/(−$1)"), `${signed(p)}x + ${signed(q)}y = 1`, `x/${signed(p)} − y/${signed(q)} = 1`.replace(/\/−(\d+)/g, "/(−$1)")], (k) => `x/${signed(p + k)} + y/${signed(q)} = 1`),
        steps: ["Intercept form: x/a + y/b = 1, where a and b are the intercepts.", `a = ${signed(p)}, b = ${signed(q)}.`],
      };
    },
  ],
};

export const SS3_EXTRA_GEOMETRY: ExtraMakers = { ...ch6, ...ch7, ...ch8, ...ch9, ...ch10 };
