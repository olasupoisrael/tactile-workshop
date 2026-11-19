// src/lib/curriculum/index.ts
// Unified curriculum index: world metadata across all 4 NERDC tracks + Further Maths,
// and procedural session & variant generators for every cast guide.

import type {
  ClassBand,
  SecondaryFocus,
  WeakTopicEntry,
  WorldId,
} from "@/lib/progress-storage";
import { generateClinicProblems } from "./clinic.gen";
import { generateExamHallProblems } from "./exam-hall.gen";
import { generateFootballProblems } from "./football.gen";
import { generateMarketProblems } from "./market.gen";
import { generateMotorParkProblems } from "./motor-park.gen";
import { generateSolarLabProblems } from "./solar-lab.gen";
import { generateTailorProblems } from "./tailor.gen";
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
      en: "Fares, distance, bearings, coordinates, SUVAT & vectors",
      pcm: "Bus fare, km, bearing, graph & vectors",
    },
    accentToken: "danfo",
    bandTopics: {
      p1_3: [
        { id: "mp-fare-tray", label: { en: "Bus fare notes", pcm: "Count bus fare" } },
        { id: "mp-stops-km", label: { en: "Stops & km left", pcm: "Road km remain" } },
        { id: "mp-clock-half", label: { en: "Half-hour clock", pcm: "Half-hour bus clock" } },
        { id: "mp-change-bus", label: { en: "Bus fare change", pcm: "Conductor change" } },
      ],
      p4_6: [
        { id: "mp-time-min", label: { en: "Elapsed minutes", pcm: "How many min trip" } },
        { id: "mp-speed-kmh", label: { en: "Average speed", pcm: "Highway speed" } },
        { id: "mp-km-meters", label: { en: "Kilometres to metres", pcm: "Convert km go metres" } },
        { id: "mp-wait-prob", label: { en: "BRT timetable slot", pcm: "Next BRT timetable" } },
      ],
      jss: [
        { id: "mp-ratio-fuel", label: { en: "Fuel proportion", pcm: "Fuel & road ratio" } },
        { id: "mp-unit-rate", label: { en: "Compare bus rates", pcm: "Compare speed rate" } },
        { id: "mp-bearing-bus", label: { en: "3-figure bearings", pcm: "Return bus bearing" } },
        { id: "mp-dist-time", label: { en: "Round-trip speed", pcm: "Go-come average speed" } },
      ],
      sss: [
        { id: "mp-coord-grad", label: { en: "Line gradient m", pcm: "Gradient m" }, track: "core" },
        { id: "mp-coord-dist", label: { en: "Coordinate distance", pcm: "Point distance" }, track: "core" },
        { id: "mp-midpoint-line", label: { en: "Midpoint & perp slope", pcm: "Midpoint & perp line" }, track: "core" },
        { id: "mp-kinematics-suvat", label: { en: "SUVAT motion equations", pcm: "Further: SUVAT motion" }, track: "further" },
        { id: "mp-vector-dot", label: { en: "2D vector & dot product", pcm: "Further: Vectors & a·b" }, track: "further" },
      ],
    },
  },
  {
    id: "market",
    route: "/market",
    hostId: "mama-ngozi",
    title: { en: "Market", pcm: "Market Stall" },
    tagline: {
      en: "Change, fractions, % profit/loss, VAT, indices & surds",
      pcm: "Change, fraction, gain, VAT, logs & surds",
    },
    accentToken: "laterite",
    bandTopics: {
      p1_3: [
        { id: "mk-tray-frac", label: { en: "Puff-puff fractions", pcm: "Share puff-puff" } },
        { id: "mk-change-notes", label: { en: "Naira change", pcm: "Balance change" } },
        { id: "mk-share-equal", label: { en: "Equal basket share", pcm: "Share basket equal" } },
        { id: "mk-double-half", label: { en: "Double or half price", pcm: "Double & half price" } },
      ],
      p4_6: [
        { id: "mk-discount-pct", label: { en: "% discount", pcm: "Market discount" } },
        { id: "mk-profit-pct", label: { en: "% profit on cost", pcm: "Gain percentage" } },
        { id: "mk-frac-add", label: { en: "Add fractions", pcm: "Add grain fraction" } },
        { id: "mk-bulk-price", label: { en: "Bulk tin pricing", pcm: "Bulk tin cost" } },
      ],
      jss: [
        { id: "mk-simple-interest", label: { en: "Simple interest", pcm: "Simple interest" } },
        { id: "mk-ratio-share", label: { en: "Ratio sharing", pcm: "Share profit ratio" } },
        { id: "mk-loss-pct", label: { en: "Percentage loss", pcm: "Market loss %" } },
        { id: "mk-direct-var", label: { en: "Direct variation", pcm: "Direct variation price" } },
      ],
      sss: [
        { id: "mk-compound-pct", label: { en: "Compound growth", pcm: "Compound profit" }, track: "core" },
        { id: "mk-vat-reverse", label: { en: "7.5% VAT ledger", pcm: "7.5% VAT bill" }, track: "core" },
        { id: "mk-commission-pct", label: { en: "Sales commission", pcm: "Agent commission pay" }, track: "core" },
        { id: "mk-indices-log", label: { en: "Indices & logarithms", pcm: "Further: Indices & Logs" }, track: "further" },
        { id: "mk-surds-rational", label: { en: "Surds & conjugates", pcm: "Further: Surds" }, track: "further" },
      ],
    },
  },
  {
    id: "football",
    route: "/football",
    hostId: "coach-musa",
    title: { en: "Football Field", pcm: "Football Pitch" },
    tagline: {
      en: "Charts, balance algebra, quadratics, series & calculus",
      pcm: "Goal chart, balance, quadratic, G.P. & calculus",
    },
    accentToken: "leaf",
    bandTopics: {
      p1_3: [
        { id: "fb-tally-bar", label: { en: "Match goal chart", pcm: "Goal tally chart" } },
        { id: "fb-team-balance", label: { en: "Team balance scale", pcm: "Balance two sides" } },
        { id: "fb-missing-addend", label: { en: "Missing squad players", pcm: "Players wey remain" } },
        { id: "fb-goal-diff", label: { en: "Goal difference chart", pcm: "Compare team goals" } },
      ],
      p4_6: [
        { id: "fb-mean-goals", label: { en: "Mean goals", pcm: "Average goals" } },
        { id: "fb-balance-eq", label: { en: "Solve 2x + c scale", pcm: "Balance 2x + c" } },
        { id: "fb-ineq-pick", label: { en: "Inequality check", pcm: "Pick number wey pass" } },
        { id: "fb-ratio-shots", label: { en: "Shots-to-goals ratio", pcm: "Goals & misses ratio" } },
      ],
      jss: [
        { id: "fb-median-mode", label: { en: "Sorted median", pcm: "Middle score" } },
        { id: "fb-linear-balance", label: { en: "Solve 3x + c scale", pcm: "Balance 3x + c" } },
        { id: "fb-simultaneous", label: { en: "Simultaneous equations", pcm: "Solve x + y & x − y" } },
        { id: "fb-expand-factor", label: { en: "Expand & factorise", pcm: "Expand & factorise" } },
      ],
      sss: [
        { id: "fb-quad-root", label: { en: "Quadratic roots", pcm: "Quadratic roots" }, track: "core" },
        { id: "fb-ap-term", label: { en: "A.P. nth term", pcm: "A.P. nth term" }, track: "core" },
        { id: "fb-range-var", label: { en: "Range & variance σ²", pcm: "Range & variance stats" }, track: "core" },
        { id: "fb-gp-series", label: { en: "G.P. terms & sum to infinity", pcm: "Further: G.P. & S_∞" }, track: "further" },
        { id: "fb-poly-remainder", label: { en: "Polynomial remainder f(k)", pcm: "Further: Remainder f(k)" }, track: "further" },
        { id: "fb-calc-diff", label: { en: "Calculus dy/dx & turning pt", pcm: "Further: Differentiation" }, track: "further" },
        { id: "fb-calc-int", label: { en: "Definite integral area", pcm: "Further: Integration Area" }, track: "further" },
      ],
    },
  },
  {
    id: "workshop",
    route: "/workshop",
    hostId: "engr-ada",
    title: { en: "Construction Site", pcm: "Site Workshop" },
    tagline: {
      en: "Shapes, volumes, Pythagoras, circle theorems, trig & statics",
      pcm: "Shapes, volumes, Pythagoras, trig, cosine & forces",
    },
    accentToken: "ankara",
    bandTopics: {
      p1_3: [
        { id: "ws-perim-box", label: { en: "Site perimeter", pcm: "Measure round block" } },
        { id: "ws-shape-sides", label: { en: "2D truss frames", pcm: "Count shape sides" } },
        { id: "ws-line-cm", label: { en: "Timber length cm", pcm: "Measure cut wood" } },
        { id: "ws-tile-count", label: { en: "Count floor tiles", pcm: "Count block tiles" } },
      ],
      p4_6: [
        { id: "ws-line-angle", label: { en: "Straight-line angle", pcm: "Straight line angle" } },
        { id: "ws-area-rect", label: { en: "Tile floor area", pcm: "Tile area" } },
        { id: "ws-perim-lshape", label: { en: "L-shape perimeter", pcm: "L-shape edge distance" } },
        { id: "ws-cuboid-vol", label: { en: "Cuboid tank volume", pcm: "Tank volume (L×W×H)" } },
      ],
      jss: [
        { id: "ws-pythagoras", label: { en: "Pythagoras theorem", pcm: "Pythagoras ladder" } },
        { id: "ws-poly-angle", label: { en: "Polygon angle sum", pcm: "Polygon angles" } },
        { id: "ws-cylinder-vol", label: { en: "Cylinder volume", pcm: "Cylinder drum volume" } },
        { id: "ws-congruent-scale", label: { en: "Similar truss scaling", pcm: "Similar triangle scale" } },
      ],
      sss: [
        { id: "ws-circle-thm", label: { en: "Circle theorems", pcm: "Circle theorems" }, track: "core" },
        { id: "ws-trig-elev", label: { en: "Elevation SOHCAHTOA", pcm: "Mast trig height" }, track: "core" },
        { id: "ws-sector-arc", label: { en: "Sector arc & area", pcm: "Circle sector arc & area" }, track: "core" },
        { id: "ws-cosine-rule", label: { en: "Cosine rule truss", pcm: "Further: Cosine rule" }, track: "further" },
        { id: "ws-statics-force", label: { en: "Forces, tension & F = ma", pcm: "Further: Forces & F = ma" }, track: "further" },
      ],
    },
  },
  {
    id: "solar-lab",
    route: "/solar-lab",
    hostId: "tech-amina",
    title: { en: "Solar & Digital Lab", pcm: "Solar & Tech Lab" },
    tagline: {
      en: "Place value, HCF/LCM, bases, Venn, matrices, perms & logic",
      pcm: "Tens/units, HCF/LCM, Base-2, Venn, matrix & logic",
    },
    accentToken: "adire",
    bandTopics: {
      p1_3: [
        { id: "sl-place-value", label: { en: "Place value cells", pcm: "H, T, U cells" } },
        { id: "sl-skip-pattern", label: { en: "Pulse sequences", pcm: "Number patterns" } },
        { id: "sl-compare-num", label: { en: "Compare meter numbers", pcm: "Compare 3-digit numbers" } },
        { id: "sl-odd-even-code", label: { en: "Even-number relay code", pcm: "Even number pass code" } },
      ],
      p4_6: [
        { id: "sl-lcm-sync", label: { en: "Inverter LCM", pcm: "Blinking LCM" } },
        { id: "sl-hcf-pack", label: { en: "Solar kit HCF", pcm: "Highest factor HCF" } },
        { id: "sl-prime-factor", label: { en: "Prime factor product", pcm: "Break down prime factors" } },
        { id: "sl-roman-num", label: { en: "Decode Roman numerals", pcm: "Read Roman numerals" } },
      ],
      jss: [
        { id: "sl-binary-switch", label: { en: "Base-2 switches", pcm: "Base-2 binary" } },
        { id: "sl-std-form", label: { en: "Standard form", pcm: "Standard form" } },
        { id: "sl-base-convert", label: { en: "Convert number bases", pcm: "Convert Base 2 & Base 5" } },
        { id: "sl-ineq-grid", label: { en: "Solve linear inequality", pcm: "Solve inequality" } },
      ],
      sss: [
        { id: "sl-venn-sets", label: { en: "2-circle Venn sets", pcm: "Venn overlap" }, track: "core" },
        { id: "sl-matrix-det", label: { en: "2x2 determinant", pcm: "2x2 determinant" }, track: "core" },
        { id: "sl-prob-grid", label: { en: "Probability fraction", pcm: "Chance fraction (a/b)" }, track: "core" },
        { id: "sl-perm-comb", label: { en: "Permutations & combinations", pcm: "Further: ⁿPᵣ & ⁿCᵣ" }, track: "further" },
        { id: "sl-matrix-inv", label: { en: "Matrix inverse AX = B", pcm: "Further: Matrix A⁻¹" }, track: "further" },
        { id: "sl-logic-truth", label: { en: "Logic & contrapositive", pcm: "Further: Logic truth" }, track: "further" },
      ],
    },
  },
  {
    id: "tailor",
    route: "/tailor",
    hostId: "aunty-shade",
    title: { en: "Tailor & Fabric Studio", pcm: "Tailor & Ankara Studio" },
    tagline: {
      en: "Decimals, symmetry, nets, transformations, cones, spheres, Earth & linear prog",
      pcm: "Decimals, symmetry, 3D nets, mirror, cones, spheres & Earth time",
    },
    accentToken: "ankara",
    bandTopics: {
      p1_3: [
        { id: "tl-cloth-cm", label: { en: "Cut & join Ankara cm", pcm: "Measure Ankara cloth" } },
        { id: "tl-pattern-sym", label: { en: "Lines of symmetry", pcm: "Fold symmetry lines" } },
        { id: "tl-button-array", label: { en: "Button row arrays", pcm: "Count button rows" } },
        { id: "tl-ribbon-dec", label: { en: "Double & half ribbons", pcm: "Double & half ribbon" } },
      ],
      p4_6: [
        { id: "tl-decimal-cloth", label: { en: "Decimal fabric metres", pcm: "Add decimal cloth" } },
        { id: "tl-scale-draw", label: { en: "Pattern scale drawings", pcm: "Paper scale length" } },
        { id: "tl-3d-nets", label: { en: "3D solid nets", pcm: "Fold 3D box nets" } },
        { id: "tl-reflect-sym", label: { en: "Axis reflection points", pcm: "Mirror point flip" } },
      ],
      jss: [
        { id: "tl-transform-trans", label: { en: "Translation vectors", pcm: "Shift pattern vector" } },
        { id: "tl-enlarge-scale", label: { en: "Enlargement & k² area", pcm: "Enlarge pattern area" } },
        { id: "tl-cone-vol", label: { en: "Cone volume (⅓πr²h)", pcm: "Cone hat volume" } },
        { id: "tl-rotation-90", label: { en: "Origin rotation 90°/180°", pcm: "Turn pattern 90°/180°" } },
      ],
      sss: [
        { id: "tl-sphere-hemi", label: { en: "Sphere & hemisphere area", pcm: "Sphere surface area" }, track: "core" },
        { id: "tl-frustum-cone", label: { en: "Cone & frustum area", pcm: "Cone & frustum CSA" }, track: "core" },
        { id: "tl-earth-latlong", label: { en: "Earth geometry (lat/long)", pcm: "Longitude & time diff" }, track: "core" },
        { id: "tl-matrix-trans", label: { en: "Matrix transformations", pcm: "Further: Matrix maps" }, track: "further" },
        { id: "tl-linear-prog", label: { en: "Linear programming max", pcm: "Further: Linear prog" }, track: "further" },
      ],
    },
  },
  {
    id: "clinic",
    route: "/clinic",
    hostId: "nurse-funke",
    title: { en: "Community Clinic", pcm: "Community Clinic" },
    tagline: {
      en: "Dosage, rates, grouped stats, inverse/partial variation, IQR, σ & half-life",
      pcm: "Dosage, grouped mean, inverse variation, IQR, σ & half-life",
    },
    accentToken: "leaf",
    bandTopics: {
      p1_3: [
        { id: "cl-temp-read", label: { en: "Thermometer readings", pcm: "Check fever meter" } },
        { id: "cl-dose-ml", label: { en: "Syrup dosage (mL)", pcm: "Daily syrup spoons" } },
        { id: "cl-mass-g", label: { en: "Clinic supply weights", pcm: "Weigh clinic packs" } },
        { id: "cl-tally-ward", label: { en: "Ward patient chart", pcm: "Clinic ward chart" } },
      ],
      p4_6: [
        { id: "cl-litre-ml", label: { en: "Litres to millilitres", pcm: "Convert L to mL" } },
        { id: "cl-unit-dose", label: { en: "Weight-based dosage", pcm: "Dose per kg weight" } },
        { id: "cl-time-dose", label: { en: "Medicine schedule clock", pcm: "Next dose time" } },
        { id: "cl-pct-vax", label: { en: "Immunization %", pcm: "Clinic immunization %" } },
      ],
      jss: [
        { id: "cl-inverse-var", label: { en: "Inverse variation", pcm: "Inverse variation" } },
        { id: "cl-grouped-mean", label: { en: "Grouped frequency mean", pcm: "Grouped table mean" } },
        { id: "cl-cum-freq", label: { en: "Cumulative frequency", pcm: "Cumulative total" } },
        { id: "cl-hire-tax", label: { en: "Hire purchase & PAYE tax", pcm: "Hire purchase & tax" } },
      ],
      sss: [
        { id: "cl-quartile-iqr", label: { en: "Quartiles & IQR", pcm: "Quartiles & IQR" }, track: "core" },
        { id: "cl-std-dev", label: { en: "Standard deviation σ", pcm: "Standard deviation σ" }, track: "core" },
        { id: "cl-partial-var", label: { en: "Partial variation", pcm: "Partial variation" }, track: "core" },
        { id: "cl-exp-decay", label: { en: "Exponential half-life", pcm: "Further: Half-life decay" }, track: "further" },
        { id: "cl-binomial-exp", label: { en: "Binomial & partial frac", pcm: "Further: Binomial & PF" }, track: "further" },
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

export function getBandTopicCount(
  band: ClassBand,
  secondaryFocus: SecondaryFocus = "all",
): number {
  return CURRICULUM_WORLDS.filter((w) => w.id !== "exam-hall").reduce((acc, w) => {
    const topics = w.bandTopics[band];
    if (band === "sss" && secondaryFocus !== "all") {
      return acc + topics.filter((t) => (t.track ?? "core") === secondaryFocus).length;
    }
    return acc + topics.length;
  }, 0);
}

export function generateWorldSession(
  worldId: WorldId,
  band: ClassBand,
  options?: {
    seed?: number;
    weakTopics?: readonly WeakTopicEntry[];
    count?: number;
    secondaryFocus?: SecondaryFocus;
    topicId?: string;
  },
): GeneratedProblem[] {
  const seed = options?.seed ?? Date.now();
  const rng = createRng(seed);
  const count = options?.count ?? 5;
  const secondaryFocus = options?.secondaryFocus;

  if (options?.topicId && worldId !== "exam-hall") {
    const focused: GeneratedProblem[] = [];
    for (let i = 0; i < count; i++) {
      const candidate = generateVariantForProblem(
        worldId,
        band,
        options.topicId,
        seed + i * 997 + 17,
      );
      if (candidate && candidate.topicId === options.topicId) {
        focused.push({
          ...candidate,
          instanceId: `drill-${i + 1}-${candidate.instanceId}`,
        });
      }
    }
    if (focused.length > 0) {
      return focused;
    }
  }

  switch (worldId) {
    case "motor-park":
      return generateMotorParkProblems(band, rng, undefined, { count, secondaryFocus });
    case "market":
      return generateMarketProblems(band, rng, undefined, { count, secondaryFocus });
    case "football":
      return generateFootballProblems(band, rng, undefined, { count, secondaryFocus });
    case "workshop":
      return generateWorkshopProblems(band, rng, undefined, { count, secondaryFocus });
    case "solar-lab":
      return generateSolarLabProblems(band, rng, undefined, { count, secondaryFocus });
    case "tailor":
      return generateTailorProblems(band, rng, undefined, { count, secondaryFocus });
    case "clinic":
      return generateClinicProblems(band, rng, undefined, { count, secondaryFocus });
    case "exam-hall":
      return generateExamHallProblems(
        band,
        rng,
        options?.weakTopics ?? [],
        undefined,
        count,
        secondaryFocus,
      );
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
    case "tailor":
      return generateTailorProblems(band, rng, topicId)[0]!;
    case "clinic":
      return generateClinicProblems(band, rng, topicId)[0]!;
    case "exam-hall":
      return generateExamHallProblems(band, rng, [], topicId)[0]!;
  }
}
