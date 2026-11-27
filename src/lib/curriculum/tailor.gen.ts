// src/lib/curriculum/tailor.gen.ts
// Aunty Shade — Tailor & Fabric Studio: cloth measurement, symmetry, decimals,
// scale drawings, 3D nets, reflections, translations, rotations, enlargements,
// cones, spheres, frustums, Earth geometry (lat/long), transformation matrices & linear programming.

import type { ClassBand, SecondaryFocus } from "@/lib/progress-storage";
import { buildChoices, type GeneratedProblem, type MathTrack, type Rng } from "./types";

export function generateTailorProblems(
  band: ClassBand,
  rng: Rng,
  requestedTopicId?: string,
  options?: { count?: number; secondaryFocus?: SecondaryFocus },
): GeneratedProblem[] {
  const hostId = "aunty-shade";
  const worldId = "tailor";
  let seq = 0;
  const nextId = (tag: string) => `${tag}-${rng.int(1000, 9999)}-${++seq}`;

  // ---------- P1-3 (max 12 words per line) ----------
  const makeP1ClothCm = (): GeneratedProblem => {
    const isCut = rng.int(0, 1) === 0;
    const a = rng.int(26, 60);
    const b = rng.int(10, 22);
    const mat = rng.pick([
      { en: "craft ribbon", pcm: "craft ribbon" },
      { en: "blazer trim", pcm: "blazer cloth" },
      { en: "Ankara roll", pcm: "Ankara cloth" },
    ] as const);
    if (isCut) {
      const ans = a - b;
      return {
        instanceId: nextId("tl-cloth"),
        worldId,
        hostId,
        band,
        topicId: "tl-cloth-cm",
        nerdcTag: "NERDC P1-3 Length Subtraction (cm)",
        topicLabel: { en: "Cut design strip", pcm: "Cut design strip" },
        prompt: {
          en: `A ${mat.en} is ${a} cm long. Shade cuts ${b} cm off. How many cm left?`,
          pcm: `One ${mat.pcm} na ${a} cm, Shade cut ${b} cm comot. How many cm remain?`,
        },
        hint: {
          en: `Take away ${b} from ${a}.`,
          pcm: `Remove ${b} from ${a}.`,
        },
        workingSteps: {
          en: [`Start with ${a} cm.`, `${a} − ${b} = ${ans} cm left.`],
          pcm: [`Cloth start at ${a} cm.`, `${a} − ${b} = ${ans} cm remain.`],
        },
        rightReaction: {
          en: `${ans} cm left for the sleeve.`,
          pcm: `${ans} cm sharp! Neat cut.`,
        },
        wrongReaction: {
          en: `Subtract ${b} from ${a} carefully.`,
          pcm: `Minus ${b} from ${a} well.`,
        },
        diagram: {
          kind: "market-crate",
          items: [
            { label: { en: "Full Roll", pcm: "Full Cloth" }, value: `${a} cm`, accent: "ankara" },
            { label: { en: "Cut Off", pcm: "Cut Out" }, value: `${b} cm`, accent: "danfo" },
          ],
        },
        interaction: { kind: "keypad", answer: String(ans), unit: "cm" },
        displayAnswer: `${ans} cm`,
      };
    }
    const ans = a + b;
    return {
      instanceId: nextId("tl-cloth"),
      worldId,
      hostId,
      band,
      topicId: "tl-cloth-cm",
      nerdcTag: "NERDC P1-3 Length Addition (cm)",
      topicLabel: { en: "Join Ankara strips", pcm: "Join Ankara cloth" },
      prompt: {
        en: `Aunty joins ${a} cm and ${b} cm of cloth end-to-end. What is the total length in cm?`,
        pcm: `Aunty join ${a} cm plus ${b} cm cloth. Wetin be the total length in cm?`,
      },
      hint: {
        en: `Add ${a} and ${b} together.`,
        pcm: `Add ${a} plus ${b}.`,
      },
      workingSteps: {
        en: [`Add the two strips.`, `${a} + ${b} = ${ans} cm.`],
        pcm: [`Add both cloth strips.`, `${a} + ${b} = ${ans} cm.`],
      },
      rightReaction: {
        en: `${ans} cm sewn neatly in one line.`,
        pcm: `${ans} cm! Seam clean well.`,
      },
      wrongReaction: {
        en: `Add ${a} + ${b} step by step.`,
        pcm: `Check ${a} + ${b} again.`,
      },
      interaction: { kind: "keypad", answer: String(ans), unit: "cm" },
      displayAnswer: `${ans} cm`,
    };
  };

  const makeP1Symmetry = (): GeneratedProblem => {
    const bank = [
      { shape: "Square patch", lines: 4, wrong: [1, 2, 3] },
      { shape: "Rectangle patch", lines: 2, wrong: [1, 3, 4] },
      { shape: "Equilateral triangle", lines: 3, wrong: [1, 2, 4] },
      { shape: "Isosceles triangle", lines: 1, wrong: [2, 3, 4] },
    ] as const;
    const item = rng.pick(bank);
    const { options, correctId } = buildChoices(
      rng,
      { en: `${item.lines}`, pcm: `${item.lines}` },
      item.wrong.map((w) => ({ en: `${w}`, pcm: `${w}` })),
    );
    return {
      instanceId: nextId("tl-sym"),
      worldId,
      hostId,
      band,
      topicId: "tl-pattern-sym",
      nerdcTag: "NERDC P1-3 Lines of Symmetry",
      topicLabel: { en: "Cloth symmetry folds", pcm: "Fold symmetry lines" },
      prompt: {
        en: `How many fold lines of symmetry has a ${item.shape}?`,
        pcm: `How many equal fold lines a ${item.shape} get?`,
      },
      hint: {
        en: `Fold so both halves match exactly.`,
        pcm: `Fold so both sides match exact.`,
      },
      workingSteps: {
        en: [
          `A symmetry line splits shape into matching halves.`,
          `A ${item.shape} has ${item.lines} line(s).`,
        ],
        pcm: [
          `Fold line divide cloth into equal twin halves.`,
          `${item.shape} get ${item.lines}.`,
        ],
      },
      rightReaction: {
        en: `Exact! ${item.lines} clean fold line(s).`,
        pcm: `Correct! ${item.lines} neat fold.`,
      },
      wrongReaction: {
        en: `Picture folding the ${item.shape} edge to edge.`,
        pcm: `Try fold ${item.shape} edge to edge.`,
      },
      interaction: { kind: "choice", options, correctId },
      displayAnswer: `${item.lines}`,
    };
  };

  const makeP1ButtonArray = (): GeneratedProblem => {
    const rows = rng.int(2, 5);
    const cols = rng.int(3, 6);
    const total = rows * cols;
    return {
      instanceId: nextId("tl-btn"),
      worldId,
      hostId,
      band,
      topicId: "tl-button-array",
      nerdcTag: "NERDC P1-3 Multiplication Arrays",
      topicLabel: { en: "Shirt button rows", pcm: "Count shirt buttons" },
      prompt: {
        en: `A card holds ${rows} rows of ${cols} buttons. How many buttons are on the card in total?`,
        pcm: `Card get ${rows} rows of ${cols} buttons. How many buttons dey on top the card?`,
      },
      hint: {
        en: `Multiply ${rows} × ${cols}.`,
        pcm: `Times ${rows} by ${cols}.`,
      },
      workingSteps: {
        en: [`Count ${rows} groups of ${cols}.`, `${rows} × ${cols} = ${total} buttons.`],
        pcm: [`${rows} rows, ${cols} each row.`, `${rows} × ${cols} = ${total}.`],
      },
      rightReaction: {
        en: `${total} buttons ready for the kaftan.`,
        pcm: `${total} buttons sharp! Ready to sew.`,
      },
      wrongReaction: {
        en: `Skip-count by ${cols}, ${rows} times.`,
        pcm: `Count ${cols} for ${rows} times.`,
      },
      interaction: { kind: "keypad", answer: String(total), unit: "buttons" },
      displayAnswer: `${total}`,
    };
  };

  const makeP1RibbonDoubleHalf = (): GeneratedProblem => {
    const isDouble = rng.int(0, 1) === 0;
    if (isDouble) {
      const n = rng.int(6, 18);
      const ans = n * 2;
      return {
        instanceId: nextId("tl-rib"),
        worldId,
        hostId,
        band,
        topicId: "tl-ribbon-dec",
        nerdcTag: "NERDC P1-3 Doubling Lengths",
        topicLabel: { en: "Double ribbon trim", pcm: "Double ribbon length" },
        prompt: {
          en: `One sleeve needs ${n} cm of ribbon. How many cm of ribbon are needed for 2 sleeves?`,
          pcm: `One sleeve need ${n} cm ribbon. How many cm 2 sleeves go need?`,
        },
        hint: {
          en: `Add ${n} + ${n}.`,
          pcm: `Double ${n}: ${n} + ${n}.`,
        },
        workingSteps: {
          en: [`Double ${n} cm.`, `${n} + ${n} = ${ans} cm.`],
          pcm: [`Add ${n} two times.`, `${n} + ${n} = ${ans} cm.`],
        },
        rightReaction: {
          en: `${ans} cm ribbon matches both sleeves.`,
          pcm: `${ans} cm! Both sleeves match.`,
        },
        wrongReaction: {
          en: `Double means add the number twice.`,
          pcm: `Add ${n} plus ${n} again.`,
        },
        interaction: { kind: "keypad", answer: String(ans), unit: "cm" },
        displayAnswer: `${ans} cm`,
      };
    }
    const half = rng.int(6, 20);
    const full = half * 2;
    return {
      instanceId: nextId("tl-rib"),
      worldId,
      hostId,
      band,
      topicId: "tl-ribbon-dec",
      nerdcTag: "NERDC P1-3 Halving Lengths",
      topicLabel: { en: "Half ribbon trim", pcm: "Half ribbon length" },
      prompt: {
        en: `Aunty cuts a ${full} cm ribbon into two equal halves. What is the length of each piece?`,
        pcm: `Aunty share ${full} cm ribbon into two equal parts. Wetin be the length of each part?`,
      },
      hint: {
        en: `Divide ${full} by 2.`,
        pcm: `Split ${full} into 2 equal parts.`,
      },
      workingSteps: {
        en: [`Half of ${full} = ${full} ÷ 2.`, `Each piece = ${half} cm.`],
        pcm: [`${full} ÷ 2 = ${half} cm.`],
      },
      rightReaction: {
        en: `Two equal ${half} cm ribbons cut.`,
        pcm: `${half} cm each! Equal cut.`,
      },
      wrongReaction: {
        en: `Find the number that doubles to ${full}.`,
        pcm: `Which number times 2 give ${full}?`,
      },
      interaction: { kind: "keypad", answer: String(half), unit: "cm" },
      displayAnswer: `${half} cm`,
    };
  };

  // ---------- P4-6 (max 18 words per line) ----------
  const makeP4DecimalCloth = (): GeneratedProblem => {
    const aTenths = rng.int(12, 38);
    let bTenths = rng.int(11, 29);
    if ((aTenths + bTenths) % 10 === 0) bTenths += 1;
    const sumTenths = aTenths + bTenths;
    const aStr = (aTenths / 10).toFixed(1);
    const bStr = (bTenths / 10).toFixed(1);
    const ansStr = (sumTenths / 10).toFixed(1);
    return {
      instanceId: nextId("tl-dec"),
      worldId,
      hostId,
      band,
      topicId: "tl-decimal-cloth",
      nerdcTag: "NERDC P4-6 Decimal Addition (Metres)",
      topicLabel: { en: "Decimal fabric metres", pcm: "Add decimal cloth" },
      prompt: {
        en: `A top needs ${aStr} m of Ankara and a wrapper needs ${bStr} m. How many metres are needed in total?`,
        pcm: `Top take ${aStr} m Ankara and wrapper take ${bStr} m. How many metres dem need altogether?`,
      },
      hint: {
        en: `Line up the decimal points: ${aStr} + ${bStr}.`,
        pcm: `Keep the decimal dot in line: ${aStr} + ${bStr}.`,
      },
      workingSteps: {
        en: [
          `Add tenths: ${aTenths % 10} + ${bTenths % 10}.`,
          `${aStr} + ${bStr} = ${ansStr} m.`,
        ],
        pcm: [`Line decimal point straight.`, `${aStr} + ${bStr} = ${ansStr} m.`],
      },
      rightReaction: {
        en: `${ansStr} m measured cleanly to the tenth.`,
        pcm: `${ansStr} m exact! No decimal slip.`,
      },
      wrongReaction: {
        en: `Keep the decimal dot straight before adding.`,
        pcm: `Watch the decimal dot well when adding.`,
      },
      diagram: {
        kind: "market-crate",
        items: [
          { label: { en: "Buba Top", pcm: "Buba Top" }, value: `${aStr} m`, accent: "adire" },
          { label: { en: "Wrapper", pcm: "Wrapper" }, value: `${bStr} m`, accent: "ankara" },
        ],
      },
      interaction: { kind: "keypad", answer: ansStr, unit: "m", allowDecimal: true },
      displayAnswer: `${ansStr} m`,
    };
  };

  const makeP4ScaleDraw = (): GeneratedProblem => {
    const scale = rng.pick([10, 15, 20, 25] as const);
    const draw = rng.int(3, 8);
    const real = scale * draw;
    return {
      instanceId: nextId("tl-scale"),
      worldId,
      hostId,
      band,
      topicId: "tl-scale-draw",
      nerdcTag: "NERDC P4-6 Scale Drawings",
      topicLabel: { en: "Pattern scale drawing", pcm: "Pattern paper scale" },
      prompt: {
        en: `On a sketch with scale 1 cm : ${scale} cm, a pattern line is ${draw} cm. What is the real cloth length in cm?`,
        pcm: `Paper scale na 1 cm : ${scale} cm, and drawing line na ${draw} cm. Wetin be the real cloth length in cm?`,
      },
      hint: {
        en: `Multiply drawing length ${draw} by scale ${scale}.`,
        pcm: `Times ${draw} cm by ${scale}.`,
      },
      workingSteps: {
        en: [
          `1 cm on paper = ${scale} cm real cloth.`,
          `${draw} × ${scale} = ${real} cm.`,
        ],
        pcm: [`1 cm = ${scale} cm real.`, `${draw} × ${scale} = ${real} cm.`],
      },
      rightReaction: {
        en: `${real} cm real dress length ready to chalk.`,
        pcm: `${real} cm! Scale pattern accurate.`,
      },
      wrongReaction: {
        en: `Multiply every centimetre on paper by ${scale}.`,
        pcm: `Multiply ${draw} by ${scale} cm.`,
      },
      interaction: { kind: "keypad", answer: String(real), unit: "cm" },
      displayAnswer: `${real} cm`,
    };
  };

  const makeP4Nets3D = (): GeneratedProblem => {
    const bank = [
      {
        desc: "6 equal square faces",
        solid: "Cube",
        distractors: ["Cylinder", "Cone", "Square pyramid"],
      },
      {
        desc: "2 circular ends and 1 curved rectangle",
        solid: "Cylinder",
        distractors: ["Cube", "Cone", "Triangular prism"],
      },
      {
        desc: "1 square base and 4 triangular faces",
        solid: "Square pyramid",
        distractors: ["Cube", "Cylinder", "Cone"],
      },
      {
        desc: "1 circular base and 1 curved sector",
        solid: "Cone",
        distractors: ["Cylinder", "Cube", "Cuboid"],
      },
    ] as const;
    const picked = rng.pick(bank);
    const { options, correctId } = buildChoices(
      rng,
      { en: picked.solid, pcm: picked.solid },
      picked.distractors.map((d) => ({ en: d, pcm: d })),
    );
    return {
      instanceId: nextId("tl-net"),
      worldId,
      hostId,
      band,
      topicId: "tl-3d-nets",
      nerdcTag: "NERDC P4-6 3D Shapes & Nets",
      topicLabel: { en: "3D gift-box nets", pcm: "Fold 3D box nets" },
      prompt: {
        en: `Net has ${picked.desc}. Which 3D shape does it form?`,
        pcm: `Card net get ${picked.desc}. Which 3D shape e form?`,
      },
      hint: {
        en: `Match the flat faces to the 3D solid.`,
        pcm: `Match the flat faces with the 3D box.`,
      },
      workingSteps: {
        en: [
          `Count the base and side face shapes: ${picked.desc}.`,
          `Folding this net forms a ${picked.solid}.`,
        ],
        pcm: [`Faces na ${picked.desc}.`, `E go fold give ${picked.solid}.`],
      },
      rightReaction: {
        en: `Spot on! That net folds into a ${picked.solid}.`,
        pcm: `Correct! Na ${picked.solid} box be that.`,
      },
      wrongReaction: {
        en: `Check whether the faces are squares, triangles, or circles.`,
        pcm: `Check the face shapes well before folding.`,
      },
      interaction: { kind: "choice", options, correctId },
      displayAnswer: picked.solid,
    };
  };

  const makeP4ReflectSym = (): GeneratedProblem => {
    const x = rng.int(2, 6);
    const y = rng.int(1, 5);
    const acrossY = rng.int(0, 1) === 0;
    const ansX = acrossY ? -x : x;
    const ansY = acrossY ? y : -y;
    const axisName = acrossY ? "y-axis" : "x-axis";
    const ansStr = `(${ansX}, ${ansY})`;
    const { options, correctId } = buildChoices(
      rng,
      { en: ansStr, pcm: ansStr },
      [
        { en: `(${-ansX}, ${-ansY})`, pcm: `(${-ansX}, ${-ansY})` },
        { en: `(${-x}, ${-y})`, pcm: `(${-x}, ${-y})` },
        { en: `(${y}, ${x})`, pcm: `(${y}, ${x})` },
        { en: `(${x + 1}, ${y})`, pcm: `(${x + 1}, ${y})` },
      ],
    );
    return {
      instanceId: nextId("tl-ref"),
      worldId,
      hostId,
      band,
      topicId: "tl-reflect-sym",
      nerdcTag: "NERDC P4-6 Reflection in Axes",
      topicLabel: { en: "Mirror reflection point", pcm: "Mirror point flip" },
      prompt: {
        en: `Reflect pin A(${x}, ${y}) across the ${axisName}. Where does its mirror image land?`,
        pcm: `Flip pin A(${x}, ${y}) across ${axisName}. Where mirror point go land?`,
      },
      hint: {
        en: acrossY
          ? `Reflecting across y-axis flips x sign and keeps y.`
          : `Reflecting across x-axis keeps x and flips y sign.`,
        pcm: acrossY
          ? `y-axis mirror change x sign, y stay same.`
          : `x-axis mirror keep x, change y sign.`,
      },
      workingSteps: {
        en: [
          acrossY ? `Rule across y-axis: (x, y) → (−x, y).` : `Rule across x-axis: (x, y) → (x, −y).`,
          `A(${x}, ${y}) → ${ansStr}.`,
        ],
        pcm: [
          acrossY ? `Flip x sign: ${x} → ${-x}.` : `Flip y sign: ${y} → ${-y}.`,
          `Image = ${ansStr}.`,
        ],
      },
      rightReaction: {
        en: `${ansStr} mirrors the embroidery pin cleanly.`,
        pcm: `${ansStr}! Mirror match clean.`,
      },
      wrongReaction: {
        en: `Only the coordinate perpendicular to the mirror changes sign.`,
        pcm: `Only one coordinate sign change across axis.`,
      },
      diagram: { kind: "coord-grid", p1: [x, y], p2: [ansX, ansY] },
      interaction: { kind: "choice", options, correctId },
      displayAnswer: ansStr,
    };
  };

  // ---------- JSS 1-3 (max 25 words per line) ----------
  const makeJssTranslation = (): GeneratedProblem => {
    const x = rng.int(-3, 5);
    const y = rng.int(-2, 5);
    const dx = rng.int(2, 6);
    const dy = rng.pick([-4, -3, -2, 2, 3, 4] as const);
    const nx = x + dx;
    const ny = y + dy;
    const ans = `(${nx}, ${ny})`;
    const { options, correctId } = buildChoices(
      rng,
      { en: ans, pcm: ans },
      [
        { en: `(${x - dx}, ${y - dy})`, pcm: `(${x - dx}, ${y - dy})` },
        { en: `(${nx}, ${y - dy})`, pcm: `(${nx}, ${y - dy})` },
        { en: `(${x + dy}, ${y + dx})`, pcm: `(${x + dy}, ${y + dx})` },
        { en: `(${nx + 1}, ${ny})`, pcm: `(${nx + 1}, ${ny})` },
      ],
    );
    return {
      instanceId: nextId("tl-trans"),
      worldId,
      hostId,
      band,
      topicId: "tl-transform-trans",
      nerdcTag: "NERDC JSS Geometric Translation",
      topicLabel: { en: "Pattern translation vector", pcm: "Shift pattern vector" },
      prompt: {
        en: `Translate motif point P(${x}, ${y}) by vector (${dx}, ${dy}). Find image P'.`,
        pcm: `Shift pattern point P(${x}, ${y}) by vector (${dx}, ${dy}). Find P'.`,
      },
      hint: {
        en: `Add x-parts together and y-parts together: (${x} + ${dx}, ${y} + ${dy}).`,
        pcm: `Add x with ${dx}, add y with ${dy}.`,
      },
      workingSteps: {
        en: [
          `x' = ${x} + (${dx}) = ${nx}.`,
          `y' = ${y} + (${dy}) = ${ny}, so P' = ${ans}.`,
        ],
        pcm: [`x' = ${nx}, y' = ${ny}.`, `New point P' = ${ans}.`],
      },
      rightReaction: {
        en: `Clean repeat shift to ${ans}!`,
        pcm: `${ans}! Pattern shift exact.`,
      },
      wrongReaction: {
        en: `Add the first vector number to x and the second to y.`,
        pcm: `Add top number to x, bottom number to y.`,
      },
      diagram: { kind: "coord-grid", p1: [x, y], p2: [nx, ny] },
      interaction: { kind: "choice", options, correctId },
      displayAnswer: ans,
    };
  };

  const makeJssEnlargement = (): GeneratedProblem => {
    const k = rng.pick([2, 3, 4] as const);
    const isArea = rng.int(0, 1) === 0;
    if (isArea) {
      const a0 = rng.int(5, 12);
      const ans = a0 * k * k;
      return {
        instanceId: nextId("tl-enl"),
        worldId,
        hostId,
        band,
        topicId: "tl-enlarge-scale",
        nerdcTag: "NERDC JSS Enlargement & Area Scale Factor",
        topicLabel: { en: "Enlargement area factor", pcm: "Enlarge pattern area" },
        prompt: {
          en: `A ${a0} cm² badge is enlarged by linear scale factor ${k}. Find new area.`,
          pcm: `Badge area na ${a0} cm². Enlarge am by scale factor ${k}. New area?`,
        },
        hint: {
          en: `Area scales by k² = ${k}² = ${k * k}, not just k.`,
          pcm: `Area multiply by k² = ${k} × ${k} = ${k * k}.`,
        },
        workingSteps: {
          en: [
            `Area scale factor = k² = ${k}² = ${k * k}.`,
            `New area = ${a0} × ${k * k} = ${ans} cm².`,
          ],
          pcm: [`Area scale = ${k}² = ${k * k}.`, `${a0} × ${k * k} = ${ans} cm².`],
        },
        rightReaction: {
          en: `${ans} cm²! You remembered to square the scale factor.`,
          pcm: `${ans} cm² sharp! k² rule hold well.`,
        },
        wrongReaction: {
          en: `Remember: lengths scale by k, but areas scale by k².`,
          pcm: `No forget square k: area multiply by ${k}².`,
        },
        interaction: { kind: "keypad", answer: String(ans), unit: "cm²" },
        displayAnswer: `${ans} cm²`,
      };
    }
    const side = rng.int(4, 14);
    const ans = side * k;
    return {
      instanceId: nextId("tl-enl"),
      worldId,
      hostId,
      band,
      topicId: "tl-enlarge-scale",
      nerdcTag: "NERDC JSS Enlargement Linear Scale",
      topicLabel: { en: "Enlargement linear scale", pcm: "Scale up pattern side" },
      prompt: {
        en: `A ${side} cm collar pattern is enlarged by scale factor ${k}. What is the new collar length in cm?`,
        pcm: `${side} cm collar pattern enlarge by scale factor ${k}. Wetin be the new length in cm?`,
      },
      hint: {
        en: `Multiply original length ${side} by scale factor ${k}.`,
        pcm: `Times ${side} by ${k}.`,
      },
      workingSteps: {
        en: [`Image length = k × original.`, `${k} × ${side} = ${ans} cm.`],
        pcm: [`${side} × ${k} = ${ans} cm.`],
      },
      rightReaction: {
        en: `${ans} cm enlarged cleanly.`,
        pcm: `${ans} cm! Collar fit exact.`,
      },
      wrongReaction: {
        en: `Multiply the original side by scale factor ${k}.`,
        pcm: `Check ${side} × ${k} again.`,
      },
      interaction: { kind: "keypad", answer: String(ans), unit: "cm" },
      displayAnswer: `${ans} cm`,
    };
  };

  const makeJssConeVol = (): GeneratedProblem => {
    const r = rng.pick([7, 14] as const);
    const h = rng.pick([3, 6, 9, 12] as const);
    // V = (1/3) * (22/7) * r^2 * h
    const vol = Math.round(((22 / 7) * r * r * h) / 3);
    return {
      instanceId: nextId("tl-cone"),
      worldId,
      hostId,
      band,
      topicId: "tl-cone-vol",
      nerdcTag: "NERDC JSS Volume of a Cone",
      topicLabel: { en: "Cone hat volume", pcm: "Cone volume (⅓πr²h)" },
      prompt: {
        en: `A conical straw hat has radius ${r} cm and height ${h} cm. Find its volume using π = 22/7.`,
        pcm: `Cone hat get radius ${r} cm and height ${h} cm. Find the volume using π = 22/7.`,
      },
      hint: {
        en: `Use V = (1/3)πr²h with π = 22/7.`,
        pcm: `Formula na V = (1/3) × (22/7) × r × r × h.`,
      },
      workingSteps: {
        en: [
          `Base area = (22/7) × ${r} × ${r} = ${(22 / 7) * r * r} cm².`,
          `V = (1/3) × ${(22 / 7) * r * r} × ${h} = ${vol} cm³.`,
        ],
        pcm: [
          `πr² = ${(22 / 7) * r * r}.`,
          `Divide by 3 then times ${h} = ${vol} cm³.`,
        ],
      },
      rightReaction: {
        en: `${vol} cm³! Clean 1/3 cone factor.`,
        pcm: `${vol} cm³! Cone formula lock.`,
      },
      wrongReaction: {
        en: `Do not forget to divide cylinder volume by 3 for a cone.`,
        pcm: `Cone na 1/3 of cylinder — remember divide by 3.`,
      },
      diagram: {
        kind: "shape-measure",
        shape: "cone",
        labels: [`r = ${r} cm`, `h = ${h} cm`],
      },
      interaction: { kind: "keypad", answer: String(vol), unit: "cm³" },
      displayAnswer: `${vol} cm³`,
    };
  };

  const makeJssRotation = (): GeneratedProblem => {
    const x = rng.int(2, 6);
    let y = rng.int(1, 5);
    if (y === x) y = x === 5 ? 2 : x + 1;
    const is90 = rng.int(0, 1) === 0;
    const nx = is90 ? -y : -x;
    const ny = is90 ? x : -y;
    const ans = `(${nx}, ${ny})`;
    const degLabel = is90 ? "90° anticlockwise" : "180°";
    const { options, correctId } = buildChoices(
      rng,
      { en: ans, pcm: ans },
      [
        { en: `(${y}, ${-x})`, pcm: `(${y}, ${-x})` },
        { en: `(${y}, ${x})`, pcm: `(${y}, ${x})` },
        { en: `(${-x}, ${y})`, pcm: `(${-x}, ${y})` },
        { en: `(${x}, ${-y})`, pcm: `(${x}, ${-y})` },
      ],
    );
    return {
      instanceId: nextId("tl-rot"),
      worldId,
      hostId,
      band,
      topicId: "tl-rotation-90",
      nerdcTag: "NERDC JSS Rotation About Origin",
      topicLabel: { en: "Origin rotation 90°/180°", pcm: "Turn pattern 90°/180°" },
      prompt: {
        en: `Rotate point P(${x}, ${y}) by ${degLabel} about the origin (0, 0). What are the coordinates of image P'?`,
        pcm: `Turn point P(${x}, ${y}) by ${degLabel} round origin (0, 0). Wetin be the coordinates of P'?`,
      },
      hint: {
        en: is90
          ? `90° anticlockwise maps (x, y) → (−y, x).`
          : `180° rotation maps (x, y) → (−x, −y).`,
        pcm: is90
          ? `90° anticlockwise: swap x,y then negate first → (−y, x).`
          : `180° turn: negate both signs → (−x, −y).`,
      },
      workingSteps: {
        en: [
          is90 ? `Rule: (x, y) → (−y, x).` : `Rule: (x, y) → (−x, −y).`,
          `P(${x}, ${y}) → ${ans}.`,
        ],
        pcm: [
          is90 ? `Swap & negate first: (${-y}, ${x}).` : `Negate both: (${-x}, ${-y}).`,
        ],
      },
      rightReaction: {
        en: `${ans}! Smooth rotation about the origin.`,
        pcm: `${ans}! You sabi rotation rule.`,
      },
      wrongReaction: {
        en: is90
          ? `For 90° anticlockwise, swap coordinates and flip the new x-sign.`
          : `For 180°, keep the order and flip both signs.`,
        pcm: is90
          ? `90° anticlockwise na (−y, x).`
          : `180° turn na (−x, −y).`,
      },
      diagram: { kind: "coord-grid", p1: [x, y], p2: [nx, ny] },
      interaction: { kind: "choice", options, correctId },
      displayAnswer: ans,
    };
  };

  // ---------- SSS 1-3 (Core + Further, max 25 words per line) ----------
  const makeSssSphere = (): GeneratedProblem => {
    const r = rng.pick([7, 14] as const);
    const isHemi = rng.int(0, 1) === 0;
    const area = isHemi ? 2 * (22 / 7) * r * r : 4 * (22 / 7) * r * r;
    const solidName = isHemi ? "hemisphere dome" : "full sphere";
    return {
      instanceId: nextId("tl-sph"),
      worldId,
      hostId,
      band,
      track: "core" as MathTrack,
      topicId: "tl-sphere-hemi",
      nerdcTag: "WAEC Core Mensuration: Sphere & Hemisphere",
      topicLabel: { en: "Sphere & hemisphere area", pcm: "Sphere surface area" },
      prompt: {
        en: `Find curved surface area of a ${solidName} with radius ${r} cm (π = 22/7).`,
        pcm: `Find curved surface area of ${solidName} with radius ${r} cm (π = 22/7).`,
      },
      hint: {
        en: isHemi
          ? `Curved area of hemisphere = 2πr².`
          : `Surface area of sphere = 4πr².`,
        pcm: isHemi ? `Use 2 × (22/7) × r².` : `Use 4 × (22/7) × r².`,
      },
      workingSteps: {
        en: [
          isHemi ? `CSA = 2πr² = 2 × (22/7) × ${r}².` : `SA = 4πr² = 4 × (22/7) × ${r}².`,
          `Result = ${area} cm².`,
        ],
        pcm: [
          `πr² = ${(22 / 7) * r * r}.`,
          `Multiply by ${isHemi ? 2 : 4} = ${area} cm².`,
        ],
      },
      rightReaction: {
        en: `${area} cm² fabric cut to fit the curve.`,
        pcm: `${area} cm²! Exact sphere area.`,
      },
      wrongReaction: {
        en: `Check factor: full sphere is 4πr², curved hemisphere is 2πr².`,
        pcm: `Full sphere na 4πr², half dome na 2πr².`,
      },
      diagram: {
        kind: "shape-measure",
        shape: "sphere",
        labels: [`r = ${r} cm`, isHemi ? "Hemisphere CSA = 2πr²" : "Sphere SA = 4πr²"],
      },
      interaction: { kind: "keypad", answer: String(area), unit: "cm²" },
      displayAnswer: `${area} cm²`,
    };
  };

  const makeSssFrustumCone = (): GeneratedProblem => {
    const isFrustum = rng.int(0, 1) === 0;
    if (isFrustum) {
      const rBig = 14;
      const rSmall = 7;
      const l = rng.pick([10, 12, 15, 20] as const);
      // CSA of frustum = pi * (R + r) * l = (22/7) * 21 * l = 66 * l
      const csa = 66 * l;
      return {
        instanceId: nextId("tl-frus"),
        worldId,
        hostId,
        band,
        track: "core" as MathTrack,
        topicId: "tl-frustum-cone",
        nerdcTag: "WAEC Core Cone & Frustum Surface Area",
        topicLabel: { en: "Cone & frustum curved area", pcm: "Cone & frustum area" },
        prompt: {
          en: `A lamp-shade frustum has radii ${rBig} cm and ${rSmall} cm and slant height ${l} cm. Find its curved surface area (π = 22/7).`,
          pcm: `Frustum shade get radii ${rBig} cm and ${rSmall} cm, slant ${l} cm. Find the curved surface area (π = 22/7).`,
        },
        hint: {
          en: `Curved area of frustum = π(R + r)l.`,
          pcm: `Formula na π × (R + r) × l.`,
        },
        workingSteps: {
          en: [
            `R + r = ${rBig} + ${rSmall} = 21 cm.`,
            `CSA = (22/7) × 21 × ${l} = 66 × ${l} = ${csa} cm².`,
          ],
          pcm: [`R + r = 21.`, `(22/7) × 21 × ${l} = ${csa} cm².`],
        },
        rightReaction: {
          en: `${csa} cm² Ankara shade cut cleanly.`,
          pcm: `${csa} cm²! Frustum formula solid.`,
        },
        wrongReaction: {
          en: `Add both radii first (R + r), then multiply by π and slant l.`,
          pcm: `Add R + r first before multiplying by π and l.`,
        },
        diagram: {
          kind: "shape-measure",
          shape: "cone",
          labels: [`R=${rBig}, r=${rSmall}`, `l = ${l} cm`],
        },
        interaction: { kind: "keypad", answer: String(csa), unit: "cm²" },
        displayAnswer: `${csa} cm²`,
      };
    }
    const r = rng.pick([7, 14] as const);
    const l = rng.pick([10, 15, 20, 25] as const);
    const csa = (22 / 7) * r * l;
    return {
      instanceId: nextId("tl-frus"),
      worldId,
      hostId,
      band,
      track: "core" as MathTrack,
      topicId: "tl-frustum-cone",
      nerdcTag: "WAEC Core Curved Surface Area of Cone",
      topicLabel: { en: "Cone & frustum curved area", pcm: "Cone & frustum area" },
      prompt: {
        en: `A conical dress cap has base radius ${r} cm and slant height ${l} cm. Find its curved surface area (π = 22/7).`,
        pcm: `Cone cap get base radius ${r} cm and slant height ${l} cm. Find the curved surface area (π = 22/7).`,
      },
      hint: {
        en: `Use curved surface area CSA = πrl.`,
        pcm: `Use CSA = (22/7) × r × l.`,
      },
      workingSteps: {
        en: [`CSA = (22/7) × ${r} × ${l}.`, `CSA = ${csa} cm².`],
        pcm: [`(22/7) × ${r} × ${l} = ${csa} cm².`],
      },
      rightReaction: {
        en: `${csa} cm²! Crisp cone curved area.`,
        pcm: `${csa} cm² sharp!`,
      },
      wrongReaction: {
        en: `Curved cone area uses slant height l in πrl.`,
        pcm: `Use π × r × l for curved area.`,
      },
      diagram: {
        kind: "shape-measure",
        shape: "cone",
        labels: [`r = ${r} cm`, `h`, `l = ${l} cm`],
      },
      interaction: { kind: "keypad", answer: String(csa), unit: "cm²" },
      displayAnswer: `${csa} cm²`,
    };
  };

  const makeSssEarthGeometry = (): GeneratedProblem => {
    const isTime = rng.int(0, 1) === 0;
    if (isTime) {
      const diffHours = rng.int(2, 6);
      const lonA = rng.pick([5, 10, 15] as const);
      const lonB = lonA + diffHours * 15;
      return {
        instanceId: nextId("tl-earth"),
        worldId,
        hostId,
        band,
        track: "core" as MathTrack,
        topicId: "tl-earth-latlong",
        nerdcTag: "WAEC Core Longitude & Time Zones",
        topicLabel: { en: "Earth longitude & time", pcm: "Longitude & time diff" },
        prompt: {
          en: `City A is at ${lonA}°E and City B is at ${lonB}°E. What is the time difference in hours (15° = 1 h)?`,
          pcm: `City A dey ${lonA}°E and City B dey ${lonB}°E. Wetin be the time difference in hours (15° = 1 h)?`,
        },
        hint: {
          en: `Subtract longitudes on the same side, then divide by 15°.`,
          pcm: `Minus ${lonA}° from ${lonB}°, then divide by 15.`,
        },
        workingSteps: {
          en: [
            `Longitude difference θ = ${lonB}° − ${lonA}° = ${diffHours * 15}°.`,
            `Time difference = ${diffHours * 15}° ÷ 15° = ${diffHours} hours.`,
          ],
          pcm: [
            `${lonB}° − ${lonA}° = ${diffHours * 15}°.`,
            `${diffHours * 15} ÷ 15 = ${diffHours} hours.`,
          ],
        },
        rightReaction: {
          en: `${diffHours} hours ahead! Earth turns 15° each hour.`,
          pcm: `${diffHours} hours! You sabi longitude time.`,
        },
        wrongReaction: {
          en: `Find angular difference first, then divide by 15° per hour.`,
          pcm: `Divide longitude difference by 15° per hour.`,
        },
        diagram: {
          kind: "shape-measure",
          shape: "sphere",
          labels: [`${lonA}°E → ${lonB}°E`, `15° = 1 hour`],
        },
        interaction: { kind: "keypad", answer: String(diffHours), unit: "hours" },
        displayAnswer: `${diffHours} hours`,
      };
    }
    const lat1 = rng.int(8, 35);
    const lat2 = rng.int(10, 42);
    const ans = lat1 + lat2;
    return {
      instanceId: nextId("tl-earth"),
      worldId,
      hostId,
      band,
      track: "core" as MathTrack,
      topicId: "tl-earth-latlong",
      nerdcTag: "WAEC Core Earth Geometry Latitude Angle",
      topicLabel: { en: "Earth longitude & time", pcm: "Latitude angle diff" },
      prompt: {
        en: `Town P is at ${lat1}°N and Town Q is at ${lat2}°S on the same meridian. What is the angular difference between them?`,
        pcm: `Town P dey ${lat1}°N and Town Q dey ${lat2}°S on same meridian. Wetin be the angle difference between dem?`,
      },
      hint: {
        en: `North and South are opposite sides of the Equator, so ADD them.`,
        pcm: `Opposite sides (N and S): ADD the two angles.`,
      },
      workingSteps: {
        en: [
          `Opposite hemispheres (N and S) → add angles.`,
          `θ = ${lat1}° + ${lat2}° = ${ans}°.`,
        ],
        pcm: [`N + S → add: ${lat1}° + ${lat2}° = ${ans}°.`],
      },
      rightReaction: {
        en: `${ans}°! Opposite hemispheres always add.`,
        pcm: `${ans}° sharp! N and S add together.`,
      },
      wrongReaction: {
        en: `Same hemisphere subtracts; opposite hemispheres (N & S) add.`,
        pcm: `Opposite sides of Equator add together.`,
      },
      diagram: {
        kind: "shape-measure",
        shape: "sphere",
        labels: [`${lat1}°N to ${lat2}°S`, `Same meridian`],
      },
      interaction: { kind: "keypad", answer: String(ans), unit: "°" },
      displayAnswer: `${ans}°`,
    };
  };

  const makeSssMatrixTransform = (): GeneratedProblem => {
    const matrices = [
      { a: 2, b: 0, c: 0, d: 3, desc: "stretch" },
      { a: 1, b: 2, c: 0, d: 1, desc: "shear" },
      { a: 0, b: -1, c: 1, d: 0, desc: "90° rotation" },
      { a: -1, b: 0, c: 0, d: 1, desc: "y-axis reflection" },
      { a: 2, b: 1, c: 1, d: 2, desc: "linear map" },
    ] as const;
    const m = rng.pick(matrices);
    const x = rng.int(1, 5);
    const y = rng.int(2, 6);
    const nx = m.a * x + m.b * y;
    const ny = m.c * x + m.d * y;
    const ans = `(${nx}, ${ny})`;
    const { options, correctId } = buildChoices(
      rng,
      { en: ans, pcm: ans },
      [
        { en: `(${ny}, ${nx})`, pcm: `(${ny}, ${nx})` },
        { en: `(${nx + 2}, ${ny})`, pcm: `(${nx + 2}, ${ny})` },
        { en: `(${nx}, ${ny - 2})`, pcm: `(${nx}, ${ny - 2})` },
        { en: `(${m.a * x - m.b * y}, ${m.c * x + m.d * y})`, pcm: `(${m.a * x - m.b * y}, ${m.c * x + m.d * y})` },
        { en: `(${nx - 1}, ${ny + 1})`, pcm: `(${nx - 1}, ${ny + 1})` },
      ],
    );
    return {
      instanceId: nextId("tl-mtrans"),
      worldId,
      hostId,
      band,
      track: "further" as MathTrack,
      topicId: "tl-matrix-trans",
      nerdcTag: "WAEC Further Maths: 2×2 Transformation Matrices",
      topicLabel: { en: "Matrix transformations", pcm: "Further: Matrix maps" },
      prompt: {
        en: `Matrix M transforms point (${x}, ${y}). Find its image M·(${x}, ${y})ᵀ.`,
        pcm: `Matrix M transform point (${x}, ${y}). Find the new image point.`,
      },
      hint: {
        en: `Row 1 × column gives x' = ${m.a}(${x}) + (${m.b})(${y}).`,
        pcm: `Top row times (${x}, ${y}) give x', bottom row give y'.`,
      },
      workingSteps: {
        en: [
          `x' = (${m.a})(${x}) + (${m.b})(${y}) = ${nx}.`,
          `y' = (${m.c})(${x}) + (${m.d})(${y}) = ${ny} → ${ans}.`,
        ],
        pcm: [`x' = ${nx}, y' = ${ny}.`, `Image point = ${ans}.`],
      },
      rightReaction: {
        en: `${ans}! Matrix multiplication executed cleanly.`,
        pcm: `${ans}! Matrix map sharp.`,
      },
      wrongReaction: {
        en: `Multiply each matrix row across the column vector (x, y).`,
        pcm: `Row times column: top row for x', bottom row for y'.`,
      },
      diagram: { kind: "matrix-2x2", a: m.a, b: m.b, c: m.c, d: m.d },
      interaction: { kind: "choice", options, correctId },
      displayAnswer: ans,
    };
  };

  const makeSssLinearProgramming = (): GeneratedProblem => {
    const p = rng.pick([300, 400, 500] as const);
    const q = rng.pick([200, 300, 400] as const);
    const v1: readonly [number, number] = [0, rng.int(4, 7)];
    const v2: readonly [number, number] = [rng.int(3, 6), rng.int(2, 5)];
    const v3: readonly [number, number] = [rng.int(5, 8), 0];
    const p1 = p * v1[0] + q * v1[1];
    const p2 = p * v2[0] + q * v2[1];
    const p3 = p * v3[0] + q * v3[1];
    const maxP = Math.max(p1, p2, p3);
    return {
      instanceId: nextId("tl-lp"),
      worldId,
      hostId,
      band,
      track: "further" as MathTrack,
      topicId: "tl-linear-prog",
      nerdcTag: "WAEC Further Maths: Linear Programming",
      topicLabel: { en: "Linear programming max", pcm: "Further: Linear prog" },
      prompt: {
        en: `Evaluate profit P = ${p}x + ${q}y at feasible corners (0,${v1[1]}), (${v2[0]},${v2[1]}), and (${v3[0]},0). What is the maximum profit P in ₦?`,
        pcm: `Check profit P = ${p}x + ${q}y for corners (0,${v1[1]}), (${v2[0]},${v2[1]}), and (${v3[0]},0). Wetin be the highest profit P in ₦?`,
      },
      hint: {
        en: `Evaluate P = ${p}x + ${q}y at all three corner points and pick the highest.`,
        pcm: `Put each corner (x, y) inside ${p}x + ${q}y, pick biggest.`,
      },
      workingSteps: {
        en: [
          `At (0,${v1[1]}): ₦${p1}; at (${v2[0]},${v2[1]}): ₦${p2}; at (${v3[0]},0): ₦${p3}.`,
          `Maximum profit = ₦${maxP}.`,
        ],
        pcm: [`Corners give ₦${p1}, ₦${p2}, ₦${p3}.`, `Biggest profit = ₦${maxP}.`],
      },
      rightReaction: {
        en: `₦${maxP} maximum profit found at the optimal vertex.`,
        pcm: `₦${maxP}! Best production corner found.`,
      },
      wrongReaction: {
        en: `Test every corner vertex in P = ${p}x + ${q}y and compare.`,
        pcm: `Calculate all 3 corners first before picking max.`,
      },
      diagram: {
        kind: "market-crate",
        items: [
          { label: { en: "Vertex A", pcm: "Corner A" }, value: `(0, ${v1[1]})`, accent: "danfo" },
          { label: { en: "Vertex B", pcm: "Corner B" }, value: `(${v2[0]}, ${v2[1]})`, accent: "leaf" },
          { label: { en: "Vertex C", pcm: "Corner C" }, value: `(${v3[0]}, 0)`, accent: "adire" },
        ],
      },
      interaction: { kind: "keypad", answer: String(maxP), unit: "₦" },
      displayAnswer: `₦${maxP}`,
    };
  };

  const makersByBand: Record<ClassBand, Record<string, () => GeneratedProblem>> = {
    p1_3: {
      "tl-cloth-cm": makeP1ClothCm,
      "tl-pattern-sym": makeP1Symmetry,
      "tl-button-array": makeP1ButtonArray,
      "tl-ribbon-dec": makeP1RibbonDoubleHalf,
    },
    p4_6: {
      "tl-decimal-cloth": makeP4DecimalCloth,
      "tl-scale-draw": makeP4ScaleDraw,
      "tl-3d-nets": makeP4Nets3D,
      "tl-reflect-sym": makeP4ReflectSym,
    },
    jss: {
      "tl-transform-trans": makeJssTranslation,
      "tl-enlarge-scale": makeJssEnlargement,
      "tl-cone-vol": makeJssConeVol,
      "tl-rotation-90": makeJssRotation,
    },
    sss: {
      "tl-sphere-hemi": makeSssSphere,
      "tl-frustum-cone": makeSssFrustumCone,
      "tl-earth-latlong": makeSssEarthGeometry,
      "tl-matrix-trans": makeSssMatrixTransform,
      "tl-linear-prog": makeSssLinearProgramming,
    },
  };

  const makers = makersByBand[band];
  if (requestedTopicId && makers[requestedTopicId]) {
    return [makers[requestedTopicId]!()];
  }

  let keys = Object.keys(makers);
  if (band === "sss" && options?.secondaryFocus === "core") {
    keys = ["tl-sphere-hemi", "tl-frustum-cone", "tl-earth-latlong"];
  } else if (band === "sss" && options?.secondaryFocus === "further") {
    keys = ["tl-matrix-trans", "tl-linear-prog"];
  }

  const count = options?.count ?? 5;
  const shuffled = rng.shuffle(keys);
  const out: GeneratedProblem[] = [];
  for (let i = 0; i < count; i++) {
    const key = shuffled[i % shuffled.length]!;
    out.push(makers[key]!());
  }
  return out;
}
