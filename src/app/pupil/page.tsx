// src/app/pupil/page.tsx
// Device-only pupil customizer route (Gate 2).

import { PupilCreator } from "@/components/pupil/PupilCreator";

export default function PupilPage() {
  return <PupilCreator showDevLink={process.env.NODE_ENV === "development"} />;
}
