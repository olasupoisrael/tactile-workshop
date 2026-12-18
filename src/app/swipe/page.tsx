// src/app/swipe/page.tsx
import type { Metadata } from "next";
import { SwipeMathsView } from "@/components/swipe/SwipeMathsView";

export const metadata: Metadata = {
  title: "Swipe Maths — one question at a time",
  description:
    "Quick maths practice for Primary 1 to SSS 3: one question per screen, picked for you, with instant feedback. Swipe up for the next.",
  alternates: { canonical: "/swipe" },
};

export default function SwipePage() {
  return <SwipeMathsView />;
}
