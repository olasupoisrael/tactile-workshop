"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { useMarketStore } from "../market.store";
import { BreakEvenRoots } from "./BreakEvenRoots";
import { ChartAxes } from "./ChartAxes";
import { PriceCaliper } from "./PriceCaliper";
import { ProfitCurve } from "./ProfitCurve";
import { ProfitVertex } from "./ProfitVertex";

/**
 * Orthographic R3F scene for the Local Street Market Quadratic Deconstructor.
 * Subscribes to MotionValues and triggers R3F invalidate() on change so the
 * demand frameloop maintains 60fps during slider springs and idles at 0fps when settled.
 */
export function MarketScene() {
  const {
    preset,
    sprungPrice,
    sprungSpoilage,
    sprungTransport,
  } = useMarketStore();

  const { invalidate } = useThree();

  useEffect(() => {
    invalidate();
    const unsubs = [
      sprungPrice.on("change", () => invalidate()),
      sprungSpoilage.on("change", () => invalidate()),
      sprungTransport.on("change", () => invalidate()),
    ];
    return () => {
      for (const u of unsubs) u();
    };
  }, [
    preset,
    sprungPrice,
    sprungSpoilage,
    sprungTransport,
    invalidate,
  ]);

  return (
    <group name="market-quadratics-scene">
      <ChartAxes preset={preset} />
      <ProfitCurve
        preset={preset}
        sprungSpoilage={sprungSpoilage}
        sprungTransport={sprungTransport}
      />
      <BreakEvenRoots
        preset={preset}
        sprungSpoilage={sprungSpoilage}
        sprungTransport={sprungTransport}
      />
      <ProfitVertex
        preset={preset}
        sprungSpoilage={sprungSpoilage}
        sprungTransport={sprungTransport}
      />
      <PriceCaliper
        preset={preset}
        sprungPrice={sprungPrice}
        sprungSpoilage={sprungSpoilage}
        sprungTransport={sprungTransport}
      />
    </group>
  );
}
