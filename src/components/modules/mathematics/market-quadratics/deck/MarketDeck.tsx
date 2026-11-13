"use client";

import { DeckSection } from "@/components/shell/DeckSection";
import { CurriculumToggle } from "@/components/instruments/CurriculumToggle";
import { DetentSelector } from "@/components/instruments/DetentSelector";
import { Readout } from "@/components/instruments/Readout";
import { SpringSlider } from "@/components/instruments/SpringSlider";
import {
  formatCurrencyK,
  MARKET_PRESET_LIST,
  type GoodsPresetId,
} from "../market.presets";
import { useMarketStore } from "../market.store";
import { CurriculumPanel } from "./CurriculumPanel";

/**
 * 30% Instrument Deck contents for the Local Street Market Quadratic
 * Deconstructor. Houses commodity detent selector, three Radix + Motion
 * spring sliders, six tabular-nums telemetry readouts, and the Teacher
 * Curriculum Toggle + Drawer.
 */
export function MarketDeck() {
  const {
    presetId,
    preset,
    price,
    spoilage,
    transport,
    curriculumMode,
    currencySymbol,
    curriculumRef,
    telemetry,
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
  } = useMarketStore();

  const { vertex, roots, currentProfit } = telemetry;

  return (
    <div data-testid="market-deck-controls" className="space-y-3.5">
      {/* SEC-01: Commodity Preset & Quick Caliper Actions */}
      <DeckSection
        code="SEC-01"
        title="Market Stall Commodity"
        badge={preset.shortLabel}
        badgeTone="brass"
        testId="deck-section-preset"
      >
        <DetentSelector<GoodsPresetId>
          value={presetId}
          onValueChange={setPresetId}
          options={MARKET_PRESET_LIST.map((p) => ({
            id: p.id,
            label: p.shortLabel,
            sublabel: `D₀=${p.D0}, k=${p.k}, u=${currencySymbol}${p.u}k`,
          }))}
        />

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            data-testid="button-snap-vertex"
            onClick={snapToOptimalPrice}
            className="flex-1 px-2.5 py-1.5 bg-patina text-paper font-mono text-[11px] font-bold uppercase tracking-wider rounded-control border border-cast-iron cursor-pointer"
          >
            SNAP TO OPTIMAL (h)
          </button>
          <button
            type="button"
            data-testid="button-reset-stall"
            onClick={resetToPresetDefaults}
            className="px-2.5 py-1.5 bg-cast-iron text-paper font-mono text-[11px] font-bold uppercase tracking-wider rounded-control border border-cast-iron cursor-pointer"
          >
            RESET
          </button>
        </div>
      </DeckSection>

      {/* SEC-02: Three Tactile Spring-Physics Sliders */}
      <DeckSection
        code="SEC-02"
        title="Tactile Stall Dials"
        badge="HEAVY DIAL SPRING"
        badgeTone="laterite"
        testId="deck-section-sliders"
      >
        <SpringSlider
          id="slider-price-input"
          testId="slider-price"
          label={
            curriculumMode
              ? `Unit Price x (${currencySymbol}k/${preset.unitNoun})`
              : `Selling Price per ${preset.unitNoun}`
          }
          textbookSymbol="x (Independent)"
          curriculumMode={curriculumMode}
          min={0}
          max={preset.priceMax}
          step={preset.priceStep}
          value={price}
          onValueChange={setPrice}
          formatValue={(v) => `${currencySymbol}${v.toFixed(2)}k`}
          accentTone="laterite"
          helperText={`Moves caliper along parabola`}
        />

        <SpringSlider
          id="slider-spoilage-input"
          testId="slider-spoilage"
          label={
            curriculumMode
              ? "Daily Spoilage Rate (s)"
              : "Daily Spoilage / Rot Rate"
          }
          textbookSymbol="s → b, c"
          curriculumMode={curriculumMode}
          min={0}
          max={0.6}
          step={0.01}
          value={spoilage}
          onValueChange={setSpoilage}
          formatValue={(v) => `${Math.round(v * 100)}%`}
          accentTone="brass"
          helperText="Shifts vertex h right & down"
        />

        <SpringSlider
          id="slider-transport-input"
          testId="slider-transport"
          label={
            curriculumMode
              ? `Daily Transport Cost T (${currencySymbol}k)`
              : "Daily Transport & Stall Fee"
          }
          textbookSymbol="T → c"
          curriculumMode={curriculumMode}
          min={0}
          max={80}
          step={1}
          value={transport}
          onValueChange={setTransport}
          formatValue={(v) => `${currencySymbol}${v.toFixed(0)}k`}
          accentTone="patina"
          helperText="Shifts curve vertically (h fixed)"
        />
      </DeckSection>

      {/* SEC-03: Quadratic Telemetry Readouts */}
      <DeckSection
        code="SEC-03"
        title="Optimization & Root Readouts"
        badge={
          roots.regime === "two-roots"
            ? "Δ > 0 SOLVED"
            : roots.regime === "tangent"
              ? "Δ = 0 TANGENT"
              : "Δ < 0 DEFICIT"
        }
        badgeTone={roots.regime === "no-roots" ? "laterite" : "patina"}
        testId="deck-section-readouts"
      >
        <div className="grid grid-cols-2 gap-2">
          <Readout
            testId="readout-vertex-x"
            label="Best Selling Price"
            textbookLabel="Vertex h = b / 2a"
            curriculumMode={curriculumMode}
            targetValue={vertex.h}
            sprungValue={sprungVertexH}
            format={(v) => `${currencySymbol}${v.toFixed(3)}k`}
            tone="patina"
          />

          <Readout
            testId="readout-vertex-p"
            label="Max Daily Profit"
            textbookLabel="Vertex k = b²/4a − c"
            curriculumMode={curriculumMode}
            targetValue={vertex.kMax}
            sprungValue={sprungVertexK}
            format={(v) => formatCurrencyK(v, currencySymbol, 2)}
            tone="patina"
          />

          <Readout
            testId="readout-root-1"
            label="Lower Break-Even"
            textbookLabel="Root x₁ = (b−√Δ)/2a"
            curriculumMode={curriculumMode}
            targetValue={roots.x1}
            sprungValue={roots.x1 !== null ? sprungRoot1 : undefined}
            format={(v) => `${currencySymbol}${v.toFixed(3)}k`}
            tone="brass"
          />

          <Readout
            testId="readout-root-2"
            label="Upper Break-Even"
            textbookLabel="Root x₂ = (b+√Δ)/2a"
            curriculumMode={curriculumMode}
            targetValue={roots.x2}
            sprungValue={roots.x2 !== null ? sprungRoot2 : undefined}
            format={(v) => `${currencySymbol}${v.toFixed(3)}k`}
            tone="brass"
          />

          <Readout
            testId="readout-current-profit"
            label="Profit at Your Price"
            textbookLabel={`P(${price.toFixed(2)})`}
            curriculumMode={curriculumMode}
            targetValue={currentProfit}
            sprungValue={sprungCurrentProfit}
            format={(v) => formatCurrencyK(v, currencySymbol, 2)}
            tone="laterite"
          />

          <Readout
            testId="readout-discriminant"
            label="Market Viability (Δ)"
            textbookLabel="Δ = b² − 4ac"
            curriculumMode={curriculumMode}
            targetValue={roots.discriminant}
            sprungValue={sprungDiscriminant}
            format={(v) => v.toFixed(1)}
            tone="cast-iron"
          />
        </div>
      </DeckSection>

      {/* SEC-04: Teacher Curriculum Toggle & Sliding Formula Drawer */}
      <DeckSection
        code="SEC-04"
        title="Teacher Curriculum Bridge"
        badge={curriculumMode ? "ALGEBRA ON" : "MARKET MODE"}
        badgeTone={curriculumMode ? "patina" : "cast-iron"}
        testId="deck-section-curriculum"
      >
        <CurriculumToggle
          checked={curriculumMode}
          onCheckedChange={setCurriculumMode}
        />

        <CurriculumPanel
          open={curriculumMode}
          preset={preset}
          spoilage={spoilage}
          transport={transport}
          telemetry={telemetry}
          curriculumRef={curriculumRef}
        />
      </DeckSection>
    </div>
  );
}
