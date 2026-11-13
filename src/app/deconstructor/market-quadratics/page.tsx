import type { Metadata } from "next";
import { MarketQuadraticsModule } from "@/components/modules/mathematics/market-quadratics/MarketQuadraticsModule";
import {
  DEFAULT_CURRENCY_SYMBOL,
  DEFAULT_SYLLABUS_LABEL,
} from "@/components/modules/mathematics/market-quadratics/market.presets";

export const metadata: Metadata = {
  title:
    "The Local Street Market — Quadratic Profit & Optimization Deconstructor",
  description:
    "Interactive secondary school mathematics sandbox bridging quadratic functions, break-even roots, and vertex optimization with pricing perishable produce in a local street market.",
};

export default function MarketQuadraticsPage() {
  return (
    <main className="flex-1 w-full">
      <MarketQuadraticsModule
        currencySymbol={DEFAULT_CURRENCY_SYMBOL}
        curriculumRef={DEFAULT_SYLLABUS_LABEL}
      />
    </main>
  );
}
