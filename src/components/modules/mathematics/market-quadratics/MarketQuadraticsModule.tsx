"use client";

import { DeconstructorShell } from "@/components/shell/DeconstructorShell";
import {
  DEFAULT_CURRENCY_SYMBOL,
  DEFAULT_SYLLABUS_LABEL,
  type GoodsPresetId,
} from "./market.presets";
import { MarketStoreProvider, useMarketStore } from "./market.store";
import { MarketDeck } from "./deck/MarketDeck";
import { MarketHud } from "./overlay/MarketHud";
import { MarketScene } from "./scene/MarketScene";

export interface MarketQuadraticsModuleProps {
  initialPresetId?: GoodsPresetId;
  currencySymbol?: string;
  curriculumRef?: string;
}

function MarketQuadraticsShellBridge() {
  const { preset, currencySymbol, curriculumRef, worldBounds } =
    useMarketStore();

  return (
    <DeconstructorShell
      subject="mathematics"
      title="The Local Street Market — Quadratic Profit & Optimization Deconstructor"
      curriculumRef={curriculumRef}
      currencySymbol={currencySymbol}
      siteBadge={preset.localContext}
      camera="orthographic-2d"
      worldBounds={worldBounds}
      physics={false}
      scene={<MarketScene />}
      overlay={<MarketHud />}
      deck={<MarketDeck />}
    />
  );
}

/**
 * Self-contained Golden Archetype Two Mathematics Module plugging into
 * the reusable <DeconstructorShell />.
 */
export function MarketQuadraticsModule({
  initialPresetId = "tomatoes",
  currencySymbol = DEFAULT_CURRENCY_SYMBOL,
  curriculumRef = DEFAULT_SYLLABUS_LABEL,
}: MarketQuadraticsModuleProps) {
  return (
    <MarketStoreProvider
      initialPresetId={initialPresetId}
      currencySymbol={currencySymbol}
      curriculumRef={curriculumRef}
    >
      <MarketQuadraticsShellBridge />
    </MarketStoreProvider>
  );
}
