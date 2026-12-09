// src/components/geometry/FigureView.tsx
// Draws whichever kind of diagram a question carries: a turnable solid or a
// flat labelled figure.
"use client";

import { isPlaneFigure, type QuestionFigure } from "@/lib/geometry/figures";
import { PlaneFigureView } from "./PlaneView";
import { SolidFigureView } from "./SolidView";

export function FigureView({ figure, testId }: { figure: QuestionFigure; testId?: string }) {
  return isPlaneFigure(figure) ? <PlaneFigureView figure={figure} testId={testId} /> : <SolidFigureView figure={figure} testId={testId} />;
}
