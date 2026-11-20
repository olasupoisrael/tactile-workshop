// src/app/motor-park/page.tsx
import type { Metadata } from "next";
import { AdaptiveWorldSession } from "@/components/session/AdaptiveWorldSession";

export const metadata: Metadata = {
  title: "Motor Park — Speed, Fares, Bearings & Vectors",
  description:
    "Practise counting, clock time, Lagos bus fares, speed & distance, bearings, kinematics, and vectors with Conductor Seyi from Primary 1 to WAEC Further Maths.",
  alternates: { canonical: "/motor-park" },
};

export default function MotorParkPage() {
  return <AdaptiveWorldSession worldId="motor-park" />;
}
