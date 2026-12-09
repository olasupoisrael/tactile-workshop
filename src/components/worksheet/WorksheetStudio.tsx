// src/components/worksheet/WorksheetStudio.tsx
// Printable Nigerian Maths Worksheet & Teacher Answer Key generator:
// pick any class band (P1-3 to SSS Further Maths), world or Mixed Revision,
// question count (5/10/15), and print or save as PDF offline with zero logins.
"use client";

import { useId, useMemo, useState } from "react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { VisualDiagram } from "@/components/manipulatives/VisualDiagram";
import { MathText } from "@/components/math/MathText";
import { AppShell } from "@/components/nav/AppShell";
import { TeacherHubTabs } from "@/components/nav/HubTabs";
import { APP_NAME } from "@/config/brand";
import { trackLearningEvent } from "@/lib/analytics";
import { CURRICULUM_WORLDS, WORLD_META_MAP } from "@/lib/curriculum";
import {
  CLASS_BANDS,
  CLASS_BAND_META,
  formatSecondaryFocusLabel,
  useProgress,
  type ClassBand,
  type SecondaryFocus,
} from "@/lib/progress-storage";
import { useRegionPackId } from "@/lib/region-packs";
import { useRolePrefs } from "@/lib/role-prefs";
import {
  WORKSHEET_COUNTS,
  describeManipulativeForPrint,
  generateWorksheetItems,
  type WorksheetCount,
  type WorksheetWorldChoice,
} from "@/lib/worksheet-generator";

