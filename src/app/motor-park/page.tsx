// src/app/motor-park/page.tsx
// Gate 3 route: "Motor Park: guess the distance".

import { MotorParkScene } from "@/components/motor-park/MotorParkScene";

export default function MotorParkPage() {
  return <MotorParkScene isDev={process.env.NODE_ENV === "development"} />;
}
