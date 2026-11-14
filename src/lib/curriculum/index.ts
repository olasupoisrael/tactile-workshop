// src/lib/curriculum/index.ts
// Unified curriculum index: world metadata across all 4 NERDC tracks and
// procedural session & variant generators for every cast guide.

import type { ClassBand, WeakTopicEntry, WorldId } from "@/lib/progress-storage";
import { generateExamHallProblems } from "./exam-hall.gen";
import { generateFootballProblems } from "./football.gen";
import { generateMarketProblems } from "./market.gen";
import { generateMotorParkProblems } from "./motor-park.gen";
import { generateSolarLabProblems } from "./solar-lab.gen";
import { createRng, type GeneratedProblem, type WorldMeta } from "./types";
import { generateWorkshopProblems } from "./workshop.gen";

export * from "./types";

export const CURRICULUM_WORLDS: readonly WorldMeta[] = [
  {
    id: "motor-park",
    route: "/motor-park",
    hostId: "conductor-seyi",
    title: { en: "Motor Park", pcm: "Motor Park" },
    tagline: {
      en: "Fares, distance, speed and coordinates",
      pcm: "Bus fare, km, speed and graph",
    },
    accentToken: "danfo",
    bandTopics: {
      p1_3: [
        { id: "mp-fare-tray", label: { en: "Bus fare notes", pcm: "Count bus fare" } },
        { id: "mp-stops-km", label: { en: "Stops & km left", pcm: "Road km remain" } },
      ],
      p4_6: [
        { id: "mp-time-min", label: { en: "Departure & clock", pcm: "Travel clock" } },
        { id: "mp-speed-kmh", label: { en: "Average speed", pcm: "Highway speed" } },
      ],
      jss: [
        { id: "mp-ratio-fuel", label: { en: "Fuel proportion", pcm: "Fuel & road ratio" } },
        { id: "mp-unit-rate", label: { en: "Compare bus rates", pcm: "Compare speed rate" } },
      ],
      sss: [
        { id: "mp-coord-grad", label: { en: "Line gradient m", pcm: "Gradient m" } },
        { id: "mp-coord-dist", label: { en: "Coordinate distance", pcm: "Point distance" } },
      ],
    },
  },
  {
    id: "market",
    route: "/market",
    hostId: "mama-ngozi",
    title: { en: "Market", pcm: "Market Stall" },
    tagline: {
      en: "Change, fractions, % profit and interest",
      pcm: "Change, fraction, gain and VAT",
    },
    accentToken: "laterite",
    bandTopics: {
      p1_3: [
        { id: "mk-tray-frac", label: { en: "Puff-puff fractions", pcm: "Share puff-puff" } },
        { id: "mk-change-notes", label: { en: "Naira change", pcm: "Balance change" } },
      ],
      p4_6: [
        { id: "mk-discount-pct", label: { en: "% discount", pcm: "Market discount" } },
        { id: "mk-profit-pct", label: { en: "% profit on cost", pcm: "Gain percentage" } },
      ],
      jss: [
        { id: "mk-simple-interest", label: { en: "Simple interest", pcm: "Simple interest" } },
        { id: "mk-ratio-share", label: { en: "Ratio sharing", pcm: "Share profit ratio" } },
      ],
      sss: [
        { id: "mk-compound-pct", label: { en: "Compound growth", pcm: "Compound profit" } },
        { id: "mk-vat-reverse", label: { en: "7.5% VAT ledger", pcm: "7.5% VAT bill" } },
      ],
    },
  },
  {
    id: "football",
    route: "/football",
    hostId: "coach-musa",
    title: { en: "Football Field", pcm: "Football Pitch" },
    tagline: {
      en: "Charts, balance algebra, quadratics & A.P.",
      pcm: "Goal chart, balance, quadratic & A.P.",
    },
    accentToken: "leaf",
    bandTopics: {
      p1_3: [
        { id: "fb-tally-bar", label: { en: "Match goal chart", pcm: "Goal tally chart" } },
        { id: "fb-team-balance", label: { en: "Team balance scale", pcm: "Balance two sides" } },
      ],
      p4_6: [
        { id: "fb-mean-goals", label: { en: "Mean goals", pcm: "Average goals" } },
        { id: "fb-balance-eq", label: { en: "Solve 2x + c scale", pcm: "Balance 2x + c" } },
      ],
      jss: [
        { id: "fb-median-mode", label: { en: "Sorted median", pcm: "Middle score" } },
        { id: "fb-linear-balance", label: { en: "Solve 3x + c scale", pcm: "Balance 3x + c" } },
      ],
      sss: [
        { id: "fb-quad-root", label: { en: "Quadratic roots", pcm: "Quadratic roots" } },
        { id: "fb-ap-term", label: { en: "A.P. nth term", pcm: "A.P. nth term" } },
      ],
    },
  },
  {
    id: "workshop",
    route: "/workshop",
    hostId: "engr-ada",
    title: { en: "Construction Site", pcm: "Site Workshop" },
    tagline: {
      en: "Shapes, angles, Pythagoras & circle theorems",
      pcm: "Shapes, angles, Pythagoras & trig",
    },
    accentToken: "ankara",
    bandTopics: {
      p1_3: [
        { id: "ws-perim-box", label: { en: "Site perimeter", pcm: "Measure round block" } },
        { id: "ws-shape-sides", label: { en: "2D truss frames", pcm: "Count shape sides" } },
      ],
      p4_6: [
        { id: "ws-line-angle", label: { en: "Straight-line angle", pcm: "Straight line angle" } },
        { id: "ws-area-rect", label: { en: "Tile floor area", pcm: "Tile area" } },
      ],
      jss: [
        { id: "ws-pythagoras", label: { en: "Pythagoras theorem", pcm: "Pythagoras ladder" } },
        { id: "ws-poly-angle", label: { en: "Polygon angle sum", pcm: "Polygon angles" } },
      ],
      sss: [
        { id: "ws-circle-thm", label: { en: "Circle theorems", pcm: "Circle theorems" } },
        { id: "ws-trig-elev", label: { en: "Elevation SOHCAHTOA", pcm: "Mast trig height" } },
      ],
    },
  },
  {
    id: "solar-lab",
    route: "/solar-lab",
    hostId: "tech-amina",
    title: { en: "Solar & Digital Lab", pcm: "Solar & Tech Lab" },
    tagline: {
      en: "Place value, HCF/LCM, binary, sets & matrices",
      pcm: "Tens/units, HCF/LCM, Base-2, Venn",
    },
    accentToken: "adire",
    bandTopics: {
      p1_3: [
        { id: "sl-place-value", label: { en: "Place value cells", pcm: "H, T, U cells" } },
        { id: "sl-skip-pattern", label: { en: "Pulse sequences", pcm: "Number patterns" } },
      ],
      p4_6: [
        { id: "sl-lcm-sync", label: { en: "Inverter LCM", pcm: "Blinking LCM" } },
        { id: "sl-hcf-pack", label: { en: "Solar kit HCF", pcm: "Highest factor HCF" } },
      ],
      jss: [
        { id: "sl-binary-switch", label: { en: "Base-2 switches", pcm: "Base-2 binary" } },
        { id: "sl-std-form", label: { en: "Standard form", pcm: "Standard form" } },
      ],
      sss: [
        { id: "sl-venn-sets", label: { en: "2-circle Venn sets", pcm: "Venn overlap" } },
        { id: "sl-matrix-det", label: { en: "2x2 determinant", pcm: "2x2 determinant" } },
      ],
    },
  },
  {
    id: "exam-hall",
    route: "/exam-hall",
    hostId: "mr-bello",
    title: { en: "Exam Hall", pcm: "Exam Hall" },
    tagline: {
      en: "Mixed checkpoint & weak-topic review",
      pcm: "Mixed exam check & weak-spot drill",
    },
    accentToken: "ink",
    bandTopics: {
      p1_3: [{ id: "eh-review", label: { en: "Primary 1-3 check", pcm: "Primary 1-3 check" } }],
      p4_6: [{ id: "eh-review", label: { en: "Common Entrance mix", pcm: "Common Entrance mix" } }],
      jss: [{ id: "eh-review", label: { en: "BECE mixed drill", pcm: "BECE mixed drill" } }],
      sss: [{ id: "eh-review", label: { en: "WAEC mixed drill", pcm: "WAEC mixed drill" } }],
    },
  },
];

