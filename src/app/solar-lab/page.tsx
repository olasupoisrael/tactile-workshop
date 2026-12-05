// src/app/solar-lab/page.tsx
import type { Metadata } from "next";
import { AdaptiveWorldSession } from "@/components/session/AdaptiveWorldSession";

export const metadata: Metadata = {
  title: "Tech, Code & Solar Lab — Binary, Sets, Matrices & Logic",
  description:
    "Explore place value, binary switches, Venn diagrams, matrices, sequences, and number logic with Tech Amina across Primary, JSS, and SSS tracks.",
  alternates: { canonical: "/solar-lab" },
};

export default function SolarLabPage() {
  return <AdaptiveWorldSession worldId="solar-lab" />;
}