export function WorksheetStudio() {
  const regionId = useRegionPackId();
  const rolePrefs = useRolePrefs();
  const progress = useProgress();
  const [bandOverride, setBandOverride] = useState<ClassBand | null>(null);
  const [focusOverride, setFocusOverride] = useState<SecondaryFocus | null>(null);
  const band = bandOverride ?? progress.classBand;
  const secondaryFocus: SecondaryFocus = focusOverride ?? progress.secondaryFocus;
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
    <AppShell active="worksheet">
      <div className="mx-auto max-w-5xl w-full px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-5 print:max-w-none print:p-0">
        {rolePrefs.role === "teacher" && <TeacherHubTabs active="worksheet" />}

        {/* Controls Panel (hidden on print) */}
        <section
          aria-label="Worksheet builder settings"
          data-testid="worksheet-controls"
          className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-5 flex flex-col gap-4 print:hidden"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-block rounded-full bg-danfo/30 border border-danfo-lip text-ink px-2.5 py-0.5 text-xs font-extrabold">
                Teachers &amp; Parents · 100% Offline PDF / Print
              </span>
              <h1 className="font-display font-black text-lg sm:text-xl mt-1">
                Generate a Test Sheet + Teacher Answer Key
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="worksheet-shuffle-btn"
                onClick={() => setSeed((prev) => ((prev * 1103 + 7919) % 89_000) + 1000)}
                className="min-h-[44px] rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft text-ink px-4 py-2 font-display font-extrabold text-xs sm:text-sm cursor-pointer hover:bg-danfo/25"
              >
                New Question Set (Set {seed})
              </button>
              <button
                type="button"
                data-testid="worksheet-print-btn"
                onClick={handlePrint}
                className="min-h-[44px] rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-5 py-2 font-display font-extrabold text-sm cursor-pointer hover:bg-ink hover:text-danfo"
              >
                Print / Save PDF
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Class Band */}
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-extrabold text-ink/75">
                Class Level
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {CLASS_BANDS.map((b) => (
                  <button
                    key={b}
                    type="button"
                    aria-pressed={band === b}
                    data-testid={`worksheet-band-${b}`}
                    onClick={() => setBandOverride(b)}
                    className={`min-h-[40px] rounded-xl border-2 font-display font-extrabold text-xs cursor-pointer ${band === b
                      ? "border-adire-lip bg-adire text-chalk"
                      : "border-line bg-surface-soft text-ink hover:bg-danfo/25"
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
                className="text-xs font-extrabold text-ink/75"
              >
                Maths World
              </label>
              <select
                id={worldSelectId}
                name="worksheetWorld"
                value={worldChoice}
                onChange={(e) => setWorldChoice(e.target.value as WorksheetWorldChoice)}
                className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface-soft text-ink px-3 py-2 text-xs font-bold"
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
                  {(["core", "further", "all"] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      aria-pressed={secondaryFocus === f}
                      data-testid={`worksheet-focus-${f}`}
                      onClick={() => setFocusOverride(f)}
                      className={`flex-1 min-h-[36px] rounded-lg border font-display font-extrabold text-[11px] cursor-pointer ${secondaryFocus === f
                        ? "border-ink-lip bg-ink text-danfo"
                        : "border-line bg-surface-soft text-ink"
                        }`}
                    >
                      {formatSecondaryFocusLabel(f)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Question Count & Answer Key */}
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-extrabold text-ink/75">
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
                    className={`flex-1 min-h-[44px] rounded-xl border-2 font-display font-extrabold text-xs cursor-pointer ${count === n
                      ? "border-danfo-lip bg-danfo text-ink"
                      : "border-line bg-surface-soft text-ink hover:bg-danfo/25"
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
                  className={`min-h-[38px] rounded-xl border-2 px-2.5 py-1 text-xs font-extrabold cursor-pointer ${includeAnswerKey
                    ? "border-leaf-lip bg-leaf text-chalk"
                    : "border-line bg-surface-soft text-ink"
                    }`}
                >
                  Answer Key: {includeAnswerKey ? "On" : "Off"}
                </button>
                {includeAnswerKey && (
                  <button
                    type="button"
                    aria-pressed={showWorkingInKey}
                    onClick={() => setShowWorkingInKey((v) => !v)}
                    className={`min-h-[38px] rounded-xl border-2 px-2.5 py-1 text-xs font-extrabold cursor-pointer ${showWorkingInKey
                      ? "border-adire-lip bg-adire text-chalk"
                      : "border-line bg-surface-soft text-ink"
                      }`}
                  >
                    Steps: {showWorkingInKey ? "On" : "Off"}
                  </button>
                )}
              </div>
            </div>

            {/* School & Sheet Header */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={schoolInputId}
                className="text-xs font-extrabold text-ink/75"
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
                className="min-h-[40px] rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-1.5 text-xs font-bold"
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
                className="min-h-[40px] rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-1.5 text-xs font-bold"
              />
            </div>
          </div>
        </section>

        {/* Printable Student Worksheet Paper */}
        <article
          data-testid="worksheet-paper"
          className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-5 sm:p-8 flex flex-col gap-5 print:border-none print:rounded-none print:p-0"
        >
          {/* Branded Paper Masthead */}
          <div className="border-b-2 border-ink pb-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <BrandLogo size={42} variant="dark" className="shrink-0" />
                <div>
                  <p className="text-xs font-bold text-ink/70">
                    {schoolName.trim() || `${APP_NAME} · Nigerian Maths Worksheet`}
                  </p>
                  <h2 className="font-display font-black text-xl sm:text-2xl leading-tight">
                    {worksheetTitle.trim() || "Class Maths Practice Sheet"}
                  </h2>
                </div>
              </div>
              <div className="text-left sm:text-right font-mono text-xs font-bold">
                <p>{CLASS_BAND_META[band].track.en}</p>
                <p className="text-ink/70">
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
          <ol className="flex flex-col gap-4">
            {items.map((item) => {
              const printNote = describeManipulativeForPrint(item.problem);
              return (
                <li
                  key={`${item.number}-${item.problem.instanceId}`}
                  data-testid={`worksheet-q-${item.number}`}
                  className="rounded-2xl border-2 border-line p-4 flex flex-col gap-2.5 break-inside-avoid print:border-ink/35"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display font-extrabold text-xs text-adire">
                      Question {item.number} · {item.problem.topicLabel.en}
                    </span>
                    <span className="text-[11px] font-bold text-ink/60">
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
                          className="rounded-xl border border-line-strong bg-surface-soft px-3 py-2 text-xs sm:text-sm font-bold flex items-center gap-2 print:border-ink/40"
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
                      <div className="h-14 rounded-xl border-2 border-dashed border-line-strong px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-ink/55 flex items-end justify-between print:border-ink/35">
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
              className="mt-4 pt-5 border-t-2 border-ink flex flex-col gap-3 break-before-page"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BrandLogo size={26} variant="dark" className="shrink-0" />
                  <h3 className="font-display font-black text-lg sm:text-xl">
                    Teacher Answer Key · Set {seed}
                  </h3>
                </div>
                <span className="rounded-full bg-danfo text-ink px-3 py-0.5 text-xs font-extrabold">
                  Keep separate from student copy
                </span>
              </div>

              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {items.map((item) => (
                  <li
                    key={`ans-${item.number}`}
                    className="rounded-2xl border border-line bg-surface-soft p-3 flex flex-col gap-1 break-inside-avoid print:border-ink/35"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-extrabold text-xs">
                        Q{item.number} · {item.problem.topicLabel.en}
                      </span>
                      <span className="rounded-lg bg-leaf text-chalk px-2 py-0.5 font-mono text-xs font-bold">
                        <MathText text={item.problem.displayAnswer} />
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
    </AppShell>
  );
}
