// src/app/workshop/page.tsx
import type { Metadata } from "next";
import { AdaptiveWorldSession } from "@/components/session/AdaptiveWorldSession";

export const metadata: Metadata = {
  title: "Design & Build Studio — Geometry, Pythagoras, Circle Theorems & Trig",
  description:
    "Solve perimeter, area, volume, Pythagoras, circle theorems, trigonometry, and statics with Engr. Ada from Primary 1 to WAEC Further Maths.",
  alternates: { canonical: "/workshop" },
};

export default function WorkshopPage() {
  return <AdaptiveWorldSession worldId="workshop" />;
}
