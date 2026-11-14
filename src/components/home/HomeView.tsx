// src/components/home/HomeView.tsx
// Learner Passport & 6-World Adaptive Curriculum Map across P1-3, P4-6, JSS & SSS.
"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Avatar } from "@/components/avatar/Avatar";
import { PEOPLE } from "@/components/avatar/people";
import { LanguageToggle } from "@/components/language/LanguageToggle";
import { MotionToggle } from "@/components/motion/MotionControls";
import { SPRINGS } from "@/config/motion";
import { CURRICULUM_WORLDS, WORLD_META_MAP } from "@/lib/curriculum";
import { useLanguage } from "@/lib/language-prefs";
import { useMotionEnabled } from "@/lib/motion-prefs";
import {
  CLASS_BANDS,
  CLASS_BAND_META,
  getRecommendedNextWorld,
  getWeakTopicsForBand,
  getWorldMasteryPct,
  setClassBand,
  useProgress,
  type WorldId,
} from "@/lib/progress-storage";
import { usePupilPerson } from "@/lib/pupil-storage";

const WORLD_STAGE_CLASS: Record<WorldId, string> = {
  "motor-park": "bg-danfo text-ink",
  market: "bg-laterite text-chalk",
  football: "bg-leaf text-chalk",
  workshop: "bg-ankara text-chalk",
  "solar-lab": "bg-adire text-chalk",
  "exam-hall": "bg-ink text-chalk",
};

