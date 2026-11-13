import { MarketQuadraticsModule } from "@/components/modules/mathematics/market-quadratics/MarketQuadraticsModule";
import {
  DEFAULT_CURRENCY_SYMBOL,
  DEFAULT_SYLLABUS_LABEL,
} from "@/components/modules/mathematics/market-quadratics/market.presets";

export default function HomePage() {
  return (
    <main className="flex-1 w-full">
      <MarketQuadraticsModule
        currencySymbol={DEFAULT_CURRENCY_SYMBOL}
        curriculumRef={DEFAULT_SYLLABUS_LABEL}
      />
    </main>
  );
}
