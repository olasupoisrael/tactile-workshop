// src/app/market/page.tsx
import type { Metadata } from "next";
import { AdaptiveWorldSession } from "@/components/session/AdaptiveWorldSession";

export const metadata: Metadata = {
  title: "Market Stall — Naira Change, Fractions, Profit & Indices",
  description:
    "Master Naira notes and change, fractions, percentages, profit and loss, VAT, indices, and surds with Mama Ngozi across NERDC P1–SSS.",
  alternates: { canonical: "/market" },
};

export default function MarketPage() {
  return <AdaptiveWorldSession worldId="market" />;
}
