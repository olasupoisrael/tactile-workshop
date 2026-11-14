// src/lib/curriculum/workshop.gen.ts
// Engr. Ada — Construction Site: shapes, perimeter, straight-line angles,
// area, Pythagoras triples, polygon sums, circle theorems & trig across P1-3 to SSS 1-3.

import type { ClassBand } from "@/lib/progress-storage";
import { buildChoices, type GeneratedProblem, type Rng } from "./types";

export function generateWorkshopProblems(
  band: ClassBand,
  rng: Rng,
  requestedTopicId?: string,
): GeneratedProblem[] {
  const hostId = "engr-ada";
  const worldId = "workshop";

  const makeP1Perim = (): GeneratedProblem => {
    const l = rng.int(5, 11);
    const w = rng.int(2, l - 1);
    const perim = 2 * (l + w);
    return {
      instanceId: `ws-perim-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "ws-perim-box",
      nerdcTag: "NERDC P1-3 Perimeter of Rectangle",
      topicLabel: { en: "Site fence perimeter", pcm: "Measure round block" },
      prompt: {
        en: `Slab is ${l} m by ${w} m. Find perimeter.`,
        pcm: `Slab na ${l} m by ${w} m. Measure all round.`,
      },
      hint: {
        en: `Add all 4 sides: ${l} + ${w} + ${l} + ${w}.`,
        pcm: `Add ${l} + ${w} + ${l} + ${w}.`,
      },
      workingSteps: {
        en: [
          `Two long sides = ${l} + ${l} = ${2 * l} m.`,
          `Add two short sides: ${2 * l} + ${2 * w} = ${perim} m.`,
        ],
        pcm: [
          `Two long = ${2 * l} m, two short = ${2 * w} m.`,
          `All round = ${perim} m.`,
        ],
      },
      rightReaction: {
        en: `${perim} m rope goes round the pad cleanly.`,
        pcm: `${perim} m sharp! Tape measure no lie.`,
      },
      wrongReaction: {
        en: `Count all 4 sides around, not only 2.`,
        pcm: `Add all 4 sides round, no stop at 2.`,
      },
      diagram: {
        kind: "shape-measure",
        shape: "rectangle",
        labels: [`${l} m`, `${w} m`],
      },
      interaction: { kind: "keypad", answer: String(perim), unit: "m" },
      displayAnswer: `${perim} m`,
    };
  };

  const makeP1ShapeSides = (): GeneratedProblem => {
    const shapes = [
      { name: "Triangle", sides: 3 },
      { name: "Square", sides: 4 },
      { name: "Pentagon", sides: 5 },
      { name: "Hexagon", sides: 6 },
    ] as const;
    const chosen = rng.pick(shapes);
    const count = rng.int(2, 4);
    const total = chosen.sides * count;
    const { options, correctId } = buildChoices(
      rng,
      { en: `${total} steel rods`, pcm: `${total} iron rod` },
      [
        { en: `${total + chosen.sides} steel rods`, pcm: `${total + chosen.sides} iron rod` },
        { en: `${total - 1} steel rods`, pcm: `${total - 1} iron rod` },
        { en: `${total + 2} steel rods`, pcm: `${total + 2} iron rod` },
      ],
    );
    return {
      instanceId: `ws-sides-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "ws-shape-sides",
      nerdcTag: "NERDC P1-3 2D Shape Properties",
      topicLabel: { en: "2D truss frames", pcm: "Count shape sides" },
      prompt: {
        en: `We weld ${count} separate ${chosen.name} frames. How many sides in total?`,
        pcm: `We weld ${count} separate ${chosen.name}. How many sides dey altogether?`,
      },
      hint: {
        en: `Each ${chosen.name} uses ${chosen.sides} sides.`,
        pcm: `One ${chosen.name} get ${chosen.sides} sides.`,
      },
      workingSteps: {
        en: [
          `1 ${chosen.name} = ${chosen.sides} sides.`,
          `${count} × ${chosen.sides} = ${total} steel rods.`,
        ],
        pcm: [
          `One ${chosen.name} get ${chosen.sides} sides.`,
          `${count} × ${chosen.sides} = ${total}.`,
        ],
      },
      rightReaction: {
        en: `${total} rods ordered cleanly.`,
        pcm: `${total} rod correct! Frame go strong.`,
      },
      wrongReaction: {
        en: `Count corners/sides of 1 ${chosen.name} first, then times ${count}.`,
        pcm: `One ${chosen.name} get ${chosen.sides} sides. Times am by ${count}.`,
      },
      interaction: { kind: "choice", options, correctId },
      displayAnswer: `${total}`,
    };
  };

  const makeP4LineAngle = (): GeneratedProblem => {
    const a = rng.pick([35, 45, 55, 65, 72, 115, 125] as const);
    const missing = 180 - a;
    return {
      instanceId: `ws-ang-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "ws-line-angle",
      nerdcTag: "NERDC P4-6 Angles on a Straight Line",
      topicLabel: { en: "Straight-line beam angle", pcm: "Straight line angle" },
      prompt: {
        en: `Roof strut meets straight lintel (180°). One angle is ${a}°. Find x°.`,
        pcm: `Beam meet straight wood (180°). One side na ${a}°. Find x°.`,
      },
      hint: {
        en: `Angles on a straight line add up to 180°.`,
        pcm: `Angle on straight line must reach 180°.`,
      },
      workingSteps: {
        en: [
          `${a}° + x = 180°.`,
          `x = 180° − ${a}° = ${missing}°.`,
        ],
        pcm: [
          `${a}° + x = 180°.`,
          `x = 180° − ${a}° = ${missing}°.`,
        ],
      },
      rightReaction: {
        en: `${missing}° cut true to the spirit level.`,
        pcm: `${missing}° sharp! Beam sit flush.`,
      },
      wrongReaction: {
        en: `Subtract ${a}° from 180°.`,
        pcm: `Comot ${a}° from 180°.`,
      },
      diagram: {
        kind: "shape-measure",
        shape: "angle-line",
        labels: [`${a}°`, "x°"],
      },
      interaction: { kind: "keypad", answer: String(missing), unit: "deg" },
      displayAnswer: `${missing}°`,
    };
  };

  const makeP4Area = (): GeneratedProblem => {
    const l = rng.int(6, 14);
    const w = rng.int(4, 9);
    const area = l * w;
    return {
      instanceId: `ws-area-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "ws-area-rect",
      nerdcTag: "NERDC P4-6 Area of Rectangles",
      topicLabel: { en: "Floor tile area", pcm: "Floor tile area" },
      prompt: {
        en: `Courtyard floor measures ${l} m by ${w} m. Find area in m² for tiles.`,
        pcm: `Floor na ${l} m long by ${w} m wide. Find area (m²) for tiles.`,
      },
      hint: {
        en: `Area = length × width (${l} × ${w}).`,
        pcm: `Multiply length ${l} by width ${w}.`,
      },
      workingSteps: {
        en: [
          `Area = length × width.`,
          `${l} m × ${w} m = ${area} m².`,
        ],
        pcm: [
          `Area = length × width.`,
          `${l} × ${w} = ${area} m².`,
        ],
      },
      rightReaction: {
        en: `${area} m² ordered. Zero wasted ceramic tiles.`,
        pcm: `${area} m² sharp! No tile waste for site.`,
      },
      wrongReaction: {
        en: `Area multiplies length × width instead of adding sides.`,
        pcm: `Area dey multiply ${l} × ${w}, no be adding around.`,
      },
      diagram: {
        kind: "shape-measure",
        shape: "rectangle",
        labels: [`${l} m`, `${w} m`],
      },
      interaction: { kind: "keypad", answer: String(area), unit: "m^2" },
      displayAnswer: `${area} m²`,
    };
  };

  const makeJssPythagoras = (): GeneratedProblem => {
    const triples = [
      [3, 4, 5],
      [6, 8, 10],
      [5, 12, 13],
      [8, 15, 17],
    ] as const;
    const [a, b, c] = rng.pick(triples);
    return {
      instanceId: `ws-pyth-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "ws-pythagoras",
      nerdcTag: "NERDC JSS Pythagoras Theorem",
      topicLabel: { en: "Ladder & truss hypotenuse", pcm: "Pythagoras ladder" },
      prompt: {
        en: `Ladder foot sits ${a} m from wall and reaches ${b} m up. Find ladder length.`,
        pcm: `Ladder stay ${a} m from wall, climb reach ${b} m high. Find ladder length.`,
      },
      hint: {
        en: `Use c² = a² + b² for the right-angled wall triangle.`,
        pcm: `Use c² = ${a}² + ${b}², then take square root.`,
      },
      workingSteps: {
        en: [
          `c² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}.`,
          `Ladder length c = √${c * c} = ${c} m.`,
        ],
        pcm: [
          `c² = ${a * a} + ${b * b} = ${c * c}.`,
          `c = √${c * c} = ${c} m.`,
        ],
      },
      rightReaction: {
        en: `${c} m ladder locks safely against the wall.`,
        pcm: `${c} m ladder reach top cleanly!`,
      },
      wrongReaction: {
        en: `Square ${a} and ${b}, add them together, then take square root.`,
        pcm: `No just add ${a} + ${b}! Square two of dem first.`,
      },
      diagram: {
        kind: "shape-measure",
        shape: "right-triangle",
        labels: [`${b} m`, `${a} m`, `?`],
      },
      interaction: { kind: "keypad", answer: String(c), unit: "m" },
      displayAnswer: `${c} m`,
    };
  };

  const makeJssPolygon = (): GeneratedProblem => {
    const polys = [
      { name: "pentagon (5 sides)", n: 5, sum: 540 },
      { name: "hexagon (6 sides)", n: 6, sum: 720 },
      { name: "octagon (8 sides)", n: 8, sum: 1080 },
    ] as const;
    const poly = rng.pick(polys);
    const { options, correctId } = buildChoices(
      rng,
      { en: `${poly.sum}°`, pcm: `${poly.sum}°` },
      [
        { en: `${poly.n * 180}°`, pcm: `${poly.n * 180}°` },
        { en: `${poly.sum - 180}°`, pcm: `${poly.sum - 180}°` },
        { en: `${poly.sum + 180}°`, pcm: `${poly.sum + 180}°` },
      ],
    );
    return {
      instanceId: `ws-poly-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "ws-poly-angle",
      nerdcTag: "NERDC JSS Polygon Interior Angles",
      topicLabel: { en: "Polygon angle sum", pcm: "Polygon inside angle" },
      prompt: {
        en: `Find the interior angle sum of a ${poly.name} gazebo roof.`,
        pcm: `Find total inside angle of ${poly.name} gazebo roof.`,
      },
      hint: {
        en: `Use formula (n − 2) × 180° where n = ${poly.n}.`,
        pcm: `Use (n − 2) × 180° with n = ${poly.n}.`,
      },
      workingSteps: {
        en: [
          `Triangles inside = n − 2 = ${poly.n} − 2 = ${poly.n - 2}.`,
          `Sum = ${poly.n - 2} × 180° = ${poly.sum}°.`,
        ],
        pcm: [
          `Triangles inside = ${poly.n} − 2 = ${poly.n - 2}.`,
          `Sum = ${poly.n - 2} × 180° = ${poly.sum}°.`,
        ],
      },
      rightReaction: {
        en: `${poly.sum}° checks out. Every corner mitre closes clean.`,
        pcm: `${poly.sum}° correct! Joint go close clean.`,
      },
      wrongReaction: {
        en: `Subtract 2 from n = ${poly.n} before multiplying by 180°.`,
        pcm: `Always do (${poly.n} − 2) first, then × 180°.`,
      },
      interaction: { kind: "choice", options, correctId },
      displayAnswer: `${poly.sum}°`,
    };
  };

  const makeSssCircle = (): GeneratedProblem => {
    const circumAngle = rng.pick([34, 42, 48, 56, 62] as const);
    const centreAngle = circumAngle * 2;
    return {
      instanceId: `ws-circ-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "ws-circle-thm",
      nerdcTag: "NERDC SSS Circle Theorems",
      topicLabel: { en: "Circle theorem — centre angle", pcm: "Circle centre angle" },
      prompt: {
        en: `Arc AB subtends ${circumAngle}° at the circumference. Find angle subtended at centre O.`,
        pcm: `Arc AB make ${circumAngle}° for edge. Find angle wey e make for centre O.`,
      },
      hint: {
        en: `Angle at centre is twice the angle at circumference.`,
        pcm: `Angle for centre na double angle for edge.`,
      },
      workingSteps: {
        en: [
          `Circle theorem: Centre angle = 2 × circumference angle.`,
          `Centre angle = 2 × ${circumAngle}° = ${centreAngle}°.`,
        ],
        pcm: [
          `Centre angle = 2 × edge angle.`,
          `2 × ${circumAngle}° = ${centreAngle}°.`,
        ],
      },
      rightReaction: {
        en: `${centreAngle}° exact! Classic WAEC circle theorem.`,
        pcm: `${centreAngle}° sharp! WAEC circle question confirm.`,
      },
      wrongReaction: {
        en: `Double ${circumAngle}°; remember centre angle is 2× circumference angle.`,
        pcm: `Times ${circumAngle}° by 2 to get centre angle.`,
      },
      diagram: {
        kind: "shape-measure",
        shape: "circle-chord",
        labels: [`${circumAngle}°`, "?°"],
      },
      interaction: { kind: "keypad", answer: String(centreAngle), unit: "deg" },
      displayAnswer: `${centreAngle}°`,
    };
  };

  const makeSssTrig = (): GeneratedProblem => {
    const opp = rng.pick([15, 20, 25, 30] as const);
    const { options, correctId } = buildChoices(
      rng,
      { en: `${opp} m (tan 45° = 1)`, pcm: `${opp} m (tan 45° = 1)` },
      [
        { en: `${opp * 2} m`, pcm: `${opp * 2} m` },
        { en: `${Math.round(opp / 2)} m`, pcm: `${Math.round(opp / 2)} m` },
        { en: `${opp + 10} m`, pcm: `${opp + 10} m` },
      ],
    );
    return {
      instanceId: `ws-trig-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "ws-trig-elev",
      nerdcTag: "NERDC SSS Trigonometry & Angle of Elevation",
      topicLabel: { en: "Mast elevation trig", pcm: "SOHCAHTOA height" },
      prompt: {
        en: `From ${opp} m away on flat ground, top of mast has 45° elevation. Height?`,
        pcm: `Stay ${opp} m from pole, look up at 45° angle. Find pole height.`,
      },
      hint: {
        en: `tan(45°) = opposite / adjacent = h / ${opp}.`,
        pcm: `tan(45°) = height / ${opp}, and tan(45°) = 1.`,
      },
      workingSteps: {
        en: [
          `tan(45°) = 1 = height / ${opp}.`,
          `height = ${opp} × 1 = ${opp} m.`,
        ],
        pcm: [
          `tan(45°) = 1 = height / ${opp}.`,
          `height = ${opp} m.`,
        ],
      },
      rightReaction: {
        en: `${opp} m mast measured with pure SOHCAHTOA.`,
        pcm: `${opp} m correct! Mast survey complete.`,
      },
      wrongReaction: {
        en: `At 45°, opposite and adjacent legs of a right triangle are equal.`,
        pcm: `For 45° right triangle, height equal ground distance.`,
      },
      diagram: {
        kind: "shape-measure",
        shape: "right-triangle",
        labels: ["h = ?", `${opp} m`, "45°"],
      },
      interaction: { kind: "choice", options, correctId },
      displayAnswer: `${opp} m`,
    };
  };

  const bank: Record<ClassBand, Record<string, () => GeneratedProblem>> = {
    p1_3: { "ws-perim-box": makeP1Perim, "ws-shape-sides": makeP1ShapeSides },
    p4_6: { "ws-line-angle": makeP4LineAngle, "ws-area-rect": makeP4Area },
    jss: { "ws-pythagoras": makeJssPythagoras, "ws-poly-angle": makeJssPolygon },
    sss: { "ws-circle-thm": makeSssCircle, "ws-trig-elev": makeSssTrig },
  };

  const builders = bank[band];
  if (requestedTopicId && builders[requestedTopicId]) {
    return [builders[requestedTopicId]!()];
  }
  const fns = Object.values(builders);
  return Array.from({ length: 5 }, (_, idx) => fns[idx % fns.length]!());
}
