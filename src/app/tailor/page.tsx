// src/app/tailor/page.tsx
import type { Metadata } from "next";
import { AdaptiveWorldSession } from "@/components/session/AdaptiveWorldSession";

export const metadata: Metadata = {
  title: "Fashion, Craft & Design — Symmetry, Transformations, Nets & Mensuration",
  description:
    "Practise line symmetry, reflection and rotation transforms, scale drawings, 3D nets, cones, and linear programming with Aunty Shade.",
  alternates: { canonical: "/tailor" },
};

export default function TailorPage() {
  return <AdaptiveWorldSession worldId="tailor" />;
}