export const WORLD_META_MAP: Record<WorldId, WorldMeta> = Object.fromEntries(
  CURRICULUM_WORLDS.map((w) => [w.id, w]),
) as Record<WorldId, WorldMeta>;

export function generateWorldSession(
  worldId: WorldId,
  band: ClassBand,
  options?: { seed?: number; weakTopics?: readonly WeakTopicEntry[] },
): GeneratedProblem[] {
  const seed = options?.seed ?? Date.now();
  const rng = createRng(seed);

  switch (worldId) {
    case "motor-park":
      return generateMotorParkProblems(band, rng);
    case "market":
      return generateMarketProblems(band, rng);
    case "football":
      return generateFootballProblems(band, rng);
    case "workshop":
      return generateWorkshopProblems(band, rng);
    case "solar-lab":
      return generateSolarLabProblems(band, rng);
    case "exam-hall":
      return generateExamHallProblems(band, rng, options?.weakTopics ?? []);
  }
}

export function generateVariantForProblem(
  worldId: WorldId,
  band: ClassBand,
  topicId: string,
  seed: number = Date.now(),
): GeneratedProblem {
  const rng = createRng(seed);
  switch (worldId) {
    case "motor-park":
      return generateMotorParkProblems(band, rng, topicId)[0]!;
    case "market":
      return generateMarketProblems(band, rng, topicId)[0]!;
    case "football":
      return generateFootballProblems(band, rng, topicId)[0]!;
    case "workshop":
      return generateWorkshopProblems(band, rng, topicId)[0]!;
    case "solar-lab":
      return generateSolarLabProblems(band, rng, topicId)[0]!;
    case "exam-hall":
      return generateExamHallProblems(band, rng, [], topicId)[0]!;
  }
}
