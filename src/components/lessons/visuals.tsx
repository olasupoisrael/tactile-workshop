// src/components/lessons/visuals.tsx
// Every "See it first" picture by id. Each group is its own download, so a
// lesson page only fetches the pictures it uses (data is scarce).
"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { LessonVisual } from "@/lib/lessons";

function Loading() {
  return <div className="w-full max-w-[420px] min-h-[300px] mx-auto rounded-2xl border-2 border-line bg-surface-soft" aria-hidden />;
}

export const VISUALS: Record<LessonVisual, ComponentType> = {
  "box-net": dynamic(() => import("./solids/SolidsVisuals").then((m) => m.BoxNetVisual), { loading: Loading }),
  "cylinder-unroll": dynamic(() => import("./solids/SolidsVisuals").then((m) => m.CylinderUnrollVisual), { loading: Loading }),
  "cone-unroll": dynamic(() => import("./solids/SolidsVisuals").then((m) => m.ConeUnrollVisual), { loading: Loading }),
  "coin-stack": dynamic(() => import("./solids/SolidsVisuals").then((m) => m.CoinStackVisual), { loading: Loading }),
  "cylinder-play": dynamic(() => import("./solids/SolidsVisuals").then((m) => m.CylinderPlayground), { loading: Loading }),
  pour: dynamic(() => import("./solids/SolidsVisuals").then((m) => m.PourConesVisual), { loading: Loading }),
  "cube-split": dynamic(() => import("./solids/SolidsVisuals").then((m) => m.CubeSplitVisual), { loading: Loading }),
  archimedes: dynamic(() => import("./solids/SolidsVisuals").then((m) => m.ArchimedesVisual), { loading: Loading }),
  frustum: dynamic(() => import("./solids/SolidsVisuals").then((m) => m.FrustumCutVisual), { loading: Loading }),
  composite: dynamic(() => import("./solids/SolidsVisuals").then((m) => m.CompositeVisual), { loading: Loading }),
  "compass-circle": dynamic(() => import("./ss1/ConstructionVisuals").then((m) => m.CompassCircleVisual), { loading: Loading }),
  "construct-parallel": dynamic(() => import("./ss1/ConstructionVisuals").then((m) => m.ParallelVisual), { loading: Loading }),
  "construct-perpendicular": dynamic(() => import("./ss1/ConstructionVisuals").then((m) => m.PerpendicularVisual), { loading: Loading }),
  "bisect-line": dynamic(() => import("./ss1/ConstructionVisuals").then((m) => m.BisectLineVisual), { loading: Loading }),
  "construct-angles": dynamic(() => import("./ss1/ConstructionVisuals").then((m) => m.ConstructAnglesVisual), { loading: Loading }),
  "construct-triangle": dynamic(() => import("./ss1/ConstructionVisuals").then((m) => m.ConstructTriangleVisual), { loading: Loading }),
  "quad-family": dynamic(() => import("./ss1/ConstructionVisuals").then((m) => m.QuadFamilyVisual), { loading: Loading }),
  "construct-quad": dynamic(() => import("./ss1/ConstructionVisuals").then((m) => m.ConstructQuadVisual), { loading: Loading }),
  "locus": dynamic(() => import("./ss1/ConstructionVisuals").then((m) => m.LocusVisual), { loading: Loading }),
  "loci-meet": dynamic(() => import("./ss1/ConstructionVisuals").then((m) => m.LociMeetVisual), { loading: Loading }),
  "crossing-lines": dynamic(() => import("./ss1/TheoremVisuals").then((m) => m.CrossingLinesVisual), { loading: Loading }),
  "triangle-sum": dynamic(() => import("./ss1/TheoremVisuals").then((m) => m.TriangleSumVisual), { loading: Loading }),
  "pythagoras-squares": dynamic(() => import("./ss1/TheoremVisuals").then((m) => m.PythagorasSquaresVisual), { loading: Loading }),
  isosceles: dynamic(() => import("./ss1/TheoremVisuals").then((m) => m.IsoscelesVisual), { loading: Loading }),
  "polygon-angles": dynamic(() => import("./ss1/TheoremVisuals").then((m) => m.PolygonAnglesVisual), { loading: Loading }),
  congruence: dynamic(() => import("./ss1/TheoremVisuals").then((m) => m.CongruenceVisual), { loading: Loading }),
  parallelogram: dynamic(() => import("./ss1/TheoremVisuals").then((m) => m.ParallelogramVisual), { loading: Loading }),
  midpoint: dynamic(() => import("./ss1/TheoremVisuals").then((m) => m.MidpointVisual), { loading: Loading }),
  "equal-intercepts": dynamic(() => import("./ss1/TheoremVisuals").then((m) => m.EqualInterceptsVisual), { loading: Loading }),
  "trig-ratios": dynamic(() => import("./ss1/TrigBasicsVisuals").then((m) => m.TrigRatiosVisual), { loading: Loading }),
  ladder: dynamic(() => import("./ss1/TrigBasicsVisuals").then((m) => m.LadderVisual), { loading: Loading }),
  "find-angle": dynamic(() => import("./ss1/TrigBasicsVisuals").then((m) => m.FindAngleVisual), { loading: Loading }),
  complementary: dynamic(() => import("./ss1/TrigBasicsVisuals").then((m) => m.ComplementaryVisual), { loading: Loading }),
  "special-triangles": dynamic(() => import("./ss1/TrigBasicsVisuals").then((m) => m.SpecialTrianglesVisual), { loading: Loading }),
  "ratio-to-triangle": dynamic(() => import("./ss1/TrigBasicsVisuals").then((m) => m.RatioTriangleVisual), { loading: Loading }),
  "ratio-solutions": dynamic(() => import("./ss1/TrigBasicsVisuals").then((m) => m.RatioSolutionsVisual), { loading: Loading }),
  "trig-graph": dynamic(() => import("./ss1/TrigBasicsVisuals").then((m) => m.TrigGraphVisual), { loading: Loading }),
  "area-shapes": dynamic(() => import("./ss1/MensurationVisuals").then((m) => m.AreaShapesVisual), { loading: Loading }),
  "same-parallels": dynamic(() => import("./ss1/MensurationVisuals").then((m) => m.SameParallelsVisual), { loading: Loading }),
  "arc-length": dynamic(() => import("./ss1/MensurationVisuals").then((m) => m.ArcLengthVisual), { loading: Loading }),
  "sector-perimeter": dynamic(() => import("./ss1/MensurationVisuals").then((m) => m.SectorPerimeterVisual), { loading: Loading }),
  "sector-area": dynamic(() => import("./ss1/MensurationVisuals").then((m) => m.SectorAreaVisual), { loading: Loading }),
  "segment-area": dynamic(() => import("./ss1/MensurationVisuals").then((m) => m.SegmentAreaVisual), { loading: Loading }),
  "chord-bisector": dynamic(() => import("./ss2/CircleVisuals").then((m) => m.ChordBisectorVisual), { loading: Loading }),
  "crossing-chords": dynamic(() => import("./ss2/CircleVisuals").then((m) => m.CrossingChordsVisual), { loading: Loading }),
  "centre-angle": dynamic(() => import("./ss2/CircleVisuals").then((m) => m.CentreAngleVisual), { loading: Loading }),
  "same-segment": dynamic(() => import("./ss2/CircleVisuals").then((m) => m.SameSegmentVisual), { loading: Loading }),
  "cyclic-quad": dynamic(() => import("./ss2/CircleVisuals").then((m) => m.CyclicQuadVisual), { loading: Loading }),
  "tangent-lengths": dynamic(() => import("./ss2/CircleVisuals").then((m) => m.TangentLengthsVisual), { loading: Loading }),
  "alternate-segment": dynamic(() => import("./ss2/CircleVisuals").then((m) => m.AlternateSegmentVisual), { loading: Loading }),
  "unit-circle": dynamic(() => import("./ss2/TrigVisuals").then((m) => m.UnitCircleVisual), { loading: Loading }),
  "sine-rule": dynamic(() => import("./ss2/TrigVisuals").then((m) => m.SineRuleVisual), { loading: Loading }),
  "cosine-rule": dynamic(() => import("./ss2/TrigVisuals").then((m) => m.CosineRuleVisual), { loading: Loading }),
  "area-sine": dynamic(() => import("./ss2/TrigVisuals").then((m) => m.AreaSineVisual), { loading: Loading }),
  elevation: dynamic(() => import("./ss2/BearingVisuals").then((m) => m.ElevationVisual), { loading: Loading }),
  compass: dynamic(() => import("./ss2/BearingVisuals").then((m) => m.CompassVisual), { loading: Loading }),
  journey: dynamic(() => import("./ss2/BearingVisuals").then((m) => m.JourneyVisual), { loading: Loading }),
  globe: dynamic(() => import("./ss3/GlobeVisuals").then((m) => m.GlobeVisual), { loading: Loading }),
  "lat-long": dynamic(() => import("./ss3/GlobeVisuals").then((m) => m.LatLongVisual), { loading: Loading }),
  "parallel-radius": dynamic(() => import("./ss3/GlobeVisuals").then((m) => m.ParallelRadiusVisual), { loading: Loading }),
  "meridian-distance": dynamic(() => import("./ss3/GlobeVisuals").then((m) => m.MeridianDistanceVisual), { loading: Loading }),
  "parallel-distance": dynamic(() => import("./ss3/GlobeVisuals").then((m) => m.ParallelDistanceVisual), { loading: Loading }),
  "over-pole": dynamic(() => import("./ss3/GlobeVisuals").then((m) => m.OverPoleVisual), { loading: Loading }),
};
