// src/app/football/page.tsx
import type { Metadata } from "next";
import { AdaptiveWorldSession } from "@/components/session/AdaptiveWorldSession";

export const metadata: Metadata = {
  title: "Sports & House Arena — Algebra, Quadratics, Series & Calculus",
  description:
    "Train on tallies, bar charts, linear equations, quadratics, AP/GP series, differentiation, and integration with Coach Musa for Common Entrance, BECE, and WAEC.",
  alternates: { canonical: "/football" },
};

export default function FootballPage() {
  return <AdaptiveWorldSession worldId="football" />;
}
