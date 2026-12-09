// src/app/learn/ss1-solids/page.tsx
// "See it first" lesson for SSS 1 Chapter 18: surface area and volume of solids.
import type { Metadata } from "next";
import { LessonView } from "@/components/lessons/LessonView";
import { SS1_SOLIDS_LESSON } from "@/lib/lessons/ss1-solids";

export const metadata: Metadata = {
  title: "See it first: Surface area and volume of solids (SSS 1)",
  description:
    "Fold a box net, unroll a tin label, pour cones into a cylinder and slice a sphere like Archimedes: see where every SSS 1 mensuration formula comes from, then practise.",
  alternates: { canonical: "/learn/ss1-solids" },
};

const PRACTICE_HREF = `/past-questions?${new URLSearchParams({
  mode: "class",
  level: "ss1",
  track: "core",
  term: "3",
  topic: SS1_SOLIDS_LESSON.title,
}).toString()}`;

export default function Ss1SolidsLessonPage() {
  return <LessonView lesson={SS1_SOLIDS_LESSON} level="ss1" track="core" chapter={18} practiceHref={PRACTICE_HREF} />;
}
