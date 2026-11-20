// src/app/guide/page.tsx
// Plain-language "How to Use SabiMaths" navigation guide for learners, parents & teachers.
import type { Metadata } from "next";
import { HowToUseView } from "@/components/guide/HowToUseView";

export const metadata: Metadata = {
  title: "How to Use SabiMaths",
  description:
    "A simple 60-second guide to SabiMaths: pick your class, explore 8 Nigerian maths worlds, use voice & hints, track progress, and play offline.",
  alternates: { canonical: "/guide" },
};

export default function GuidePage() {
  return <HowToUseView />;
}
