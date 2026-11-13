export type GoodsPresetId = "tomatoes" | "plantains";

export interface MarketPreset {
  id: GoodsPresetId;
  name: string;
  shortLabel: string;
  localContext: string;
  unitNoun: string;
  unitNounPlural: string;
  /** Baseline daily demand D0 at price x = 0 (in baskets/bunches) */
  D0: number;
  /** Demand slope k in q(x) = D0 - k*x (baskets lost per ₦1k price increase) */
  k: number;
  /** Wholesale cost u per basket/bunch (in ₦k) */
  u: number;
  /** Default unit selling price x (in ₦k) */
  defaultPrice: number;
  /** Default daily spoilage rate s in [0, 0.60] */
  defaultSpoilage: number;
  /** Default daily transport cost T (in ₦k) */
  defaultTransport: number;
  /** Maximum price on the x-axis (D0 / k where demand hits zero) */
  priceMax: number;
  /** Step size for the price slider */
  priceStep: number;
  /** Fixed chart minimum y (₦k/day) so axes remain steady while curve moves */
  yMin: number;
  /** Fixed chart maximum y (₦k/day) so axes remain steady while curve moves */
  yMax: number;
  /** Total visual crates rendered in the Crate & Spoilage Telemetry Strip */
  crateCapacity: number;
}

export const DEFAULT_CURRENCY_SYMBOL = "₦";
export const DEFAULT_SYLLABUS_LABEL =
  "SS2 Mathematics — Quadratic Optimization (WAEC / NERDC)";

export const MARKET_PRESETS: Record<GoodsPresetId, MarketPreset> = {
  tomatoes: {
    id: "tomatoes",
    name: "Tomatoes (Raffia Baskets)",
    shortLabel: "TOMATOES",
    localContext: "Mile 12 / Bodija Perishable Produce Stall",
    unitNoun: "basket",
    unitNounPlural: "baskets",
    D0: 60,
    k: 5,
    u: 3.0,
    defaultPrice: 7.75,
    defaultSpoilage: 0.15,
    defaultTransport: 20,
    priceMax: 12,
    priceStep: 0.05,
    yMin: -60,
    yMax: 90,
    crateCapacity: 24,
  },
  plantains: {
    id: "plantains",
    name: "Plantains (Market Bunches)",
    shortLabel: "PLANTAINS",
    localContext: "Oyingbo / Onitsha Wholesale Plantain Row",
    unitNoun: "bunch",
    unitNounPlural: "bunches",
    D0: 40,
    k: 3,
    u: 4.0,
    defaultPrice: 8.75,
    defaultSpoilage: 0.05,
    defaultTransport: 15,
    priceMax: 13.35,
    priceStep: 0.05,
    yMin: -50,
    yMax: 70,
    crateCapacity: 24,
  },
};

export const MARKET_PRESET_LIST: MarketPreset[] = [
  MARKET_PRESETS.tomatoes,
  MARKET_PRESETS.plantains,
];

export function formatCurrencyK(
  value: number,
  currencySymbol = DEFAULT_CURRENCY_SYMBOL,
  decimals = 2,
): string {
  const sign = value < 0 ? "−" : "";
  const abs = Math.abs(value).toFixed(decimals);
  return `${sign}${currencySymbol}${abs}k`;
}
