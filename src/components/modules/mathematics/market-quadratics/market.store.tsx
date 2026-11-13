"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  animate,
  useMotionValue,
  useReducedMotion,
  type MotionValue,
} from "motion/react";
import { MECHANICAL_SPRINGS } from "@/config/design-harness.config";
import type { WorldBounds2D } from "@/components/shell/shell.types";
import {
  computeMarketTelemetry,
  type MarketTelemetry,
} from "./market.model";
import {
  DEFAULT_CURRENCY_SYMBOL,
  DEFAULT_SYLLABUS_LABEL,
  MARKET_PRESETS,
  type GoodsPresetId,
  type MarketPreset,
} from "./market.presets";

export interface MarketStoreValue {
  presetId: GoodsPresetId;
  preset: MarketPreset;
  price: number;
  spoilage: number;
  transport: number;
  curriculumMode: boolean;
  currencySymbol: string;
  curriculumRef: string;
  worldBounds: WorldBounds2D;
  telemetry: MarketTelemetry;
  sprungPrice: MotionValue<number>;
  sprungSpoilage: MotionValue<number>;
  sprungTransport: MotionValue<number>;
  sprungVertexH: MotionValue<number>;
  sprungVertexK: MotionValue<number>;
  sprungRoot1: MotionValue<number>;
  sprungRoot2: MotionValue<number>;
  sprungCurrentProfit: MotionValue<number>;
  sprungDiscriminant: MotionValue<number>;
  setPresetId: (id: GoodsPresetId) => void;
  setPrice: (x: number) => void;
  setSpoilage: (s: number) => void;
  setTransport: (t: number) => void;
  setCurriculumMode: (enabled: boolean) => void;
  snapToOptimalPrice: () => void;
  resetToPresetDefaults: () => void;
}

const MarketStoreContext = createContext<MarketStoreValue | null>(null);

export function getPresetWorldBounds(preset: MarketPreset): WorldBounds2D {
  return {
    xMin: -1.6,
    xMax: preset.priceMax + 1.4,
    yMin: preset.yMin - 18,
    yMax: preset.yMax + 22,
  };
}

interface MarketStoreProviderProps {
  initialPresetId?: GoodsPresetId;
  currencySymbol?: string;
  curriculumRef?: string;
  children: React.ReactNode;
}

