// src/components/nav/DataSaverSettings.tsx
// Settings row for Data Saver (uses phone's built-in voice and lighter motion
// to keep mobile data usage minimal).
"use client";

import { setDataSaverPreference, useDataSaverActive } from "@/lib/data-saver";

export function DataSaverSettings() {
  const dataSaver = useDataSaverActive();

  return (
    <div className="border-t border-line pt-2 flex items-center justify-between gap-3">
      <div className="flex flex-col">
        <span className="font-display font-extrabold text-xs text-ink">Data Saver</span>
        <span className="text-[11px] text-ink/65">
          {dataSaver ? "Phone voice, fewer animations" : "Recorded voices on"}
        </span>
      </div>
      <button
        type="button"
        aria-pressed={dataSaver}
        aria-label={`Data Saver: ${dataSaver ? "On" : "Off"}`}
        data-testid="data-saver-toggle"
        onClick={() => setDataSaverPreference(dataSaver ? "off" : "on")}
        className={`min-h-[42px] min-w-[74px] rounded-xl border-2 border-b-4 px-3 py-1.5 font-display font-extrabold text-xs cursor-pointer ${
          dataSaver
            ? "border-leaf-lip bg-leaf text-chalk"
            : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/25"
        }`}
      >
        {dataSaver ? "On" : "Off"}
      </button>
    </div>
  );
}
