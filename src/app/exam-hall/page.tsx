// src/app/exam-hall/page.tsx
import type { Metadata } from "next";
import { AdaptiveWorldSession } from "@/components/session/AdaptiveWorldSession";

export const metadata: Metadata = {
  title: "Exam & Revision Hall — Mixed WAEC, BECE & Common Entrance CBT Mock",
  description:
    "Sit mixed revision drills or timed CBT mock exams with Mr. Bello, complete with question navigator and worked-solution review for Common Entrance, BECE, and WAEC.",
  alternates: { canonical: "/exam-hall" },
};

export default function ExamHallPage() {
  return <AdaptiveWorldSession worldId="exam-hall" />;
}