export function MarketStoreProvider({
  initialPresetId = "tomatoes",
  currencySymbol = DEFAULT_CURRENCY_SYMBOL,
  curriculumRef = DEFAULT_SYLLABUS_LABEL,
  children,
}: MarketStoreProviderProps) {
  const prefersReducedMotion = useReducedMotion();
  const [presetId, setPresetIdState] = useState<GoodsPresetId>(initialPresetId);
  const preset = MARKET_PRESETS[presetId];

  const [price, setPriceState] = useState<number>(preset.defaultPrice);
  const [spoilage, setSpoilageState] = useState<number>(preset.defaultSpoilage);
  const [transport, setTransportState] = useState<number>(
    preset.defaultTransport,
  );
  const [curriculumMode, setCurriculumMode] = useState<boolean>(false);

  const telemetry = useMemo(
    () => computeMarketTelemetry(preset, price, spoilage, transport),
    [preset, price, spoilage, transport],
  );

  const worldBounds = useMemo(() => getPresetWorldBounds(preset), [preset]);

  // Continuous MotionValues driven by MECHANICAL_SPRINGS.heavyDial
  const sprungPrice = useMotionValue(price);
  const sprungSpoilage = useMotionValue(spoilage);
  const sprungTransport = useMotionValue(transport);
  const sprungVertexH = useMotionValue(telemetry.vertex.h);
  const sprungVertexK = useMotionValue(telemetry.vertex.kMax);
  const sprungRoot1 = useMotionValue(telemetry.roots.x1 ?? telemetry.vertex.h);
  const sprungRoot2 = useMotionValue(telemetry.roots.x2 ?? telemetry.vertex.h);
  const sprungCurrentProfit = useMotionValue(telemetry.currentProfit);
  const sprungDiscriminant = useMotionValue(telemetry.roots.discriminant);

  useEffect(() => {
    const spring = MECHANICAL_SPRINGS.heavyDial;
    if (prefersReducedMotion) {
      sprungPrice.set(price);
      sprungSpoilage.set(spoilage);
      sprungTransport.set(transport);
      sprungVertexH.set(telemetry.vertex.h);
      sprungVertexK.set(telemetry.vertex.kMax);
      sprungRoot1.set(telemetry.roots.x1 ?? telemetry.vertex.h);
      sprungRoot2.set(telemetry.roots.x2 ?? telemetry.vertex.h);
      sprungCurrentProfit.set(telemetry.currentProfit);
      sprungDiscriminant.set(telemetry.roots.discriminant);
      return;
    }

    const controls = [
      animate(sprungPrice, price, spring),
      animate(sprungSpoilage, spoilage, spring),
      animate(sprungTransport, transport, spring),
      animate(sprungVertexH, telemetry.vertex.h, spring),
      animate(sprungVertexK, telemetry.vertex.kMax, spring),
      animate(sprungRoot1, telemetry.roots.x1 ?? telemetry.vertex.h, spring),
      animate(sprungRoot2, telemetry.roots.x2 ?? telemetry.vertex.h, spring),
      animate(sprungCurrentProfit, telemetry.currentProfit, spring),
      animate(sprungDiscriminant, telemetry.roots.discriminant, spring),
    ];

    return () => {
      for (const c of controls) c.stop();
    };
  }, [
    price,
    spoilage,
    transport,
    telemetry,
    prefersReducedMotion,
    sprungPrice,
    sprungSpoilage,
    sprungTransport,
    sprungVertexH,
    sprungVertexK,
    sprungRoot1,
    sprungRoot2,
    sprungCurrentProfit,
    sprungDiscriminant,
  ]);

  const setPresetId = useCallback((nextId: GoodsPresetId) => {
    const nextPreset = MARKET_PRESETS[nextId];
    setPresetIdState(nextId);
    setPriceState(nextPreset.defaultPrice);
    setSpoilageState(nextPreset.defaultSpoilage);
    setTransportState(nextPreset.defaultTransport);
  }, []);

  const setPrice = useCallback(
    (nextPrice: number) => {
      const clamped = Math.max(0, Math.min(preset.priceMax, nextPrice));
      setPriceState(Number(clamped.toFixed(4)));
    },
    [preset.priceMax],
  );

  const setSpoilage = useCallback((nextSpoilage: number) => {
    const clamped = Math.max(0, Math.min(0.6, nextSpoilage));
    setSpoilageState(Number(clamped.toFixed(4)));
  }, []);

  const setTransport = useCallback((nextTransport: number) => {
    const clamped = Math.max(0, Math.min(80, nextTransport));
    setTransportState(Number(clamped.toFixed(4)));
  }, []);

  const snapToOptimalPrice = useCallback(() => {
    const clampedH = Math.max(
      0,
      Math.min(preset.priceMax, telemetry.vertex.h),
    );
    setPriceState(Number(clampedH.toFixed(2)));
  }, [preset.priceMax, telemetry.vertex.h]);

  const resetToPresetDefaults = useCallback(() => {
    setPriceState(preset.defaultPrice);
    setSpoilageState(preset.defaultSpoilage);
    setTransportState(preset.defaultTransport);
  }, [preset]);

  const value = useMemo<MarketStoreValue>(
    () => ({
      presetId,
      preset,
      price,
      spoilage,
      transport,
      curriculumMode,
      currencySymbol,
      curriculumRef,
      worldBounds,
      telemetry,
      sprungPrice,
      sprungSpoilage,
      sprungTransport,
      sprungVertexH,
      sprungVertexK,
      sprungRoot1,
      sprungRoot2,
      sprungCurrentProfit,
      sprungDiscriminant,
      setPresetId,
      setPrice,
      setSpoilage,
      setTransport,
      setCurriculumMode,
      snapToOptimalPrice,
      resetToPresetDefaults,
    }),
    [
      presetId,
      preset,
      price,
      spoilage,
      transport,
      curriculumMode,
      currencySymbol,
      curriculumRef,
      worldBounds,
      telemetry,
      sprungPrice,
      sprungSpoilage,
      sprungTransport,
      sprungVertexH,
      sprungVertexK,
      sprungRoot1,
      sprungRoot2,
      sprungCurrentProfit,
      sprungDiscriminant,
      setPresetId,
      setPrice,
      setSpoilage,
      setTransport,
      snapToOptimalPrice,
      resetToPresetDefaults,
    ],
  );

  return (
    <MarketStoreContext.Provider value={value}>
      {children}
    </MarketStoreContext.Provider>
  );
}

export function useMarketStore(): MarketStoreValue {
  const ctx = useContext(MarketStoreContext);
  if (!ctx) {
    throw new Error("useMarketStore must be used inside <MarketStoreProvider>");
  }
  return ctx;
}
