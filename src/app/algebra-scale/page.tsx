// src/app/algebra-scale/page.tsx
import type { Metadata } from "next";
import { AlgebraScaleView } from "@/components/algebra/AlgebraScaleView";

export const metadata: Metadata = {
  title: "Balance to Algebra — Solve Equations with a Scale",
  description:
    "Learn to solve equations by balancing bags and weights, then watch x appear. 12 puzzles from pictures to symbols. Works offline.",
  alternates: { canonical: "/algebra-scale" },
};

export default function AlgebraScalePage() {
  return <AlgebraScaleView />;
}