export function HomeView({ isDev = false }: { isDev?: boolean }) {
  const lang = useLanguage();
  const motionEnabled = useMotionEnabled();
  const progress = useProgress();
  const pupilPerson = usePupilPerson();

  const band = progress.classBand;
  const bandMeta = CLASS_BAND_META[band];
  const recommended = getRecommendedNextWorld(progress);
  const recMeta = WORLD_META_MAP[recommended.worldId];
  const weakForBand = getWeakTopicsForBand(progress, band);
  const stampsInBand = CURRICULUM_WORLDS.filter((w) =>
    progress.unlockedStamps.includes(`stamp:${w.id}:${band}`),
  ).length;
  const still = !motionEnabled;

  return (
    <main className="min-h-screen bg-chalk text-ink flex flex-col">
      {/* Top Danfo Editorial Banner */}
      <header className="border-b-2 border-ink bg-danfo">
        <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-wider">
              {lang === "pcm" ? "NIGERIA MATHS ROUTE" : "NIGERIAN NERDC MATHS"}
            </p>
            <h1 className="font-display text-2xl sm:text-4xl tracking-tight">
              {lang === "pcm" ? "Six Stops, Your Pace" : "Six Guides, Every Class"}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LanguageToggle compact />
            <MotionToggle compact />
            <Link
              href="/pupil"
              className="border-2 border-ink bg-ink text-danfo px-3 py-1.5 font-mono text-xs font-bold uppercase hover:bg-adire hover:text-chalk"
            >
              {lang === "pcm" ? "Edit Person" : "Profile"}
            </Link>
            {isDev && (
              <Link
                href="/dev/parts"
                className="border-2 border-ink bg-chalk text-ink px-2.5 py-1.5 font-mono text-xs font-bold uppercase hover:bg-ink hover:text-chalk"
              >
                /dev/parts
              </Link>
            )}
          </div>
        </div>
        <div className="h-2 bg-ink" />
        <div className="h-1 bg-chalk" />
        <div className="h-1 bg-ink" />
      </header>

      <div className="mx-auto max-w-6xl w-full p-4 sm:p-6 flex flex-col gap-6">
        {/* Asymmetric Learner Passport Hero (Not 3 equal cards!) */}
        <section
          aria-label="Learner Passport"
          className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.75fr] gap-5 items-stretch"
        >
          {/* Left Hero: Class Band Switcher + Recommended Next CTA + Telemetry */}
          <div className="border-2 border-ink bg-chalk p-4 sm:p-5 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="bg-ink text-danfo px-2 py-0.5 font-mono text-xs font-bold uppercase">
                  {lang === "pcm" ? "CHOOSE YOUR CLASS" : "ACTIVE CLASS TRACK"}
                </span>
                <span className="font-mono text-xs font-bold">{bandMeta.track[lang]}</span>
              </div>

              <div
                role="group"
                aria-label="Class Track Selector"
                className="grid grid-cols-2 sm:grid-cols-4 gap-2"
              >
                {CLASS_BANDS.map((bandId) => {
                  const selected = band === bandId;
                  const meta = CLASS_BAND_META[bandId];
                  return (
                    <button
                      key={bandId}
                      type="button"
                      data-testid={`home-band-${bandId}`}
                      onClick={() => setClassBand(bandId)}
                      className={`border-2 border-ink p-2.5 text-left cursor-pointer ${
                        selected ? "bg-ink text-danfo" : "bg-chalk text-ink hover:bg-danfo"
                      }`}
                    >
                      <div className="font-display text-base">{meta.short}</div>
                      <div className="font-mono text-[11px] font-bold">
                        {meta.avatarSize === "adult" ? "Secondary" : "Primary"}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Single Focused "Continue" CTA */}
            <div className="border-t-2 border-ink pt-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-mono text-xs font-bold uppercase">
                  {recommended.reason === "weak-review"
                    ? lang === "pcm"
                      ? `${weakForBand.length} weak topics ready for check`
                      : `${weakForBand.length} review topics queued`
                    : lang === "pcm"
                      ? `Next stop · ${recMeta.title.pcm}`
                      : `Up next · ${recMeta.title.en}`}
                </div>
                <div className="font-display text-xl sm:text-2xl">
                  {PEOPLE[recMeta.hostId].name} — {recMeta.tagline[lang]}
                </div>
              </div>

              <Link
                href={recMeta.route}
                data-testid="home-continue-cta"
                className="border-2 border-ink bg-danfo text-ink px-4 sm:px-5 py-2.5 sm:py-3 font-display text-base sm:text-lg whitespace-nowrap hover:bg-ankara hover:text-chalk"
              >
                {lang === "pcm"
                  ? `Start ${recMeta.title.pcm} →`
                  : `Continue ${recMeta.title.en} →`}
              </Link>
            </div>
          </div>

          {/* Right Strip: Live Pupil Silhouette & Passport Counters */}
          <div className="border-2 border-ink bg-chalk flex flex-col">
            <div className="border-b-2 border-ink px-3.5 py-2 flex items-center justify-between gap-2 bg-chalk">
              <span className="font-display text-base">{pupilPerson.name}</span>
              <span className="font-mono text-xs font-bold uppercase">
                {bandMeta.short} · {pupilPerson.size === "adult" ? "Teen" : "Junior"}
              </span>
            </div>

            <div className="flex-1 bg-adire text-chalk p-3 flex items-center justify-around gap-3 min-h-[175px]">
              <Avatar
                person={pupilPerson}
                pose={progress.totalSolved > 0 ? "cheer" : "idle"}
                mood={progress.totalSolved > 0 ? "happy" : "neutral"}
                height={bandMeta.avatarSize === "adult" ? 168 : 148}
                still={still}
              />
              <div className="flex flex-col gap-2 font-mono text-xs">
                <div className="border-2 border-chalk bg-ink text-danfo px-3 py-1.5">
                  <div className="uppercase text-[10px]">Streak</div>
                  <div className="text-lg font-bold">{progress.streakDays}d</div>
                </div>
                <div className="border-2 border-chalk bg-ink text-chalk px-3 py-1.5">
                  <div className="uppercase text-[10px]">Stamps ({bandMeta.short})</div>
                  <div className="text-lg font-bold">{stampsInBand}/6</div>
                </div>
                <div className="border-2 border-chalk bg-ink text-chalk px-3 py-1.5">
                  <div className="uppercase text-[10px]">Solved</div>
                  <div className="text-lg font-bold">{progress.totalSolved}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6-World Curriculum Map: Asymmetric 2-Column Editorial Rows (Never 3 equal cards!) */}
        <section aria-label="Curriculum Worlds" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink pb-1.5">
            <h2 className="font-display text-xl sm:text-2xl">
              {lang === "pcm"
                ? `Six Maths Worlds (${bandMeta.label.pcm})`
                : `Six Maths Worlds (${bandMeta.label.en})`}
            </h2>
            <span className="font-mono text-xs font-bold uppercase">
              NERDC ALIGNED · OFFLINE READY
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CURRICULUM_WORLDS.map((world, idx) => {
              const host = PEOPLE[world.hostId];
              const topics = world.bandTopics[band];
              const topicIds = topics.map((t) => t.id);
              const mastery =
                world.id === "exam-hall"
                  ? progress.totalSessions > 0 &&
                    progress.unlockedStamps.includes(`stamp:exam-hall:${band}`)
                    ? 100
                    : 0
                  : getWorldMasteryPct(progress, world.id, band, topicIds);
              const stamped = progress.unlockedStamps.includes(`stamp:${world.id}:${band}`);

              return (
                <motion.div
                  key={world.id}
                  initial={still ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...SPRINGS.panel, delay: still ? 0 : idx * 0.03 }}
                  data-testid={`world-card-${world.id}`}
                  className="border-2 border-ink bg-chalk grid grid-cols-[118px_1fr] sm:grid-cols-[136px_1fr]"
                >
                  {/* Host Stage Thumbnail */}
                  <div
                    className={`border-r-2 border-ink p-2 flex flex-col items-center justify-end ${WORLD_STAGE_CLASS[world.id]}`}
                  >
                    <Avatar who={world.hostId} pose="idle" mood="happy" height={126} still={still} />
                  </div>

                  {/* Topics & Progress Body */}
                  <div className="p-3.5 flex flex-col justify-between gap-3">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-mono text-[11px] font-bold uppercase opacity-75">
                            {host.name}
                          </div>
                          <h3 className="font-display text-lg leading-tight">
                            {world.title[lang]}
                          </h3>
                        </div>
                        <span
                          className={`border border-ink px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                            stamped ? "bg-leaf text-chalk" : "bg-danfo text-ink"
                          }`}
                        >
                          {stamped ? "STAMPED" : `${mastery}%`}
                        </span>
                      </div>

                      <p className="text-xs font-bold text-ink opacity-85">
                        {world.tagline[lang]}
                      </p>

                      {/* Active Band NERDC Topics */}
                      <ul className="flex flex-wrap gap-1 pt-0.5">
                        {topics.map((t) => (
                          <li
                            key={t.id}
                            className="border border-ink bg-chalk px-1.5 py-0.5 font-mono text-[11px] font-bold"
                          >
                            {t.label[lang]}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-ink">
                      <div className="flex-1 border border-ink bg-chalk h-2.5">
                        <div
                          className="h-full bg-leaf"
                          style={{ width: `${stamped ? 100 : mastery}%` }}
                        />
                      </div>
                      <Link
                        href={world.route}
                        data-testid={`enter-${world.id}`}
                        className="border-2 border-ink bg-ink text-danfo px-3 py-1 font-mono text-xs font-bold uppercase hover:bg-danfo hover:text-ink"
                      >
                        {lang === "pcm" ? "Enter →" : "Practice →"}
                      </Link>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
