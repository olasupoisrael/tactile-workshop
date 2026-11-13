"use client";

import type { QuadraticCoeffs } from "@/lib/math/quadratic";

interface FormulaPlateProps {
  coeffs: QuadraticCoeffs;
  testId?: string;
}

function formatCoeffA(a: number): string {
  return Number.isInteger(a) ? String(a) : a.toFixed(2);
}

/**
 * Formats P(x) = -a*x^2 + b*x - c with clean industrial typography.
 * For Tomatoes default (a=5, b=77.647, c=231.765), outputs:
 * "P(x) = −5x² + 77.65x − 231.76"
 */
export function formatQuadraticEquation(coeffs: QuadraticCoeffs): string {
  const aStr = formatCoeffA(coeffs.a);
  const bStr = Math.abs(coeffs.b).toFixed(2);
  const cStr = Math.abs(coeffs.c).toFixed(2);
  const bSign = coeffs.b >= 0 ? "+" : "−";
  const cSign = coeffs.c >= 0 ? "−" : "+";
  return `P(x) = −${aStr}x² ${bSign} ${bStr}x ${cSign} ${cStr}`;
}

export function FormulaPlate({
  coeffs,
  testId = "formula-plate",
}: FormulaPlateProps) {
  const equationString = formatQuadraticEquation(coeffs);

  return (
    <div
      data-testid={testId}
      data-equation={equationString}
      className="p-3 bg-cast-iron text-paper border-2 border-brass/70 rounded-panel space-y-2"
    >
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-brass">
        <span>STANDARD QUADRATIC FORM</span>
        <span>P(x) = −ax² + bx − c</span>
      </div>

      <div
        data-testid={`${testId}-equation`}
        className="font-mono text-sm sm:text-base font-bold tracking-tight text-paper tabular-nums py-1 px-2 bg-blueprint border border-paper/20 rounded-panel"
      >
        {equationString}
      </div>

      <div className="grid grid-cols-3 gap-1.5 font-mono text-[10px] tabular-nums">
        <div className="p-1.5 bg-paper/10 rounded-panel border border-paper/15">
          <div className="text-paper/70">a (Demand k)</div>
          <div className="font-bold text-paper">{formatCoeffA(coeffs.a)}</div>
        </div>
        <div className="p-1.5 bg-laterite/20 rounded-panel border border-laterite/50">
          <div className="text-brass">b (Spoilage s)</div>
          <div className="font-bold text-paper">{coeffs.b.toFixed(2)}</div>
        </div>
        <div className="p-1.5 bg-brass/20 rounded-panel border border-brass/50">
          <div className="text-brass">c (s &amp; Trans T)</div>
          <div className="font-bold text-paper">{coeffs.c.toFixed(2)}</div>
        </div>
      </div>
    </div>
  );
}
