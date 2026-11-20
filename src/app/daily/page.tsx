// src/app/daily/page.tsx
import type { Metadata } from "next";
import { DailyChallengeView } from "@/components/daily/DailyChallengeView";

export const metadata: Metadata = {
  title: "Daily Sabi Challenge — 3-Question Nigerian Maths Puzzle",
  description:
    "Play today's 3-question Nigerian maths challenge for Primary (P1–6) or Secondary (JSS–SSS), build your daily streak, and share your score card on WhatsApp.",
  alternates: { canonical: "/daily" },
};

export default function DailyPage() {
  return <DailyChallengeView />;
}
