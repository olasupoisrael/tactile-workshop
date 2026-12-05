// src/components/nav/DataSaverSettings.tsx
// Settings rows for Data Saver and the one-tap offline download, with the
// download size shown up front so parents know what it costs.
"use client";

import { useState } from "react";
import {
  APP_SHELL_BYTES,
  VOICE_PACK_BYTES,
  downloadOfflinePack,
  formatMegabytes,
  readOfflinePackDate,
  setDataSaverPreference,
  useDataSaverActive,
} from "@/lib/data-saver";

export function DataSaverSettings() {
  const dataSaver = useDataSaverActive();
  const [status, setStatus] = useState<"idle" | "working" | "done" | "partial" | "error">("idle");
  const [savedAt, setSavedAt] = useState<string | null>(() => readOfflinePackDate());

  const includeVoices = !dataSaver;
  const packBytes = APP_SHELL_BYTES + (includeVoices ? VOICE_PACK_BYTES : 0);

  async function handleDownload() {
    setStatus("working");
    try {
      const result = await downloadOfflinePack(includeVoices);
      setStatus(result.ok ? "done" : result.stored > 0 ? "partial" : "error");
      setSavedAt(readOfflinePackDate());
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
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

      <div className="border-t border-line pt-2 flex flex-col gap-1.5">
        <button
          type="button"
          data-testid="offline-pack-btn"
          disabled={status === "working"}
          onClick={handleDownload}
          className="min-h-[42px] rounded-xl border-2 border-adire-lip border-b-4 bg-surface-soft text-ink px-3 py-1.5 font-display font-extrabold text-xs cursor-pointer hover:bg-adire hover:text-chalk disabled:opacity-60"
        >
          {status === "working"
            ? "Downloading…"
            : `Download for offline (about ${formatMegabytes(packBytes)})`}
        </button>
        <span className="text-[11px] text-ink/65" data-testid="offline-pack-status">
          {status === "done"
            ? "Saved. Every world works without data now."
            : status === "partial"
              ? "Some files could not download. Try again on Wi-Fi."
              : status === "error"
                ? "Download failed. Check your connection and try again."
                : savedAt
                  ? `Last saved ${savedAt.slice(0, 10)}.`
                  : "Best done once on Wi-Fi."}
        </span>
      </div>
    </>
  );
}
