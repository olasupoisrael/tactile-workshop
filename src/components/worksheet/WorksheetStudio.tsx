// src/components/worksheet/WorksheetStudio.tsx
// Printable Nigerian Maths Worksheet & Teacher Answer Key generator:
// pick any class band (P1-3 to SSS Further Maths), world or Mixed Revision,
// question count (5/10/15), and print or save as PDF offline with zero logins.
"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { VisualDiagram } from "@/components/manipulatives/VisualDiagram";
import { MathText } from "@/components/math/MathText";
import { SettingsMenu } from "@/components/nav/SettingsMenu";
import { APP_NAME } from "@/config/brand";
import { trackLearningEvent } from "@/lib/analytics";
import { CURRICULUM_WORLDS, WORLD_META_MAP } from "@/lib/curriculum";
import {
  CLASS_BANDS,
  CLASS_BAND_META,
  type ClassBand,
  type SecondaryFocus,
} from "@/lib/progress-storage";
import { useRegionPackId } from "@/lib/region-packs";
import {
  WORKSHEET_COUNTS,
  describeManipulativeForPrint,
  generateWorksheetItems,
  type WorksheetCount,
  type WorksheetWorldChoice,
} from "@/lib/worksheet-generator";

export function WorksheetStudio() {
  const regionId = useRegionPackId();
  const [band, setBand] = useState<ClassBand>("p4_6");
  const [secondaryFocus, setSecondaryFocus] = useState<SecondaryFocus>("all");
  const [worldChoice, setWorldChoice] = useState<WorksheetWorldChoice>("mixed");
  const [count, setCount] = useState<WorksheetCount>(10);
  const [seed, setSeed] = useState<number>(2026);
  const [schoolName, setSchoolName] = useState<string>("");
  const [worksheetTitle, setWorksheetTitle] = useState<string>("Class Maths Practice Sheet");
  const [includeAnswerKey, setIncludeAnswerKey] = useState<boolean>(true);
  const [showWorkingInKey, setShowWorkingInKey] = useState<boolean>(true);

  const schoolInputId = useId();
  const titleInputId = useId();
  const worldSelectId = useId();

  const items = useMemo(
    () =>
      generateWorksheetItems(
        {
          worldChoice,
          band,
          secondaryFocus,
          count,
          seed,
          schoolName,
          worksheetTitle,
        },
        regionId,
      ),
    [band, count, regionId, schoolName, secondaryFocus, seed, worksheetTitle, worldChoice],
  );

  const worldLabel =
    worldChoice === "mixed" ? "Mixed Revision (All Worlds)" : WORLD_META_MAP[worldChoice].title.en;

  function handlePrint() {
    trackLearningEvent("worksheet_printed", {
      world: worldChoice,
      band,
      count,
      with_answers: includeAnswerKey,
    });
    if (typeof window !== "undefined") {
      window.print();
    }
  }

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-chalk text-ink flex flex-col">
      {/* Screen Header (hidden on print) */}
      <header className="border-b-4 border-ink bg-adire text-chalk print:hidden">
        <div className="mx-auto max-w-5xl px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          <Link
            href="/"
            className="min-h-[44px] rounded-xl border-2 border-chalk/50 bg-ink/40 text-chalk px-3 py-1.5 font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5 hover:bg-danfo hover:text-ink"
          >
            <span aria-hidden="true">&larr;</span> Map
          </Link>
          <div className="flex items-center gap-2 min-w-0">
            <BrandLogo size={28} variant="danfo" className="shrink-0" />
            <h1 className="font-display text-base sm:text-xl tracking-tight truncate">
              Printable Maths Worksheets
            </h1>
          </div>
          <SettingsMenu tone="dark" />
        </div>
      </header>

      <div className="mx-auto max-w-5xl w-full px-3 sm:px-6 py-5 flex flex-col gap-5 print:max-w-none print:p-0">
        {/* Controls Panel (hidden on print) */}
        <section
          aria-label="Worksheet builder settings"
          data-testid="worksheet-controls"
          className="rounded-2xl border-2 border-ink border-b-4 bg-chalk p-4 sm:p-5 flex flex-col gap-4 print:hidden"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-block rounded-full border-2 border-ink bg-danfo text-ink px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase">
                Teachers &amp; Parents · 100% Offline PDF / Print
              </span>
              <h2 className="font-display text-lg sm:text-xl mt-1">
                Generate a Test Sheet + Teacher Answer Key
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="worksheet-shuffle-btn"
                onClick={() => setSeed((prev) => ((prev * 1103 + 7919) % 89_000) + 1000)}
                className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-chalk text-ink px-3.5 py-2 font-mono text-xs font-bold uppercase cursor-pointer hover:bg-danfo"
              >
                New Question Set (Set {seed})
              </button>
              <button
                type="button"
                data-testid="worksheet-print-btn"
                onClick={handlePrint}
                className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-leaf text-chalk px-5 py-2 font-display text-sm uppercase cursor-pointer hover:bg-ink hover:text-danfo"
              >
                Print / Save PDF
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Class Band */}
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] font-bold uppercase text-ink/75">
                Class Level
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {CLASS_BANDS.map((b) => (
                  <button
                    key={b}
                    type="button"
                    aria-pressed={band === b}
                    data-testid={`worksheet-band-${b}`}
                    onClick={() => setBand(b)}
                    className={`min-h-[40px] rounded-xl border-2 border-ink font-mono text-xs font-bold cursor-pointer ${
                      band === b ? "bg-adire text-chalk" : "bg-chalk text-ink hover:bg-danfo/30"
                    }`}
                  >
                    {CLASS_BAND_META[b].short}
                  </button>
                ))}
              </div>
            </div>

            {/* World / Topic Scope */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={worldSelectId}
                className="font-mono text-[11px] font-bold uppercase text-ink/75"
              >
                Maths World
              </label>
              <select
                id={worldSelectId}
                name="worksheetWorld"
                value={worldChoice}
                onChange={(e) => setWorldChoice(e.target.value as WorksheetWorldChoice)}
                className="min-h-[44px] rounded-xl border-2 border-ink bg-chalk text-ink px-3 py-2 font-mono text-xs font-bold"
              >
                <option value="mixed">Mixed Revision (All 8 Worlds)</option>
                {CURRICULUM_WORLDS.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.title.en}
                  </option>
                ))}
              </select>

              {band === "sss" && (
                <div className="flex gap-1 pt-1">
                  {(["all", "core", "further"] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      aria-pressed={secondaryFocus === f}
                      onClick={() => setSecondaryFocus(f)}
                      className={`flex-1 min-h-[36px] rounded-lg border-2 border-ink font-mono text-[10px] font-bold uppercase cursor-pointer ${
                        secondaryFocus === f ? "bg-ink text-danfo" : "bg-chalk text-ink"
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Question Count & Answer Key */}
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] font-bold uppercase text-ink/75">
                Questions &amp; Key
              </span>
              <div className="flex gap-1.5">
                {WORKSHEET_COUNTS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={count === n}
                    data-testid={`worksheet-count-${n}`}
                    onClick={() => setCount(n)}
                    className={`flex-1 min-h-[44px] rounded-xl border-2 border-ink font-mono text-xs font-bold cursor-pointer ${
                      count === n ? "bg-danfo text-ink" : "bg-chalk text-ink hover:bg-danfo/30"
                    }`}
                  >
                    {n} Qs
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  aria-pressed={includeAnswerKey}
                  data-testid="worksheet-answer-key-toggle"
                  onClick={() => setIncludeAnswerKey((v) => !v)}
                  className={`min-h-[38px] rounded-lg border-2 border-ink px-2.5 py-1 font-mono text-[11px] font-bold uppercase cursor-pointer ${
                    includeAnswerKey ? "bg-leaf text-chalk" : "bg-chalk text-ink"
                  }`}
                >
                  Answer Key: {includeAnswerKey ? "On" : "Off"}
                </button>
                {includeAnswerKey && (
                  <button
                    type="button"
                    aria-pressed={showWorkingInKey}
                    onClick={() => setShowWorkingInKey((v) => !v)}
                    className={`min-h-[38px] rounded-lg border-2 border-ink px-2.5 py-1 font-mono text-[11px] font-bold uppercase cursor-pointer ${
                      showWorkingInKey ? "bg-adire text-chalk" : "bg-chalk text-ink"
                    }`}
                  >
                    Steps: {showWorkingInKey ? "On" : "Off"}
                  </button>
                )}
              </div>
            </div>

            {/* School & Sheet Title */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={schoolInputId}
                className="font-mono text-[11px] font-bold uppercase text-ink/75"
              >
                School &amp; Sheet Header
              </label>
              <input
                id={schoolInputId}
                name="schoolName"
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="School name (optional)"
                maxLength={60}
                className="min-h-[40px] rounded-xl border-2 border-ink bg-chalk px-3 py-1.5 text-xs font-bold"
              />
              <label htmlFor={titleInputId} className="sr-only">
                Worksheet title
              </label>
              <input
                id={titleInputId}
                name="worksheetTitle"
                type="text"
                value={worksheetTitle}
                onChange={(e) => setWorksheetTitle(e.target.value)}
                placeholder="Worksheet title"
                maxLength={60}
                className="min-h-[40px] rounded-xl border-2 border-ink bg-chalk px-3 py-1.5 text-xs font-bold"
              />
            </div>
          </div>
        </section>

        {/* Printable Student Worksheet Paper */}
        <article
          data-testid="worksheet-paper"
          className="rounded-2xl border-2 border-ink border-b-4 bg-chalk p-5 sm:p-8 flex flex-col gap-5 print:border-none print:rounded-none print:p-0"
        >
          {/* Branded Paper Masthead */}
          <div className="border-b-4 border-ink pb-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <BrandLogo size={42} variant="dark" className="shrink-0" />
                <div>
                  <p className="font-mono text-xs font-bold uppercase text-ink/75">
                    {schoolName.trim() || `${APP_NAME} · Nigerian Maths Worksheet`}
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl leading-tight">
                    {worksheetTitle.trim() || "Class Maths Practice Sheet"}
                  </h2>
                </div>
              </div>
              <div className="text-right font-mono text-xs font-bold uppercase">
                <p>{CLASS_BAND_META[band].track.en}</p>
                <p className="text-ink/75">
                  {worldLabel} · Set {seed}
                </p>
              </div>
            </div>

            {/* Student Name / Class / Date / Score fill lines */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 font-mono text-xs font-bold">
              <div className="border-b-2 border-ink pb-1">Name:</div>
              <div className="border-b-2 border-ink pb-1">Class:</div>
              <div className="border-b-2 border-ink pb-1">Date:</div>
              <div className="border-b-2 border-ink pb-1">Score: ____ / {items.length}</div>
            </div>
          </div>

          {/* Numbered Questions */}
          <ol className="flex flex-col gap-5">
            {items.map((item) => {
              const printNote = describeManipulativeForPrint(item.problem);
              return (
                <li
                  key={`${item.number}-${item.problem.instanceId}`}
                  data-testid={`worksheet-q-${item.number}`}
                  className="rounded-xl border-2 border-ink/25 p-4 flex flex-col gap-2.5 break-inside-avoid"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold uppercase text-adire">
                      Question {item.number} · {item.problem.topicLabel.en}
                    </span>
                    <span className="font-mono text-[10px] font-bold uppercase text-ink/65">
                      {item.worldTitle}
                    </span>
                  </div>

                  <p className="text-sm sm:text-base font-bold leading-relaxed">
                    <MathText text={item.problem.prompt.en} />
                  </p>

                  {item.problem.diagram && (
                    <div className="max-w-lg">
                      <VisualDiagram diagram={item.problem.diagram} lang="en" />
                    </div>
                  )}

                  {item.problem.interaction.kind === "choice" ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {item.problem.interaction.options.map((opt, idx) => (
                        <div
                          key={opt.id}
                          className="rounded-lg border border-ink/40 px-3 py-1.5 text-xs sm:text-sm font-bold flex items-center gap-2"
                        >
                          <span className="font-mono font-bold">
                            ({String.fromCharCode(65 + idx)})
                          </span>
                          <span>
                            <MathText text={opt.text.en} />
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2 pt-1">
                      {printNote && (
                        <p className="font-mono text-[11px] font-bold text-ink/75">{printNote}</p>
                      )}
                      <div className="h-14 rounded-lg border-2 border-dashed border-ink/30 px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-ink/50 flex items-end justify-between">
                        <span>Working space</span>
                        <span>Answer: ________________</span>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>

          {/* Teacher Answer Key (starts on new printed page) */}
          {includeAnswerKey && (
            <section
              data-testid="worksheet-answer-key"
              className="mt-4 pt-5 border-t-4 border-ink flex flex-col gap-3 break-before-page"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BrandLogo size={26} variant="dark" className="shrink-0" />
                  <h3 className="font-display text-lg sm:text-xl">
                    Teacher Answer Key · Set {seed}
                  </h3>
                </div>
                <span className="rounded-full border-2 border-ink bg-danfo text-ink px-3 py-0.5 font-mono text-[11px] font-bold uppercase">
                  Keep separate from student copy
                </span>
              </div>

              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {items.map((item) => (
                  <li
                    key={`ans-${item.number}`}
                    className="rounded-xl border-2 border-ink/30 bg-danfo/15 p-3 flex flex-col gap-1 break-inside-avoid"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold uppercase">
                        Q{item.number} · {item.problem.topicLabel.en}
                      </span>
                      <span className="rounded-lg border border-ink bg-leaf text-chalk px-2 py-0.5 font-mono text-xs font-bold">
                        {item.problem.displayAnswer}
                      </span>
                    </div>
                    {showWorkingInKey && item.problem.workingSteps.en.length > 0 && (
                      <ul className="text-xs text-ink/85 flex flex-col gap-0.5 pt-1">
                        {item.problem.workingSteps.en.map((step, sIdx) => (
                          <li key={sIdx}>
                            {sIdx + 1}. <MathText text={step} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ol>
            </section>
          )}
        </article>
      </div>
    </main>
  );
}
