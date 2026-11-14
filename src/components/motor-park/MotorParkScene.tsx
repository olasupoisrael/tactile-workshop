// src/components/motor-park/MotorParkScene.tsx
// Gate 3 placeholder screen: "Motor Park: guess the distance".
// Pairs Conductor Seyi with the pupil's device-saved avatar.
"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Avatar } from "@/components/avatar/Avatar";
import {
  MOTOR_PARK_TRIP,
  SEYI_LINES,
  clampGuessKm,
  evaluateDistanceGuess,
  type GuessOutcome,
} from "@/app/motor-park/motor-park.data";
import { SPRINGS } from "@/config/motion";
import { usePupilPerson } from "@/lib/pupil-storage";

export function MotorParkScene({ isDev = false }: { isDev?: boolean }) {
  const pupil = usePupilPerson();
  const [guessKm, setGuessKm] = useState<number>(MOTOR_PARK_TRIP.initialGuessKm);
  const [outcome, setOutcome] = useState<GuessOutcome | null>(null);

  const seyiPose = outcome?.seyiPose ?? "idle";
  const seyiMood = outcome?.seyiMood ?? "neutral";
  const pupilPose = outcome?.pupilPose ?? "idle";
  const pupilMood = outcome?.pupilMood ?? "neutral";

  const speechLine = outcome ? outcome.seyiLine : SEYI_LINES.start;
  const speechTone =
    outcome?.status === "right"
      ? "bg-chalk text-ink border-t-8 border-t-leaf"
      : outcome?.status === "wrong"
        ? "bg-chalk text-ink border-l-8 border-l-laterite"
        : "bg-danfo text-ink";

  function stepGuess(delta: number) {
    setGuessKm((prev) => clampGuessKm(prev + delta));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setOutcome(evaluateDistanceGuess(guessKm));
  }

  function handleReset() {
    setGuessKm(MOTOR_PARK_TRIP.initialGuessKm);
    setOutcome(null);
  }

  return (
    <main className="min-h-screen bg-chalk text-ink flex flex-col">
      {/* Danfo Header Banner */}
      <header className="border-b-2 border-ink bg-danfo">
        <div className="mx-auto max-w-5xl px-3 py-2.5 sm:px-6 sm:py-4 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <div>
            <p className="font-mono text-[11px] sm:text-xs font-bold uppercase tracking-wider">
              MOTOR PARK // PLACEHOLDER
            </p>
            <h1 className="font-display text-xl sm:text-3xl tracking-tight">
              Motor Park: guess the distance
            </h1>
          </div>

          <nav aria-label="Scene navigation" className="flex flex-wrap items-center gap-2">
            <Link
              href="/pupil"
              className="border-2 border-ink bg-chalk text-ink px-2.5 py-1 sm:px-3 sm:py-1.5 font-mono text-xs font-bold uppercase hover:bg-ink hover:text-danfo"
            >
              Edit pupil
            </Link>
            <Link
              href="/"
              className="border-2 border-ink bg-chalk text-ink px-2.5 py-1 sm:px-3 sm:py-1.5 font-mono text-xs font-bold uppercase hover:bg-ink hover:text-danfo"
            >
              Home
            </Link>
            {isDev && (
              <Link
                href="/dev/parts"
                className="border-2 border-ink bg-ink text-danfo px-2.5 py-1 sm:px-3 sm:py-1.5 font-mono text-xs font-bold uppercase hover:bg-adire hover:text-chalk"
              >
                /dev/parts
              </Link>
            )}
          </nav>
        </div>
        <div className="h-2 bg-ink" />
        <div className="h-1 bg-danfo" />
        <div className="h-1 bg-ink" />
      </header>

      {/* Main Content */}
      <div className="mx-auto w-full max-w-5xl p-3 sm:p-6 grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-3 sm:gap-6 items-start">
        {/* Stage Column */}
        <section
          aria-label="Motor park stage"
          className="border-2 border-ink bg-chalk flex flex-col"
        >
          {/* Route Strip */}
          <div className="bg-adire text-chalk border-b-2 border-ink px-3 py-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-display text-sm sm:text-base tracking-wide">
                {MOTOR_PARK_TRIP.origin} to {MOTOR_PARK_TRIP.destination}
              </span>
              {isDev && (
                <span className="border border-danfo text-danfo px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase">
                  UNVERIFIED
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 font-mono text-xs font-bold">
              <span>
                Fare: NGN {MOTOR_PARK_TRIP.fareNaira}
              </span>
              {isDev && (
                <span className="bg-danfo text-ink px-1.5 py-0.5 text-[10px] uppercase">
                  TODO(verify)
                </span>
              )}
            </div>
          </div>

          {/* Seyi's Speech Bubble */}
          <div className="p-2.5 sm:p-5 pb-0">
            <motion.div
              key={`${outcome?.status ?? "start"}-${outcome?.guessKm ?? 0}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={SPRINGS.panel}
              data-testid="seyi-speech"
              className={`border-2 border-ink p-2.5 sm:p-4 max-w-md ${speechTone}`}
            >
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider mb-0.5 sm:mb-1">
                Conductor Seyi
              </p>
              <p className="font-display text-sm sm:text-lg leading-snug">
                {speechLine}
              </p>
              {outcome?.hintLine && (
                <p className="text-sm font-bold mt-1">{outcome.hintLine}</p>
              )}
            </motion.div>
          </div>

          {/* Two Characters Standing Together */}
          <div
            data-testid="motor-park-cast"
            className="flex items-end justify-around gap-2 sm:gap-6 px-3 sm:px-6 pt-2 pb-1.5 sm:pt-4 sm:pb-2"
          >
            <div className="flex flex-col items-center gap-1">
              <Avatar
                who="conductor-seyi"
                pose={seyiPose}
                mood={seyiMood}
                height={240}
                className="h-[152px] w-auto sm:h-[240px]"
              />
              <span className="border-2 border-ink bg-danfo text-ink px-2 py-0.5 font-mono text-[11px] font-bold uppercase">
                Seyi
              </span>
            </div>

            <div className="flex flex-col items-center gap-1">
              <Avatar
                person={pupil}
                pose={pupilPose}
                mood={pupilMood}
                height={240}
                className="h-[152px] w-auto sm:h-[240px]"
              />
              <span className="border-2 border-ink bg-chalk text-ink px-2 py-0.5 font-mono text-[11px] font-bold uppercase max-w-[140px] truncate">
                {pupil.name}
              </span>
            </div>
          </div>

          {/* Curb / Danfo Road Strip */}
          <div className="h-3 bg-ink" />
          <div className="h-1.5 bg-danfo border-t border-ink" />
        </section>

        {/* Controls / Question Column */}
        <section
          aria-label="Distance guess controls"
          className="border-2 border-ink bg-chalk p-3 sm:p-5 flex flex-col gap-3 sm:gap-5"
        >
          <div>
            <p className="font-mono text-xs font-bold uppercase text-adire">
              Step 1 · Estimate
            </p>
            {/* TODO(voice): confirm question wording */}
            <h2 className="font-display text-lg sm:text-2xl mt-0.5 sm:mt-1">
              {SEYI_LINES.question}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:gap-4">
            {/* Stepper Control */}
            <div className="flex items-stretch border-2 border-ink">
              <button
                type="button"
                aria-label="Decrease distance by 1 km"
                onClick={() => stepGuess(-MOTOR_PARK_TRIP.stepKm)}
                disabled={guessKm <= MOTOR_PARK_TRIP.minKm}
                className="w-12 sm:w-14 min-h-12 sm:min-h-14 border-r-2 border-ink bg-chalk text-ink font-display text-2xl cursor-pointer hover:bg-danfo disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
              >
                -
              </button>

              <div className="flex-1 bg-danfo text-ink px-4 py-2 sm:py-3 flex items-baseline justify-center gap-2">
                <span
                  data-testid="guess-km"
                  className="font-display text-3xl sm:text-4xl leading-none"
                >
                  {guessKm}
                </span>
                <span className="font-mono text-sm font-bold uppercase">km</span>
              </div>

              <button
                type="button"
                aria-label="Increase distance by 1 km"
                onClick={() => stepGuess(MOTOR_PARK_TRIP.stepKm)}
                disabled={guessKm >= MOTOR_PARK_TRIP.maxKm}
                className="w-12 sm:w-14 min-h-12 sm:min-h-14 border-l-2 border-ink bg-chalk text-ink font-display text-2xl cursor-pointer hover:bg-danfo disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
              >
                +
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <button
                type="submit"
                className="flex-1 min-w-[160px] border-2 border-ink bg-ink text-danfo px-5 py-2.5 sm:py-3 font-display text-base cursor-pointer hover:bg-adire hover:text-chalk focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
              >
                Check answer
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="border-2 border-ink bg-chalk text-ink px-4 py-2.5 sm:py-3 font-mono text-xs font-bold uppercase cursor-pointer hover:bg-danfo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
              >
                Reset
              </button>
            </div>
          </form>

          {/* Result / Signature Panel */}
          <motion.div
            key={outcome ? `${outcome.status}-${outcome.guessKm}` : "idle"}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={SPRINGS.panel}
            data-testid="result-panel"
            aria-live="polite"
            className={`border-2 border-ink p-3 sm:p-4 ${
              outcome?.status === "right"
                ? "bg-chalk text-ink border-t-8 border-t-leaf"
                : outcome?.status === "wrong"
                  ? "bg-chalk text-ink border-l-8 border-l-laterite"
                  : "bg-chalk text-ink"
            }`}
          >
            {outcome?.status === "right" ? (
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-base">
                    {MOTOR_PARK_TRIP.origin} to {MOTOR_PARK_TRIP.destination}:{" "}
                    {MOTOR_PARK_TRIP.distanceKm} km
                  </span>
                  {isDev && (
                    <span className="border-2 border-leaf bg-chalk text-ink px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase">
                      UNVERIFIED
                    </span>
                  )}
                </div>
                <p className="text-sm font-bold">{SEYI_LINES.signature}</p>
              </div>
            ) : outcome?.status === "wrong" ? (
              <div className="flex flex-col gap-1">
                <p className="font-display text-base">{outcome.seyiLine}</p>
                {outcome.hintLine && <p className="text-sm font-bold">{outcome.hintLine}</p>}
              </div>
            ) : (
              <p className="text-sm font-bold">{SEYI_LINES.signature}</p>
            )}
          </motion.div>
        </section>
      </div>
    </main>
  );
}
