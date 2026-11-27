// src/lib/curriculum/workshop.gen.ts
// Engr. Ada — Construction Site: shapes, perimeter, area, volume, cylinders,
// Pythagoras, similarity, circle theorems, trig, sectors, cosine rule & statics across P1-3 to SSS 1-3.

import type { ClassBand, SecondaryFocus } from "@/lib/progress-storage";
import { buildChoices, type GeneratedProblem, type MathTrack, type Rng } from "./types";

export function generateWorkshopProblems(
  band: ClassBand,
  rng: Rng,
  requestedTopicId?: string,
  options?: { count?: number; secondaryFocus?: SecondaryFocus },
): GeneratedProblem[] {
  const hostId = "engr-ada";
  const worldId = "workshop";
  let seq = 0;
  const nextId = (tag: string) => `${tag}-${rng.int(1000, 9999)}-${++seq}`;

  const makeP1Perim = (): GeneratedProblem => {
    const l = rng.int(5, 11);
    const w = rng.int(2, l - 1);
    const perim = 2 * (l + w);
    const space = rng.pick([
      { en: "Bedroom rug", pcm: "Room rug" },
      { en: "Garden patio", pcm: "Garden floor" },
      { en: "Study room", pcm: "Study room" },
    ] as const);
    return {
      instanceId: nextId("ws-perim"),
      worldId,
      hostId,
      band,
      topicId: "ws-perim-box",
      nerdcTag: "NERDC P1-3 Perimeter of Rectangle",
      topicLabel: { en: "Room & garden perimeter", pcm: "Measure round floor" },
      prompt: {
        en: `${space.en} is ${l} m by ${w} m. Find the perimeter.`,
        pcm: `${space.pcm} na ${l} m by ${w} m. Measure all round.`,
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
    const { options: opts, correctId } = buildChoices(
      rng,
      { en: `${total} steel rods`, pcm: `${total} iron rod` },
      [
        { en: `${total + chosen.sides} steel rods`, pcm: `${total + chosen.sides} iron rod` },
        { en: `${total - 1} steel rods`, pcm: `${total - 1} iron rod` },
        { en: `${total + 2} steel rods`, pcm: `${total + 2} iron rod` },
        { en: `${total + 4} steel rods`, pcm: `${total + 4} iron rod` },
      ],
    );
    return {
      instanceId: nextId("ws-sides"),
      worldId,
      hostId,
      band,
      topicId: "ws-shape-sides",
      nerdcTag: "NERDC P1-3 2D Shape Properties",
      topicLabel: { en: "2D truss frames", pcm: "Count shape sides" },
      prompt: {
        en: `We weld ${count} separate ${chosen.name} frames. How many sides are there in total?`,
        pcm: `We weld ${count} separate ${chosen.name} frames. How many sides dem get altogether?`,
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
        en: `Count sides of 1 ${chosen.name}, then multiply by ${count}.`,
        pcm: `One ${chosen.name} get ${chosen.sides} sides. Times ${count}.`,
      },
      interaction: { kind: "choice", options: opts, correctId },
      displayAnswer: `${total}`,
    };
  };

  const makeP1LineCm = (): GeneratedProblem => {
    const isCut = rng.int(0, 1) === 0;
    const a = rng.int(18, 45);
    const b = rng.int(8, 15);
    if (isCut) {
      const left = a - b;
      return {
        instanceId: nextId("ws-cmcut"),
        worldId,
        hostId,
        band,
        topicId: "ws-line-cm",
        nerdcTag: "NERDC P1-3 Measuring Length (cm)",
        topicLabel: { en: "Cut timber length", pcm: "Measure cut wood" },
        prompt: {
          en: `A plank is ${a} cm long, and Ada cuts ${b} cm off. How many cm are left?`,
          pcm: `Plank na ${a} cm long, and Ada cut ${b} cm comot. How many cm remain?`,
        },
        hint: {
          en: `Take ${b} cm away from ${a} cm.`,
          pcm: `Comot ${b} from ${a}.`,
        },
        workingSteps: {
          en: [
            `Start = ${a} cm, Cut = ${b} cm.`,
            `${a} − ${b} = ${left} cm left.`,
          ],
          pcm: [
            `Full = ${a} cm, Cut = ${b} cm.`,
            `${a} − ${b} = ${left} cm remain.`,
          ],
        },
        rightReaction: {
          en: `${left} cm left! Clean saw cut.`,
          pcm: `${left} cm remain! Wood cut straight.`,
        },
        wrongReaction: {
          en: `Subtract ${b} from ${a} carefully.`,
          pcm: `Comot ${b} from ${a} well.`,
        },
        interaction: { kind: "keypad", answer: String(left), unit: "cm" },
        displayAnswer: `${left} cm`,
      };
    }

    const total = a + b;
    return {
      instanceId: nextId("ws-cmadd"),
      worldId,
      hostId,
      band,
      topicId: "ws-line-cm",
      nerdcTag: "NERDC P1-3 Joining Lengths (cm)",
      topicLabel: { en: "Join timber lengths", pcm: "Join plank cm" },
      prompt: {
        en: `Ada joins a ${a} cm plank with a ${b} cm plank. What is the total length in cm?`,
        pcm: `Ada join ${a} cm wood with ${b} cm wood. Wetin be the total length in cm?`,
      },
      hint: {
        en: `Add ${a} and ${b} together.`,
        pcm: `Add ${a} join ${b}.`,
      },
      workingSteps: {
        en: [
          `Plank 1 = ${a} cm, Plank 2 = ${b} cm.`,
          `${a} + ${b} = ${total} cm.`,
        ],
        pcm: [
          `Wood 1 = ${a} cm, Wood 2 = ${b} cm.`,
          `${a} + ${b} = ${total} cm.`,
        ],
      },
      rightReaction: {
        en: `${total} cm joined end to end!`,
        pcm: `${total} cm confirm! Beam tight.`,
      },
      wrongReaction: {
        en: `Add both lengths together: ${a} + ${b}.`,
        pcm: `Add ${a} join ${b} together.`,
      },
      interaction: { kind: "keypad", answer: String(total), unit: "cm" },
      displayAnswer: `${total} cm`,
    };
  };

  const makeP1TileCount = (): GeneratedProblem => {
    const rows = rng.int(2, 5);
    const cols = rng.int(3, 7);
    const total = rows * cols;
    return {
      instanceId: nextId("ws-tiles"),
      worldId,
      hostId,
      band,
      topicId: "ws-tile-count",
      nerdcTag: "NERDC P1-3 Array Multiplication (Tiles)",
      topicLabel: { en: "Count floor tiles", pcm: "Count block tiles" },
      prompt: {
        en: `Slab has ${rows} rows of ${cols} tiles. Count all tiles.`,
        pcm: `Floor get ${rows} row with ${cols} tile each. Count all.`,
      },
      hint: {
        en: `Multiply ${rows} rows by ${cols} tiles.`,
        pcm: `Times ${rows} rows by ${cols} tiles.`,
      },
      workingSteps: {
        en: [
          `1 row = ${cols} tiles.`,
          `${rows} × ${cols} = ${total} tiles.`,
        ],
        pcm: [
          `One row = ${cols} tiles.`,
          `${rows} × ${cols} = ${total} tiles.`,
        ],
      },
      rightReaction: {
        en: `${total} tiles packed cleanly!`,
        pcm: `${total} tiles sharp! Floor neat.`,
      },
      wrongReaction: {
        en: `Add ${cols} tiles ${rows} times.`,
        pcm: `Count ${cols} tiles ${rows} times.`,
      },
      diagram: {
        kind: "shape-measure",
        shape: "rectangle",
        labels: [`${cols} tiles`, `${rows} rows`],
      },
      interaction: { kind: "keypad", answer: String(total) },
      displayAnswer: `${total}`,
    };
  };

  const makeP4LineAngle = (): GeneratedProblem => {
    const a = rng.pick([35, 45, 55, 65, 72, 115, 125] as const);
    const missing = 180 - a;
    return {
      instanceId: nextId("ws-ang"),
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
        labels: a > 90 ? [`${a}°`, "x°"] : ["x°", `${a}°`],
      },
      interaction: { kind: "keypad", answer: String(missing), unit: "deg" },
      displayAnswer: `${missing}°`,
    };
  };

  const makeP4Area = (): GeneratedProblem => {
    const w = rng.int(4, 8);
    const l = w + rng.int(2, 6);
    const area = l * w;
    return {
      instanceId: nextId("ws-area"),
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
      interaction: { kind: "keypad", answer: String(area), unit: "m²" },
      displayAnswer: `${area} m²`,
    };
  };

  const makeP4PerimLshape = (): GeneratedProblem => {
    const bigL = rng.int(8, 14);
    const bigW = rng.int(6, 10);
    const cutL = rng.int(2, 4);
    const cutW = rng.int(2, 4);
    const armL = bigL - cutL;
    const armW = bigW - cutW;
    const perim = 2 * (bigL + bigW);
    return {
      instanceId: nextId("ws-lperim"),
      worldId,
      hostId,
      band,
      topicId: "ws-perim-lshape",
      nerdcTag: "NERDC P4-6 Compound L-Shape Perimeter",
      topicLabel: { en: "L-shape deck perimeter", pcm: "L-shape edge distance" },
      prompt: {
        en: `An L-shaped deck has side lengths ${bigL} m, ${bigW} m, ${armL} m, ${cutW} m, ${cutL} m, and ${armW} m. Find its total perimeter.`,
        pcm: `L-shape deck get side lengths ${bigL} m, ${bigW} m, ${armL} m, ${cutW} m, ${cutL} m, and ${armW} m. Find the total perimeter.`,
      },
      hint: {
        en: `Add all 6 outer edge lengths cleanly around the L-shape.`,
        pcm: `Add all 6 outside edge lengths round the L-shape.`,
      },
      workingSteps: {
        en: [
          `Sum horizontal edges: ${bigL} + ${armL} + ${cutL} = ${2 * bigL} m.`,
          `Sum vertical edges: ${bigW} + ${cutW} + ${armW} = ${2 * bigW} m. Total = ${perim} m.`,
        ],
        pcm: [
          `Flat sides = ${bigL} + ${armL} + ${cutL} = ${2 * bigL} m.`,
          `Up sides = ${bigW} + ${cutW} + ${armW} = ${2 * bigW} m. Total = ${perim} m.`,
        ],
      },
      rightReaction: {
        en: `${perim} m skirting board measured to the millimetre.`,
        pcm: `${perim} m confirm! L-shape measurement neat.`,
      },
      wrongReaction: {
        en: `Include every one of the 6 edges around the L-shape.`,
        pcm: `Count all 6 sides round, no forget inside step.`,
      },
      interaction: { kind: "keypad", answer: String(perim), unit: "m" },
      displayAnswer: `${perim} m`,
    };
  };

  const makeP4CuboidVol = (): GeneratedProblem => {
    const l = rng.int(3, 6);
    const w = rng.int(2, 5);
    const h = rng.int(2, 4);
    const vol = l * w * h;
    return {
      instanceId: nextId("ws-cvol"),
      worldId,
      hostId,
      band,
      topicId: "ws-cuboid-vol",
      nerdcTag: "NERDC P4-6 Volume of Cuboids",
      topicLabel: { en: "Cuboid tank volume", pcm: "Tank volume (L×W×H)" },
      prompt: {
        en: `Water tank cuboid measures ${l} m by ${w} m by ${h} m. Find volume in m³.`,
        pcm: `Water tank na ${l} m long, ${w} m wide, ${h} m high. Find volume (m³).`,
      },
      hint: {
        en: `Volume = length × width × height (${l} × ${w} × ${h}).`,
        pcm: `Multiply ${l} × ${w} × ${h} together.`,
      },
      workingSteps: {
        en: [
          `Base area = ${l} × ${w} = ${l * w} m².`,
          `Volume = ${l * w} × ${h} = ${vol} m³.`,
        ],
        pcm: [
          `Bottom = ${l} × ${w} = ${l * w} m².`,
          `Volume = ${l * w} × ${h} = ${vol} m³.`,
        ],
      },
      rightReaction: {
        en: `${vol} m³ tank ready for concrete pour!`,
        pcm: `${vol} m³ confirm! Tank volume sharp.`,
      },
      wrongReaction: {
        en: `Multiply all three dimensions: ${l} × ${w} × ${h}.`,
        pcm: `Multiply all three numbers: ${l} × ${w} × ${h}.`,
      },
      interaction: { kind: "keypad", answer: String(vol), unit: "m³" },
      displayAnswer: `${vol} m³`,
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
    if (rng.int(0, 1) === 1) {
      return {
        instanceId: nextId("ws-pythl"),
        worldId,
        hostId,
        band,
        topicId: "ws-pythagoras",
        nerdcTag: "NERDC JSS Pythagoras Theorem — Missing Leg",
        topicLabel: { en: "Ladder & truss hypotenuse", pcm: "Pythagoras ladder" },
        prompt: {
          en: `A ${c} m ladder leans with its foot ${a} m from a vertical wall. How high up does it reach?`,
          pcm: `Ladder of ${c} m stand ${a} m from wall. How high up the wall e reach?`,
        },
        hint: {
          en: `Rearrange Pythagoras: b² = c² − a², then take the square root.`,
          pcm: `Use b² = ${c}² − ${a}², then take square root.`,
        },
        workingSteps: {
          en: [
            `b² = ${c}² − ${a}² = ${c * c} − ${a * a} = ${b * b}.`,
            `Height b = √${b * b} = ${b} m.`,
          ],
          pcm: [
            `b² = ${c * c} − ${a * a} = ${b * b}.`,
            `Height b = √${b * b} = ${b} m.`,
          ],
        },
        rightReaction: {
          en: `${b} m wall height exact by Pythagoras subtraction!`,
          pcm: `${b} m wall height confirm! Pythagoras sharp.`,
        },
        wrongReaction: {
          en: `Since hypotenuse ${c} m is given, subtract ${a}² from ${c}² before taking √.`,
          pcm: `Hypotenuse ${c} m dey already, so do ${c}² minus ${a}² first.`,
        },
        diagram: {
          kind: "shape-measure",
          shape: "right-triangle",
          labels: [`? m`, `${a} m`, `${c} m`],
        },
        interaction: { kind: "keypad", answer: String(b), unit: "m" },
        displayAnswer: `${b} m`,
      };
    }
    return {
      instanceId: nextId("ws-pyth"),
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
      { name: "pentagon (5 sides)", n: 5, sum: 540, each: 108 },
      { name: "hexagon (6 sides)", n: 6, sum: 720, each: 120 },
      { name: "octagon (8 sides)", n: 8, sum: 1080, each: 135 },
    ] as const;
    const poly = rng.pick(polys);
    if (rng.int(0, 1) === 1) {
      const ext = 360 / poly.n;
      const { options: opts, correctId } = buildChoices(
        rng,
        { en: `${poly.each}°`, pcm: `${poly.each}°` },
        [
          { en: `${ext}°`, pcm: `${ext}°` },
          { en: `${poly.sum}°`, pcm: `${poly.sum}°` },
          { en: `${poly.each + 15}°`, pcm: `${poly.each + 15}°` },
          { en: `${poly.each - 12}°`, pcm: `${poly.each - 12}°` },
        ],
      );
      return {
        instanceId: nextId("ws-polye"),
        worldId,
        hostId,
        band,
        topicId: "ws-poly-angle",
        nerdcTag: "NERDC JSS Regular Polygon Interior Angle",
        topicLabel: { en: "Polygon angle sum", pcm: "Polygon inside angle" },
        prompt: {
          en: `Find ONE interior angle of a regular ${poly.name} roof frame.`,
          pcm: `Find ONE inside corner angle of regular ${poly.name} roof.`,
        },
        hint: {
          en: `Divide sum (n − 2) × 180° by n = ${poly.n}, or compute 180° − (360° / ${poly.n}).`,
          pcm: `Divide total (n − 2) × 180° by ${poly.n}.`,
        },
        workingSteps: {
          en: [
            `Interior sum = (${poly.n} − 2) × 180° = ${poly.sum}°.`,
            `Each corner = ${poly.sum}° / ${poly.n} = ${poly.each}°.`,
          ],
          pcm: [
            `Total inside angle = ${poly.sum}°.`,
            `One corner = ${poly.sum}° / ${poly.n} = ${poly.each}°.`,
          ],
        },
        rightReaction: {
          en: `${poly.each}° per corner! Regular ${poly.n}-gon frame fits flush.`,
          pcm: `${poly.each}° sharp! Regular corner joint balance.`,
        },
        wrongReaction: {
          en: `Divide total sum ${poly.sum}° equally among all ${poly.n} corners.`,
          pcm: `Divide ${poly.sum}° by ${poly.n} corners to get one corner.`,
        },
        interaction: { kind: "choice", options: opts, correctId },
        displayAnswer: `${poly.each}°`,
      };
    }
    const { options: opts, correctId } = buildChoices(
      rng,
      { en: `${poly.sum}°`, pcm: `${poly.sum}°` },
      [
        { en: `${poly.n * 180}°`, pcm: `${poly.n * 180}°` },
        { en: `${poly.sum - 180}°`, pcm: `${poly.sum - 180}°` },
        { en: `${poly.sum + 180}°`, pcm: `${poly.sum + 180}°` },
        { en: `${poly.sum + 360}°`, pcm: `${poly.sum + 360}°` },
      ],
    );
    return {
      instanceId: nextId("ws-poly"),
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
      interaction: { kind: "choice", options: opts, correctId },
      displayAnswer: `${poly.sum}°`,
    };
  };

  const makeJssCylinderVol = (): GeneratedProblem => {
    const r = rng.pick([7, 14] as const);
    const h = rng.pick([5, 10, 12, 15, 20] as const);
    const baseArea = r === 7 ? 154 : 616;
    const vol = baseArea * h;
    return {
      instanceId: nextId("ws-cyl"),
      worldId,
      hostId,
      band,
      topicId: "ws-cylinder-vol",
      nerdcTag: "NERDC JSS Volume of a Cylinder",
      topicLabel: { en: "Cylinder pipe volume", pcm: "Cylinder drum volume" },
      prompt: {
        en: `Cylindrical pillar has radius r = ${r} cm and height h = ${h} cm. Using π = 22/7, find volume.`,
        pcm: `Round pillar get radius r = ${r} cm and height h = ${h} cm. Take π = 22/7, find volume.`,
      },
      hint: {
        en: `Use V = πr²h = (22/7) × ${r} × ${r} × ${h}.`,
        pcm: `Use V = (22/7) × ${r} × ${r} × ${h}.`,
      },
      workingSteps: {
        en: [
          `Base area πr² = (22/7) × ${r} × ${r} = ${baseArea} cm².`,
          `Volume = ${baseArea} × ${h} = ${vol} cm³.`,
        ],
        pcm: [
          `Base circle = (22/7) × ${r}² = ${baseArea} cm².`,
          `Volume = ${baseArea} × ${h} = ${vol} cm³.`,
        ],
      },
      rightReaction: {
        en: `${vol} cm³ concrete volume calculated to perfection!`,
        pcm: `${vol} cm³ confirm! Pillar mould ready.`,
      },
      wrongReaction: {
        en: `Remember to square radius (${r} × ${r}) in V = πr²h.`,
        pcm: `Square radius ${r} × ${r} inside (22/7) × r² × ${h}.`,
      },
      diagram: {
        kind: "shape-measure",
        shape: "cylinder",
        labels: [`r = ${r} cm`, `h = ${h} cm`],
      },
      interaction: { kind: "keypad", answer: String(vol), unit: "cm³" },
      displayAnswer: `${vol} cm³`,
    };
  };

  const makeJssCongruentScale = (): GeneratedProblem => {
    const b1 = rng.pick([3, 4, 5] as const);
    const h1 = rng.pick([2, 3, 4, 6] as const);
    const k = rng.pick([2, 3, 4] as const);
    const b2 = b1 * k;
    const h2 = h1 * k;
    return {
      instanceId: nextId("ws-scale"),
      worldId,
      hostId,
      band,
      topicId: "ws-congruent-scale",
      nerdcTag: "NERDC JSS Similar Triangles & Scale Factors",
      topicLabel: { en: "Similar truss scaling", pcm: "Similar triangle scale" },
      prompt: {
        en: `Two roof trusses are similar. Small has base ${b1} m, height ${h1} m. Large base is ${b2} m. Find height.`,
        pcm: `Two roof triangle similar. Small get base ${b1} m, height ${h1} m. Big base na ${b2} m. Wetin be big height?`,
      },
      hint: {
        en: `Find scale factor ${b2} ÷ ${b1}, then multiply small height ${h1} by it.`,
        pcm: `Find scale factor ${b2} ÷ ${b1}, then times ${h1}.`,
      },
      workingSteps: {
        en: [
          `Scale factor k = ${b2} / ${b1} = ${k}.`,
          `Large height = ${h1} × ${k} = ${h2} m.`,
        ],
        pcm: [
          `Scale factor = ${b2} / ${b1} = ${k}.`,
          `Big height = ${h1} × ${k} = ${h2} m.`,
        ],
      },
      rightReaction: {
        en: `${h2} m truss height scaled cleanly (×${k}).`,
        pcm: `${h2} m sharp! Scale ×${k} confirm.`,
      },
      wrongReaction: {
        en: `Multiply height by the ratio ${b2}/${b1}, do not add the difference.`,
        pcm: `Multiply ${h1} by scale ratio ${b2}/${b1}, no add.`,
      },
      diagram: {
        kind: "shape-measure",
        shape: "right-triangle",
        labels: [`h₁=${h1}m, h₂=?`, `b₁=${b1}m, b₂=${b2}m`, "Similar"],
      },
      interaction: { kind: "keypad", answer: String(h2), unit: "m" },
      displayAnswer: `${h2} m`,
    };
  };

  const makeSssCircle = (): GeneratedProblem => {
    const circumAngle = rng.pick([34, 42, 48, 56, 62] as const);
    const centreAngle = circumAngle * 2;
    if (rng.int(0, 1) === 1) {
      return {
        instanceId: nextId("ws-circc"),
        worldId,
        hostId,
        band,
        track: "core",
        topicId: "ws-circle-thm",
        nerdcTag: "NERDC SSS Circle Theorems",
        topicLabel: { en: "Circle theorem — centre angle", pcm: "Circle centre angle" },
        prompt: {
          en: `Arc AB subtends ${centreAngle}° at centre O. Find the angle subtended at the circumference.`,
          pcm: `Arc AB make ${centreAngle}° for centre O. Find angle wey e make for edge.`,
        },
        hint: {
          en: `Angle at the circumference is half the angle at centre O.`,
          pcm: `Angle for edge na half of angle for centre O.`,
        },
        workingSteps: {
          en: [
            `Circumference angle = ½ × centre angle.`,
            `${centreAngle}° / 2 = ${circumAngle}°.`,
          ],
          pcm: [
            `Edge angle = ½ × centre angle.`,
            `${centreAngle}° / 2 = ${circumAngle}°.`,
          ],
        },
        rightReaction: {
          en: `${circumAngle}° exact! Half the central angle.`,
          pcm: `${circumAngle}° sharp! Half of centre angle confirm.`,
        },
        wrongReaction: {
          en: `Divide central angle ${centreAngle}° by 2, do not double it.`,
          pcm: `Divide centre angle ${centreAngle}° by 2.`,
        },
        diagram: {
          kind: "shape-measure",
          shape: "circle-chord",
          labels: ["?°", `${centreAngle}°`],
        },
        interaction: { kind: "keypad", answer: String(circumAngle), unit: "deg" },
        displayAnswer: `${circumAngle}°`,
      };
    }
    return {
      instanceId: nextId("ws-circ"),
      worldId,
      hostId,
      band,
      track: "core",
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
    if (rng.int(0, 1) === 1) {
      const hyp = rng.pick([16, 20, 24, 30] as const);
      const h = hyp / 2;
      const { options: opts, correctId } = buildChoices(
        rng,
        { en: `${h} m (sin 30° = 0.5)`, pcm: `${h} m (sin 30° = 0.5)` },
        [
          { en: `${hyp} m`, pcm: `${hyp} m` },
          { en: `${hyp * 2} m`, pcm: `${hyp * 2} m` },
          { en: `${h + 5} m`, pcm: `${h + 5} m` },
          { en: `${h - 3} m`, pcm: `${h - 3} m` },
        ],
      );
      return {
        instanceId: nextId("ws-trig30"),
        worldId,
        hostId,
        band,
        track: "core",
        topicId: "ws-trig-elev",
        nerdcTag: "NERDC SSS Trigonometry — Sine 30°",
        topicLabel: { en: "Mast elevation trig", pcm: "SOHCAHTOA height" },
        prompt: {
          en: `A ${hyp} m guy-wire runs from the ground to a mast top at 30° elevation (sin 30° = 0.5). What is the mast height?`,
          pcm: `Wire of ${hyp} m climb from ground go pole top at 30° (sin 30° = 0.5). Wetin be the pole height?`,
        },
        hint: {
          en: `Use sin(30°) = opposite / hypotenuse = h / ${hyp}.`,
          pcm: `Use sin(30°) = height / ${hyp} with sin(30°) = 0.5.`,
        },
        workingSteps: {
          en: [
            `sin(30°) = 0.5 = h / ${hyp}.`,
            `h = ${hyp} × 0.5 = ${h} m.`,
          ],
          pcm: [
            `0.5 = h / ${hyp}.`,
            `h = ${hyp} × 0.5 = ${h} m.`,
          ],
        },
        rightReaction: {
          en: `${h} m mast height locked via sin 30° = 0.5!`,
          pcm: `${h} m sharp! SOHCAHTOA sine work.`,
        },
        wrongReaction: {
          en: `Multiply hypotenuse ${hyp} m by sin 30° = 0.5.`,
          pcm: `Times wire ${hyp} m by 0.5.`,
        },
        diagram: {
          kind: "shape-measure",
          shape: "right-triangle",
          labels: ["h = ?", "", `${hyp} m`],
          angleArc: "30°",
        },
        interaction: { kind: "choice", options: opts, correctId },
        displayAnswer: `${h} m`,
      };
    }

    const opp = rng.pick([15, 20, 25, 30] as const);
    const { options: opts, correctId } = buildChoices(
      rng,
      { en: `${opp} m (tan 45° = 1)`, pcm: `${opp} m (tan 45° = 1)` },
      [
        { en: `${opp * 2} m`, pcm: `${opp * 2} m` },
        { en: `${Math.round(opp / 2)} m`, pcm: `${Math.round(opp / 2)} m` },
        { en: `${opp + 10} m`, pcm: `${opp + 10} m` },
        { en: `${opp + 5} m`, pcm: `${opp + 5} m` },
      ],
    );
    return {
      instanceId: nextId("ws-trig"),
      worldId,
      hostId,
      band,
      track: "core",
      topicId: "ws-trig-elev",
      nerdcTag: "NERDC SSS Trigonometry & Angle of Elevation",
      topicLabel: { en: "Mast elevation trig", pcm: "SOHCAHTOA height" },
      prompt: {
        en: `From ${opp} m away on flat ground, the top of a mast has a 45° angle of elevation. Find the mast height.`,
        pcm: `From ${opp} m away on flat ground, pole top get 45° elevation. Find the pole height.`,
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
        labels: ["h = ?", `${opp} m`, ""],
        angleArc: "45°",
      },
      interaction: { kind: "choice", options: opts, correctId },
      displayAnswer: `${opp} m`,
    };
  };

  const makeSssSectorArc = (): GeneratedProblem => {
    const cases = [
      { r: 7, theta: 90, mode: "arc" as const, ans: 11, arc: 11 },
      { r: 7, theta: 180, mode: "arc" as const, ans: 22, arc: 22 },
      { r: 14, theta: 90, mode: "arc" as const, ans: 22, arc: 22 },
      { r: 21, theta: 60, mode: "arc" as const, ans: 22, arc: 22 },
      { r: 21, theta: 120, mode: "arc" as const, ans: 44, arc: 44 },
      { r: 7, theta: 180, mode: "perim" as const, ans: 36, arc: 22 },
      { r: 14, theta: 90, mode: "perim" as const, ans: 50, arc: 22 },
      { r: 21, theta: 60, mode: "perim" as const, ans: 64, arc: 22 },
      { r: 7, theta: 180, mode: "area" as const, ans: 77, arc: 22 },
      { r: 14, theta: 90, mode: "area" as const, ans: 154, arc: 22 },
      { r: 21, theta: 60, mode: "area" as const, ans: 231, arc: 22 },
      { r: 21, theta: 120, mode: "area" as const, ans: 462, arc: 44 },
    ] as const;
    const c = rng.pick(cases);
    const isArea = c.mode === "area";
    const isPerim = c.mode === "perim";
    return {
      instanceId: nextId("ws-sect"),
      worldId,
      hostId,
      band,
      track: "core",
      topicId: "ws-sector-arc",
      nerdcTag: "NERDC SSS Mensuration — Sectors & Arcs",
      topicLabel: { en: "Sector arc & area", pcm: "Circle sector arc & area" },
      prompt: isArea
        ? {
          en: `Metal plate sector has radius ${c.r} cm and angle ${c.theta}°. Using π = 22/7, find sector area.`,
          pcm: `Plate sector get radius ${c.r} cm and angle ${c.theta}°. Take π = 22/7, find area.`,
        }
        : isPerim
          ? {
            en: `Steel sector has radius ${c.r} cm and angle ${c.theta}°. Using π = 22/7, find total perimeter.`,
            pcm: `Steel sector get radius ${c.r} cm and angle ${c.theta}°. Take π = 22/7, find full perimeter.`,
          }
          : {
            en: `Curved steel arch sector has radius ${c.r} cm and angle ${c.theta}°. Using π = 22/7, find arc length.`,
            pcm: `Curved arch sector get radius ${c.r} cm and angle ${c.theta}°. Take π = 22/7, find arc length.`,
          },
      hint: isArea
        ? {
          en: `Use Area = (θ/360) × πr² with π = 22/7.`,
          pcm: `Use (θ/360) × (22/7) × r².`,
        }
        : isPerim
          ? {
            en: `Sector perimeter = curved arc length + 2r.`,
            pcm: `Find curved arc length first, then add 2 × radius (${2 * c.r} cm).`,
          }
          : {
            en: `Use Arc length = (θ/360) × 2πr with π = 22/7.`,
            pcm: `Use (θ/360) × 2 × (22/7) × r.`,
          },
      workingSteps: isArea
        ? {
          en: [
            `Fraction of circle = ${c.theta}/360 = 1/${360 / c.theta}.`,
            `Area = (1/${360 / c.theta}) × (22/7) × ${c.r} × ${c.r} = ${c.ans} cm².`,
          ],
          pcm: [
            `Circle part = ${c.theta}/360 = 1/${360 / c.theta}.`,
            `Area = (1/${360 / c.theta}) × (22/7) × ${c.r}² = ${c.ans} cm².`,
          ],
        }
        : isPerim
          ? {
            en: [
              `Arc = (${c.theta}/360) × 2 × (22/7) × ${c.r} = ${c.arc} cm.`,
              `Perimeter = ${c.arc} + 2(${c.r}) = ${c.arc} + ${2 * c.r} = ${c.ans} cm.`,
            ],
            pcm: [
              `Curved arc = ${c.arc} cm.`,
              `Perimeter = ${c.arc} + ${2 * c.r} = ${c.ans} cm.`,
            ],
          }
          : {
            en: [
              `Fraction of circle = ${c.theta}/360 = 1/${360 / c.theta}.`,
              `Arc = (1/${360 / c.theta}) × 2 × (22/7) × ${c.r} = ${c.ans} cm.`,
            ],
            pcm: [
              `Circle part = ${c.theta}/360 = 1/${360 / c.theta}.`,
              `Arc = (1/${360 / c.theta}) × 2 × (22/7) × ${c.r} = ${c.ans} cm.`,
            ],
          },
      rightReaction: {
        en: `${c.ans} ${isArea ? "cm²" : "cm"} curved template cut cleanly!`,
        pcm: `${c.ans} ${isArea ? "cm²" : "cm"} confirm! Arch template fit.`,
      },
      wrongReaction: isPerim
        ? {
          en: `Remember sector perimeter includes both straight radii (+ 2r = ${2 * c.r} cm) plus the arc.`,
          pcm: `Add the two straight radius sides (+ ${2 * c.r} cm) join the curved arc.`,
        }
        : {
          en: `Multiply full circle ${isArea ? "area πr²" : "circumference 2πr"} by ${c.theta}/360.`,
          pcm: `Times full circle by ${c.theta}/360.`,
        },
      diagram: {
        kind: "shape-measure",
        shape: "sector",
        labels: [`r = ${c.r} cm`, `${c.theta}°`],
        angleArc: `${c.theta}°`,
      },
      interaction: {
        kind: "keypad",
        answer: String(c.ans),
        unit: isArea ? "cm²" : "cm",
      },
      displayAnswer: `${c.ans} ${isArea ? "cm²" : "cm"}`,
    };
  };

  const makeSssCosineRule = (): GeneratedProblem => {
    const cases = [
      { a: 3, b: 8, deg: 60, cosStr: "0.5", c: 7 },
      { a: 5, b: 8, deg: 60, cosStr: "0.5", c: 7 },
      { a: 7, b: 15, deg: 60, cosStr: "0.5", c: 13 },
      { a: 8, b: 15, deg: 60, cosStr: "0.5", c: 13 },
      { a: 3, b: 5, deg: 120, cosStr: "−0.5", c: 7 },
      { a: 7, b: 8, deg: 120, cosStr: "−0.5", c: 13 },
      { a: 5, b: 16, deg: 120, cosStr: "−0.5", c: 19 },
    ] as const;
    const t = rng.pick(cases);
    const mode = rng.int(0, 2);

    if (mode === 1) {
      // Inverse Cosine Rule -> find angle C given three sides a, b, c
      const num = t.a * t.a + t.b * t.b - t.c * t.c;
      const den = 2 * t.a * t.b;
      const ans = `${t.deg}°`;
      const { options: opts, correctId } = buildChoices(
        rng,
        { en: ans, pcm: ans },
        [
          { en: `${180 - t.deg}°`, pcm: `${180 - t.deg}°` },
          { en: "45°", pcm: "45°" },
          { en: "90°", pcm: "90°" },
          { en: "30°", pcm: "30°" },
        ],
      );
      return {
        instanceId: nextId("ws-cosa"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "ws-cosine-rule",
        nerdcTag: "NERDC Further Maths — Cosine Rule (Find Angle)",
        topicLabel: { en: "Cosine rule truss", pcm: "Further: Cosine rule" },
        prompt: {
          en: `Triangle truss has sides a = ${t.a} m, b = ${t.b} m, and c = ${t.c} m. Find angle C opposite side c.`,
          pcm: `Triangle truss get sides a = ${t.a} m, b = ${t.b} m, and c = ${t.c} m. Find angle C opposite c.`,
        },
        hint: {
          en: `Use cos C = (a² + b² − c²) / (2ab). Recall cos 60° = 0.5 and cos 120° = −0.5.`,
          pcm: `Use cos C = (a² + b² − c²) / (2ab). Note cos 60° = 0.5, cos 120° = −0.5.`,
        },
        workingSteps: {
          en: [
            `a² + b² − c² = ${t.a * t.a} + ${t.b * t.b} − ${t.c * t.c} = ${num}; 2ab = ${den}.`,
            `cos C = ${num} / ${den} = ${t.cosStr} => C = ${ans}.`,
          ],
          pcm: [
            `cos C = (${t.a * t.a} + ${t.b * t.b} − ${t.c * t.c}) / ${den} = ${t.cosStr}.`,
            `Angle C = ${ans}.`,
          ],
        },
        rightReaction: {
          en: `Angle C = ${ans} exact! Inverse cosine rule mastered.`,
          pcm: `Angle C = ${ans} confirm! Cosine rule sharp.`,
        },
        wrongReaction: {
          en: `Watch the sign of a² + b² − c² = ${num}: positive gives 60°, negative gives 120°.`,
          pcm: `Check sign of ${num}: plus give 60°, minus give 120°.`,
        },
        interaction: { kind: "choice", options: opts, correctId },
        displayAnswer: ans,
      };
    }

    const twoAbCos = t.deg === 60 ? -(t.a * t.b) : t.a * t.b;
    const cSq = t.a * t.a + t.b * t.b + twoAbCos;
    if (mode === 2) {
      // Two-step Cosine Rule -> perimeter a + b + c
      const perim = t.a + t.b + t.c;
      return {
        instanceId: nextId("ws-cosp"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "ws-cosine-rule",
        nerdcTag: "NERDC Further Maths — Cosine Rule & Perimeter",
        topicLabel: { en: "Cosine rule truss", pcm: "Further: Cosine rule" },
        prompt: {
          en: `Truss has sides ${t.a} m and ${t.b} m with ${t.deg}° between them (cos ${t.deg}° = ${t.cosStr}). Find total perimeter.`,
          pcm: `Truss get sides ${t.a} m and ${t.b} m with ${t.deg}° between dem (cos ${t.deg}° = ${t.cosStr}). Find full perimeter.`,
        },
        hint: {
          en: `First find the third side c via c² = a² + b² − 2ab cos(${t.deg}°), then sum a + b + c.`,
          pcm: `Use cosine rule find third side c first, then add all 3 sides.`,
        },
        workingSteps: {
          en: [
            `c² = ${t.a}² + ${t.b}² ${twoAbCos < 0 ? `− ${Math.abs(twoAbCos)}` : `+ ${twoAbCos}`} = ${cSq} => c = ${t.c} m.`,
            `Perimeter = ${t.a} + ${t.b} + ${t.c} = ${perim} m.`,
          ],
          pcm: [
            `Third side c = √${cSq} = ${t.c} m.`,
            `Perimeter = ${t.a} + ${t.b} + ${t.c} = ${perim} m.`,
          ],
        },
        rightReaction: {
          en: `${perim} m total steel frame! Two-step cosine rule nailed.`,
          pcm: `${perim} m perimeter sharp! Two-step cosine rule clean.`,
        },
        wrongReaction: {
          en: `After finding third side c = ${t.c} m, add ${t.a} + ${t.b} + ${t.c}.`,
          pcm: `Find third side c = ${t.c} m first, then add ${t.a} + ${t.b} + ${t.c}.`,
        },
        interaction: { kind: "keypad", answer: String(perim), unit: "m" },
        displayAnswer: `${perim} m`,
      };
    }

    return {
      instanceId: nextId("ws-cos"),
      worldId,
      hostId,
      band,
      track: "further",
      topicId: "ws-cosine-rule",
      nerdcTag: "NERDC Further Maths — Cosine Rule (60° & 120°)",
      topicLabel: { en: "Cosine rule truss", pcm: "Further: Cosine rule" },
      prompt: {
        en: `Truss has sides ${t.a} m and ${t.b} m with ${t.deg}° between them (cos ${t.deg}° = ${t.cosStr}). Find third side c.`,
        pcm: `Truss get sides ${t.a} m and ${t.b} m, angle ${t.deg}° between dem (cos ${t.deg}° = ${t.cosStr}). Find side c.`,
      },
      hint: {
        en: `Use c² = a² + b² − 2ab cos(${t.deg}°). Watch negative sign for 120°.`,
        pcm: `Use c² = a² + b² − 2ab cos(${t.deg}°).`,
      },
      workingSteps: {
        en: [
          `c² = ${t.a}² + ${t.b}² − 2(${t.a})(${t.b})(${t.cosStr}) = ${t.a * t.a} + ${t.b * t.b} ${twoAbCos < 0 ? `− ${Math.abs(twoAbCos)}` : `+ ${twoAbCos}`} = ${cSq}.`,
          `c = √${cSq} = ${t.c} m.`,
        ],
        pcm: [
          `c² = ${t.a * t.a} + ${t.b * t.b} ${twoAbCos < 0 ? `− ${Math.abs(twoAbCos)}` : `+ ${twoAbCos}`} = ${cSq}.`,
          `c = √${cSq} = ${t.c} m.`,
        ],
      },
      rightReaction: {
        en: `${t.c} m exact steel strut! Cosine rule mastered.`,
        pcm: `${t.c} m sharp! Cosine rule confirm.`,
      },
      wrongReaction: {
        en: `Remember to take the square root of c² = ${cSq} at the end.`,
        pcm: `Find c² = ${cSq} first, then take square root.`,
      },
      interaction: { kind: "keypad", answer: String(t.c), unit: "m" },
      displayAnswer: `${t.c} m`,
    };
  };

  const makeSssStaticsForce = (): GeneratedProblem => {
    const mode = rng.int(0, 3);
    if (mode === 0) {
      const m = rng.pick([4, 5, 6, 8, 10] as const);
      const a = rng.pick([2, 3, 4, 5] as const);
      const drag = rng.pick([10, 15, 20, 30] as const);
      const pull = drag + m * a;
      return {
        instanceId: nextId("ws-fma"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "ws-statics-force",
        nerdcTag: "NERDC Further Maths — Dynamics (F = ma)",
        topicLabel: { en: "Forces, tension & F = ma", pcm: "Further: Forces & F = ma" },
        prompt: {
          en: `Winch pulls ${m} kg steel beam right with ${pull} N against ${drag} N friction. Find acceleration a.`,
          pcm: `Winch pull ${m} kg beam right with ${pull} N against ${drag} N friction. Find acceleration a.`,
        },
        hint: {
          en: `Find net force F_net = pull − friction, then divide by mass m.`,
          pcm: `Minus friction from pull force first, then divide by mass ${m} kg.`,
        },
        workingSteps: {
          en: [
            `Net force = ${pull} N − ${drag} N = ${pull - drag} N.`,
            `a = F_net / m = ${pull - drag} / ${m} = ${a} m/s².`,
          ],
          pcm: [
            `Net force = ${pull} − ${drag} = ${pull - drag} N.`,
            `a = ${pull - drag} / ${m} = ${a} m/s².`,
          ],
        },
        rightReaction: {
          en: `a = ${a} m/s² exact! Newton's second law clean.`,
          pcm: `a = ${a} m/s² sharp! Mechanics confirm.`,
        },
        wrongReaction: {
          en: `Subtract opposing friction ${drag} N from ${pull} N before dividing by ${m}.`,
          pcm: `Comot friction ${drag} N from ${pull} N before dividing by ${m}.`,
        },
        diagram: {
          kind: "force-diagram",
          bodyLabel: `${m} kg Beam`,
          leftForce: `${drag} N`,
          rightForce: `${pull} N`,
          accelLabel: "a = ? m/s²",
        },
        interaction: { kind: "keypad", answer: String(a), unit: "m/s²" },
        displayAnswer: `${a} m/s²`,
      };
    }

    if (mode === 1) {
      // Two-stage F = ma -> speed v after t seconds from rest
      const m = rng.pick([4, 5, 8, 10] as const);
      const a = rng.pick([2, 3, 4] as const);
      const t = rng.pick([3, 4, 5] as const);
      const drag = rng.pick([10, 15, 20] as const);
      const pull = drag + m * a;
      const v = a * t;
      return {
        instanceId: nextId("ws-fmav"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "ws-statics-force",
        nerdcTag: "NERDC Further Maths — Dynamics & Velocity",
        topicLabel: { en: "Forces, tension & F = ma", pcm: "Further: Forces & F = ma" },
        prompt: {
          en: `Winch pulls ${m} kg crate with ${pull} N against ${drag} N friction from rest for ${t} s. What is its speed at ${t} s?`,
          pcm: `Winch pull ${m} kg crate with ${pull} N against ${drag} N friction from rest for ${t} s. Wetin be the speed at ${t} s?`,
        },
        hint: {
          en: `First find acceleration a = (pull − friction) / m, then compute v = at.`,
          pcm: `Find acceleration a = (pull − friction) / m first, then times by ${t} s.`,
        },
        workingSteps: {
          en: [
            `F_net = ${pull} − ${drag} = ${m * a} N => a = ${m * a} / ${m} = ${a} m/s².`,
            `From rest: v = at = ${a} × ${t} = ${v} m/s.`,
          ],
          pcm: [
            `a = (${pull} − ${drag}) / ${m} = ${a} m/s².`,
            `v = ${a} × ${t} = ${v} m/s.`,
          ],
        },
        rightReaction: {
          en: `v = ${v} m/s! Two-step Newton dynamics + kinematics nailed.`,
          pcm: `v = ${v} m/s confirm! Force and motion sharp.`,
        },
        wrongReaction: {
          en: `Divide net force ${m * a} N by ${m} kg to get a = ${a} m/s², then multiply by ${t} s.`,
          pcm: `Find a = ${a} m/s² first, then multiply by ${t} s.`,
        },
        diagram: {
          kind: "force-diagram",
          bodyLabel: `${m} kg Crate`,
          leftForce: `${drag} N`,
          rightForce: `${pull} N`,
          accelLabel: `u = 0, t = ${t} s`,
        },
        interaction: { kind: "keypad", answer: String(v), unit: "m/s" },
        displayAnswer: `${v} m/s`,
      };
    }

    if (mode === 2) {
      // Inclined rope resolution: T cos 60° = friction in horizontal equilibrium
      const drag = rng.pick([15, 20, 25, 35, 40] as const);
      const tension = 2 * drag;
      return {
        instanceId: nextId("ws-fang"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "ws-statics-force",
        nerdcTag: "NERDC Further Maths — Resolving Forces at an Angle",
        topicLabel: { en: "Forces, tension & F = ma", pcm: "Further: Forces & F = ma" },
        prompt: {
          en: `A cable pulls a heavy block at 60° to the horizontal (cos 60° = 0.5) in equilibrium against ${drag} N friction. Find tension T.`,
          pcm: `Cable pull block at 60° angle (cos 60° = 0.5) balance ${drag} N friction. Find tension T.`,
        },
        hint: {
          en: `Resolve horizontally in equilibrium: T cos 60° = friction.`,
          pcm: `Balance horizontal force: T × cos 60° = ${drag} N.`,
        },
        workingSteps: {
          en: [
            `Horizontal balance: T cos 60° = ${drag} => 0.5 T = ${drag}.`,
            `T = ${drag} / 0.5 = ${tension} N.`,
          ],
          pcm: [
            `0.5 × T = ${drag} N.`,
            `T = 2 × ${drag} = ${tension} N.`,
          ],
        },
        rightReaction: {
          en: `T = ${tension} N exact! Horizontal force resolution mastered.`,
          pcm: `T = ${tension} N sharp! Force resolution clean.`,
        },
        wrongReaction: {
          en: `Since T cos 60° = 0.5 T = ${drag} N, multiply ${drag} N by 2.`,
          pcm: `0.5 T = ${drag} N, so multiply ${drag} N by 2.`,
        },
        diagram: {
          kind: "force-diagram",
          bodyLabel: "Block",
          leftForce: `${drag} N`,
          rightForce: "T cos 60°",
          accelLabel: "Equilibrium a = 0",
        },
        interaction: { kind: "keypad", answer: String(tension), unit: "N" },
        displayAnswer: `${tension} N`,
      };
    }

    const f1 = rng.pick([25, 35, 45, 55] as const);
    const f2 = rng.pick([15, 20, 30, 40] as const);
    const tension = f1 + f2;
    return {
      instanceId: nextId("ws-eq"),
      worldId,
      hostId,
      band,
      track: "further",
      topicId: "ws-statics-force",
      nerdcTag: "NERDC Further Maths — Static Equilibrium of Forces",
      topicLabel: { en: "Forces, tension & F = ma", pcm: "Further: Forces & F = ma" },
      prompt: {
        en: `A beam rests in horizontal equilibrium (a = 0). Left forces are ${f1} N and ${f2} N. Find the right cable tension T.`,
        pcm: `Beam dey balance (a = 0). Left forces na ${f1} N and ${f2} N. Find the right cable tension T.`,
      },
      hint: {
        en: `In static equilibrium, total right force T equals total left force.`,
        pcm: `For balance (a = 0), right force T equal sum of left forces.`,
      },
      workingSteps: {
        en: [
          `Equilibrium means ΣF = 0 -> T = ${f1} N + ${f2} N.`,
          `T = ${tension} N.`,
        ],
        pcm: [
          `Balance mean T = ${f1} + ${f2}.`,
          `T = ${tension} N.`,
        ],
      },
      rightReaction: {
        en: `Cable tension T = ${tension} N holds the girder dead still.`,
        pcm: `Tension T = ${tension} N confirm! Beam no shake.`,
      },
      wrongReaction: {
        en: `Sum both leftward forces to balance rightward tension T.`,
        pcm: `Add ${f1} N join ${f2} N to balance T.`,
      },
      diagram: {
        kind: "force-diagram",
        bodyLabel: "Girder",
        leftForce: `${f1} N + ${f2} N`,
        rightForce: "T = ?",
        accelLabel: "Equilibrium a = 0",
      },
      interaction: { kind: "keypad", answer: String(tension), unit: "N" },
      displayAnswer: `${tension} N`,
    };
  };

  const makeSssCyclicTangent = (): GeneratedProblem => {
    const mode = rng.int(0, 1);
    if (mode === 0) {
      const angB = rng.pick([68, 74, 82, 96, 105, 112, 118] as const);
      const angD = 180 - angB;
      return {
        instanceId: nextId("ws-cyc"),
        worldId,
        hostId,
        band,
        track: "core",
        topicId: "ws-cyclic-tangent",
        nerdcTag: "WAEC / IGCSE 0580 — Cyclic Quadrilaterals",
        topicLabel: { en: "Cyclic quads & tangents", pcm: "Cyclic quad & tangent" },
        prompt: {
          en: `ABCD is a cyclic quadrilateral inscribed in a circle. Given ∠ABC = ${angB}°, find the opposite angle ∠ADC.`,
          pcm: `ABCD na cyclic quadrilateral inside circle. If ∠ABC = ${angB}°, find the opposite angle ∠ADC.`,
        },
        hint: {
          en: `Opposite interior angles of a cyclic quadrilateral are supplementary (they add up to 180°).`,
          pcm: `Opposite inside angles of cyclic quad always add reach 180°.`,
        },
        workingSteps: {
          en: [
            `Cyclic quadrilateral rule: ∠ABC + ∠ADC = 180°.`,
            `∠ADC = 180° − ${angB}° = ${angD}°.`,
          ],
          pcm: [
            `∠ABC + ∠ADC = 180°.`,
            `∠ADC = 180° − ${angB}° = ${angD}°.`,
          ],
        },
        rightReaction: {
          en: `${angD}° exact! Opposite angles of a cyclic quad sum to 180°.`,
          pcm: `${angD}° sharp! Cyclic quad rule confirm.`,
        },
        wrongReaction: {
          en: `Opposite angles in a cyclic quadrilateral are NOT equal unless 90°; subtract ${angB}° from 180°.`,
          pcm: `Comot ${angB}° from 180° for opposite cyclic quad angle.`,
        },
        diagram: {
          kind: "shape-measure",
          shape: "circle-chord",
          labels: [`∠ABC = ${angB}°`, "∠ADC = ?"],
        },
        interaction: { kind: "keypad", answer: String(angD), unit: "deg" },
        displayAnswer: `${angD}°`,
      };
    }

    const theta = rng.pick([35, 40, 48, 52, 55, 62] as const);
    const ans = 180 - 2 * theta;
    return {
      instanceId: nextId("ws-tan"),
      worldId,
      hostId,
      band,
      track: "core",
      topicId: "ws-cyclic-tangent",
      nerdcTag: "WAEC / IGCSE 0580 — Alternate Segment Theorem",
      topicLabel: { en: "Cyclic quads & tangents", pcm: "Cyclic quad & tangent" },
      prompt: {
        en: `Tangent PT meets chord TA at ${theta}°. Point B lies in the alternate segment with TA = TB. Find ∠ATB.`,
        pcm: `Tangent PT meet chord TA at ${theta}°. Point B dey alternate segment with TA = TB. Find ∠ATB.`,
      },
      hint: {
        en: `By the alternate segment theorem ∠TBA = ${theta}°. Since TA = TB, ∠TAB = ${theta}° too; use triangle sum 180°.`,
        pcm: `Alternate segment give ∠TBA = ${theta}°. Since TA = TB, ∠TAB = ${theta}° too; minus 2×${theta}° from 180°.`,
      },
      workingSteps: {
        en: [
          `Alternate segment: ∠TBA = ∠PTA = ${theta}°. Isosceles TA = TB gives ∠TAB = ${theta}°.`,
          `In △TAB: ∠ATB = 180° − (${theta}° + ${theta}°) = ${ans}°.`,
        ],
        pcm: [
          `∠TBA = ${theta}° and ∠TAB = ${theta}°.`,
          `∠ATB = 180° − ${2 * theta}° = ${ans}°.`,
        ],
      },
      rightReaction: {
        en: `${ans}°! Alternate segment + isosceles triangle theorem combined cleanly.`,
        pcm: `${ans}° confirm! Tangent-chord theorem sharp.`,
      },
      wrongReaction: {
        en: `First set ∠TBA = ${theta}° (alternate segment), use TA = TB so ∠TAB = ${theta}°, then subtract both from 180°.`,
        pcm: `Both base angles na ${theta}°, so do 180° − ${2 * theta}°.`,
      },
      diagram: {
        kind: "shape-measure",
        shape: "circle-chord",
        labels: [`∠PTA = ${theta}°`, "TA = TB, ∠ATB = ?"],
      },
      interaction: { kind: "keypad", answer: String(ans), unit: "deg" },
      displayAnswer: `${ans}°`,
    };
  };

  const bank: Record<ClassBand, Record<string, () => GeneratedProblem>> = {
    p1_3: {
      "ws-perim-box": makeP1Perim,
      "ws-shape-sides": makeP1ShapeSides,
      "ws-line-cm": makeP1LineCm,
      "ws-tile-count": makeP1TileCount,
    },
    p4_6: {
      "ws-line-angle": makeP4LineAngle,
      "ws-area-rect": makeP4Area,
      "ws-perim-lshape": makeP4PerimLshape,
      "ws-cuboid-vol": makeP4CuboidVol,
    },
    jss: {
      "ws-pythagoras": makeJssPythagoras,
      "ws-poly-angle": makeJssPolygon,
      "ws-cylinder-vol": makeJssCylinderVol,
      "ws-congruent-scale": makeJssCongruentScale,
    },
    sss: {
      "ws-circle-thm": makeSssCircle,
      "ws-cyclic-tangent": makeSssCyclicTangent,
      "ws-trig-elev": makeSssTrig,
      "ws-sector-arc": makeSssSectorArc,
      "ws-cosine-rule": makeSssCosineRule,
      "ws-statics-force": makeSssStaticsForce,
    },
  };

  const sssTracks: Record<string, MathTrack> = {
    "ws-circle-thm": "core",
    "ws-cyclic-tangent": "core",
    "ws-trig-elev": "core",
    "ws-sector-arc": "core",
    "ws-cosine-rule": "further",
    "ws-statics-force": "further",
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
