// src/components/guide/HowToUseView.tsx
// Friendly, plain-language "How to Use SabiMaths" walkthrough for learners,
// parents, and teachers with direct shortcuts and 1-tap Nigerian host voice previews.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { PEOPLE } from "@/components/avatar/people";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { SettingsMenu } from "@/components/nav/SettingsMenu";
import { APP_NAME } from "@/config/brand";
import type { Token } from "@/config/palette";
import { getCastLine } from "@/lib/cast-voice";
import { CURRICULUM_WORLDS } from "@/lib/curriculum/world-meta";
import { useLanguage, useUiLanguage } from "@/lib/language-prefs";
import { useMotionEnabled } from "@/lib/motion-prefs";
import type { WorldId } from "@/lib/progress-storage";
import { speakCastLine, stopSpeech } from "@/lib/speech-prefs";
import { UI_COPY, getWorldTitleForUi } from "@/lib/ui-copy";

const WORLD_BG_TOKEN: Record<WorldId, Token> = {
  "motor-park": "danfo",
  market: "laterite",
  football: "leaf",
  workshop: "ankara",
  "solar-lab": "adire",
  tailor: "ankara",
  clinic: "leaf",
  "exam-hall": "ink",
};

const WORLD_PLAIN_GUIDE: Record<WorldId, { en: string; pcm: string }> = {
  "motor-park": {
    en: "Counting, clock time, bus fares, speed, bearings, and motion graphs.",
    pcm: "Counting, clock time, bus fare, speed, direction, and distance.",
  },
  market: {
    en: "Naira change, fractions, percentages, profit and loss, VAT, and interest.",
    pcm: "Naira change, sharing fractions, profit and loss, VAT, and interest.",
  },
  football: {
    en: "Charts, averages, balancing equations, quadratics, series, and calculus.",
    pcm: "Score charts, averages, balance equations, quadratics, and calculus.",
  },
  workshop: {
    en: "Shapes, perimeter, area, volume, Pythagoras, circle rules, and angles.",
    pcm: "Shapes, area, volume, Pythagoras, circle angles, and site measuring.",
  },
  "solar-lab": {
    en: "Place value, binary switches, Venn diagrams, matrices, sequences, and logic.",
    pcm: "Place value, on-off binary switches, Venn sets, matrices, and patterns.",
  },
  tailor: {
    en: "Symmetry, mirror flips, scale drawings, 3D nets, cones, and linear planning.",
    pcm: "Cloth symmetry, mirror turns, scale tape, 3D nets, and linear plans.",
  },
  clinic: {
    en: "Dosage rates, body temperature tables, grouped averages, charts, and decay.",
    pcm: "Medicine dosage, patient charts, averages, quartiles, and decay.",
  },
  "exam-hall": {
    en: "Mixed revision from every world plus a real timed CBT exam simulation.",
    pcm: "Mixed practice from all worlds plus real timed CBT exam hall mode.",
  },
};

function ArrowLeftIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </svg>
  );
}

function ArrowRightIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function SpeakerIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 5L6 9H3v6h3l5 4V5z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.5 5.5a9 9 0 0 1 0 13" />
    </svg>
  );
}

export function HowToUseView() {
  const lang = useLanguage();
  const uiLang = useUiLanguage();
  const copy = UI_COPY[uiLang];
  const motionEnabled = useMotionEnabled();
  const still = !motionEnabled;
  const isPcm = lang === "pcm";

  const [speakingHost, setSpeakingHost] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, [uiLang]);

  function handleHearHost(hostId: string) {
    if (speakingHost === hostId) {
      stopSpeech();
      setSpeakingHost(null);
      return;
    }
    setSpeakingHost(hostId);
    speakCastLine(hostId, "greeting", uiLang, 0, {
      onEnd: () => setSpeakingHost((cur) => (cur === hostId ? null : cur)),
    });
  }

  const quickSteps = isPcm
    ? [
      {
        num: "1",
        badge: "START HERE",
        title: "Pick Your Class Level",
        body: "Tap P1-3 or P4-6 for Primary School, or tap Switch School for JSS 1-3 and SSS 1-3. Not sure your level? Take the quick 3-Minute Level Check.",
        href: "/diagnostic",
        cta: "3-Min Level Check",
      },
      {
        num: "2",
        badge: "PRACTISE",
        title: "Enter Any of the 8 Worlds",
        body: "Each stop teaches real Nigerian school maths with hands-on trays, balance scales, Naira notes, and charts. Every round gives 5 fresh questions.",
        href: "/motor-park",
        cta: "Try Motor Park",
      },
      {
        num: "3",
        badge: "NO STRESS",
        title: "Hints, Step Coach & Nigerian Voice",
        body: "Stuck on a sum? Tap Small Hint, How E Work (short lesson), Rough Work (scratchpad), or follow the Step-by-Step Coach. Tap Hear Am anytime — or turn on Auto-Read for P1-3.",
        href: "/market",
        cta: "Visit Market Stall",
      },
    ]
    : [
      {
        num: "1",
        badge: "START HERE",
        title: "Pick Your Class Level",
        body: "Choose Primary School (P1-3 or P4-6) or tap Switch School for Secondary Studio (JSS 1-3 and SSS 1-3 Core or Further Maths). Unsure where to begin? Take the 3-Minute Level Check.",
        href: "/diagnostic",
        cta: "Take 3-Min Level Check",
      },
      {
        num: "2",
        badge: "PRACTISE",
        title: "Visit Any of the 8 Maths Worlds",
        body: "Each stop pairs everyday Nigerian life with school maths using interactive Naira trays, fraction trays, balance scales, and diagrams. Every round builds 5 fresh questions.",
        href: "/motor-park",
        cta: "Start at Motor Park",
      },
      {
        num: "3",
        badge: "GET HELP",
        title: "Hints, Step Coach & Nigerian Voice",
        body: "Never feel stuck: tap Show Hint, Concept Guide, or Scratchpad — and if you miss a sum, get a Coach Tip plus 1-by-1 worked steps. Early readers (P1-3) can auto-read every question aloud.",
        href: "/market",
        cta: "Try Market Stall",
      },
    ];

  const navigationCards = [
    {
      who: "DAILY CHALLENGE",
      badgeBg: "bg-danfo text-ink",
      title: isPcm ? "Play Today's 3-Question Daily Sabi" : "Play the Daily Sabi Challenge",
      body: isPcm
        ? "Every midnight (WAT), 3 fresh maths questions drop for Primary and Secondary. Build your daily streak and share your score card inside family or school WhatsApp groups."
        : "Every day at midnight (WAT), everyone gets the same 3-question Nigerian maths puzzle for Primary (P1–6) and Secondary (JSS–SSS). Keep your streak and share your result card on WhatsApp.",
      href: "/daily",
      cta: isPcm ? "Play Daily Sabi" : "Open Daily Challenge",
    },
    {
      who: "FOR LEARNERS",
      badgeBg: "bg-danfo text-ink",
      title: isPcm ? "Customise Your Look & Switch Siblings" : "Customise Your Avatar & Share One Phone",
      body: isPcm
        ? "Design your own hair, cap, agbada, lab coat, or school bag in Pupil Studio. Two or more children fit share one phone — tap Settings then Learners to switch profiles."
        : "Pick your skin tone, hairstyle (puffs, locs, braids, cornrows), headwear, outfit, and props. Siblings sharing one device can each keep their own profile via Settings → Learners.",
      href: "/pupil",
      cta: isPcm ? "Open Pupil Studio" : "Open Avatar Studio",
    },
    {
      who: "FOR EXAM PREP",
      badgeBg: "bg-adire text-chalk",
      title: isPcm ? "Practise Timed Exam CBT" : "Practise Under a Real Exam Timer",
      body: isPcm
        ? "Get ready for Common Entrance, BECE, WAEC, or JAMB inside Mr. Bello's Exam Hall. Jump between questions on the grid and check every step when time finish."
        : "Prepare for Common Entrance, BECE, WAEC, and JAMB inside Mr. Bello's Exam Hall. Switch to Timed CBT Mode for a countdown clock, question grid, and full worked review.",
      href: "/exam-hall?mode=cbt",
      cta: isPcm ? "Open Timed CBT" : "Open Timed CBT Exam",
    },
    {
      who: "FOR PARENTS",
      badgeBg: "bg-leaf text-chalk",
      title: isPcm ? "Check Progress & Cloud Backup" : "Track Progress & Back Up With a Sync Code",
      body: isPcm
        ? "See strong topics, weak areas, and exam readiness on one clean sheet. Save one short 6-letter Sync Code so you fit restore your child's progress on another phone."
        : "View topic mastery, daily streaks, and areas needing review in one place. Save a free 6-character Sync Code (no password or email needed) to move progress to another device.",
      href: "/report",
      cta: isPcm ? "Open Progress & Backup" : "Open Progress Report",
    },
    {
      who: "FOR TEACHERS",
      badgeBg: "bg-ankara text-ink",
      title: isPcm ? "Create Live Classrooms & Homework Links" : "Run Live Classrooms & WhatsApp Drills",
      body: isPcm
        ? "Open one free Classroom code (CLS-XXXXXX) with your Teacher PIN to see live student scores and weak topics, or drop a 5-question homework link inside WhatsApp."
        : "Create a free PIN-protected classroom code (CLS-XXXXXX) to track live student submissions, class averages, and weak-topic hotspots — or share instant WhatsApp drill links.",
      href: "/classroom",
      cta: isPcm ? "Open Classrooms" : "Open Teacher Classrooms",
      secondaryHref: "/drill",
      secondaryCta: isPcm ? "Homework Link Builder" : "Homework Drill Builder",
    },
    {
      who: "PRINT & PAPER",
      badgeBg: "bg-leaf text-chalk",
      title: isPcm ? "Print Maths Worksheets + Answer Sheet" : "Generate Printable Worksheets & Answer Keys",
      body: isPcm
        ? "Pick any class (P1 to SSS Further Maths) and print a clean 5, 10, or 15-question test paper with rough-work boxes plus separate teacher answers — no internet needed."
        : "Create a fresh 5, 10, or 15-question paper test for any class band and world (or Mixed Revision) complete with a separate-page Teacher Answer Key and worked steps.",
      href: "/worksheet",
      cta: isPcm ? "Build Printable Sheet" : "Open Worksheet Studio",
    },
  ];

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="min-h-screen bg-chalk text-ink flex flex-col overflow-x-hidden focus:outline-none"
    >
      {/* Clean Tactile Header */}
      <header className="border-b-4 border-ink bg-danfo text-ink">
        <div className="mx-auto max-w-5xl px-3 sm:px-6 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link
              href="/"
              data-testid="guide-back-home"
              className="min-h-[44px] min-w-[44px] rounded-xl border-2 border-ink border-b-4 bg-chalk text-ink px-3 py-1.5 font-mono text-xs font-bold uppercase inline-flex items-center justify-center gap-1.5 hover:bg-adire hover:text-chalk shrink-0"
            >
              <ArrowLeftIcon className="w-4 h-4" />
              <span>{copy.backToMap}</span>
            </Link>
            <BrandLogo size={36} variant="dark" className="hidden sm:block shrink-0" />
            <div className="min-w-0">
              <div className="font-mono text-[11px] font-bold uppercase text-ink/75">
                {APP_NAME} · {isPcm ? "Quick Guide" : "App Guide"}
              </div>
              <h1 className="font-display text-lg sm:text-2xl leading-tight truncate">
                {isPcm ? "How to Use SabiMaths" : "How to Use SabiMaths"}
              </h1>
            </div>
          </div>

          <SettingsMenu tone="light" />
        </div>
      </header>

      <div className="mx-auto max-w-5xl w-full px-3 sm:px-6 py-6 sm:py-8 flex flex-col gap-8">
        {/* Friendly Welcome Banner */}
        <section
          aria-label="App Guide Introduction"
          className="rounded-2xl border-2 border-ink border-b-4 bg-adire text-chalk p-5 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5"
        >
          <div className="flex flex-col gap-2.5 max-w-2xl">
            <span className="w-fit rounded-full border-2 border-ink bg-danfo text-ink px-3 py-0.5 font-mono text-xs font-bold uppercase">
              {isPcm ? "No Login · Works Without Data" : "No Sign-Up Needed · Works Offline"}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl leading-tight">
              {isPcm
                ? "Learn Maths Your Own Way, Step by Step"
                : "Find Your Way Around SabiMaths in 60 Seconds"}
            </h2>
            <p className="text-sm sm:text-base text-chalk/90 leading-relaxed">
              {isPcm
                ? "Everything saves automatically for your phone. Pick your class, tap any Nigerian world to practise, and tap Listen anytime to hear your guide talk."
                : "Your scores, streaks, and avatar save automatically on your device. Pick your class level, explore any of the 8 everyday Nigerian worlds, and tap Listen anytime to hear your guide."}
            </p>
          </div>
          <div className="flex items-center -space-x-2 shrink-0">
            <AvatarBadge who="conductor-seyi" size={56} ring="chalk" bg="danfo" mood="happy" still={still} />
            <AvatarBadge who="mama-ngozi" size={56} ring="chalk" bg="laterite" mood="happy" still={still} />
            <AvatarBadge who="aunty-shade" size={56} ring="chalk" bg="ankara" mood="happy" still={still} />
          </div>
        </section>

        {/* Section 1: 3 Simple Steps */}
        <section aria-label="Three Steps to Start" className="flex flex-col gap-4">
          <div className="border-b-2 border-ink pb-2 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-xl sm:text-2xl">
              {isPcm ? "1. Start in 3 Simple Steps" : "1. Start in 3 Simple Steps"}
            </h2>
            <span className="font-mono text-xs font-bold uppercase text-ink/75">
              Primary 1–6 · JSS 1–3 · SSS 1–3
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {quickSteps.map((step) => (
              <div
                key={step.num}
                className="rounded-2xl border-2 border-ink border-b-4 bg-chalk p-4 sm:p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-9 h-9 rounded-full border-2 border-ink bg-danfo text-ink font-display text-lg inline-flex items-center justify-center shrink-0">
                      {step.num}
                    </span>
                    <span className="rounded-full border-2 border-ink bg-chalk text-adire px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase">
                      {step.badge}
                    </span>
                  </div>
                  <h3 className="font-display text-lg leading-snug">{step.title}</h3>
                  <p className="text-sm text-ink/85 leading-relaxed">{step.body}</p>
                </div>

                <Link
                  href={step.href}
                  prefetch={false}
                  className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-danfo text-ink px-4 py-2 font-mono text-xs font-bold uppercase inline-flex items-center justify-between gap-2 hover:bg-ankara"
                >
                  <span>{step.cta}</span>
                  <ArrowRightIcon className="w-4 h-4 shrink-0" />
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Section 2: Where to Go — All 8 Nigerian Maths Worlds */}
        <section aria-label="All 8 Maths Worlds Directory" className="flex flex-col gap-4">
          <div className="border-b-2 border-ink pb-2 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-xl sm:text-2xl">
              {isPcm ? "2. All 8 Worlds & Your Guides" : "2. Where to Go: All 8 Maths Worlds"}
            </h2>
            <span className="font-mono text-xs font-bold uppercase text-ink/75">
              Tap Listen to hear each guide
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CURRICULUM_WORLDS.map((world, idx) => {
              const host = PEOPLE[world.hostId];
              const worldTitle = getWorldTitleForUi(world.id, world.title[lang], uiLang);
              const isSpeaking = speakingHost === world.hostId;
              const greeting = getCastLine(world.hostId, "greeting", uiLang);

              return (
                <div
                  key={world.id}
                  data-testid={`guide-world-${world.id}`}
                  className="rounded-2xl border-2 border-ink border-b-4 bg-chalk p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <AvatarBadge
                      who={world.hostId}
                      size={58}
                      ring="ink"
                      bg={WORLD_BG_TOKEN[world.id]}
                      mood="happy"
                      still={still}
                    />
                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full border border-ink bg-danfo/30 px-2 py-0.5 font-mono text-[10px] font-bold uppercase">
                          Stop {idx + 1}
                        </span>
                        <span className="font-mono text-xs font-bold uppercase text-adire">
                          {host.name}
                        </span>
                      </div>
                      <h3 className="font-display text-lg leading-tight">{worldTitle}</h3>
                      <p className="text-xs sm:text-sm text-ink/85 leading-snug">
                        {WORLD_PLAIN_GUIDE[world.id][lang]}
                      </p>
                      <p className="text-xs font-bold text-ink/70 italic">
                        &ldquo;{greeting}&rdquo;
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-ink/15">
                    <button
                      type="button"
                      aria-pressed={isSpeaking}
                      aria-label={isSpeaking ? `Stop ${host.name}` : `Hear ${host.name} speak`}
                      onClick={() => handleHearHost(world.hostId)}
                      className={`min-h-[44px] rounded-full border-2 border-ink px-3.5 py-1.5 font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5 cursor-pointer ${isSpeaking
                        ? "bg-adire text-chalk"
                        : "bg-chalk text-ink hover:bg-danfo"
                        }`}
                    >
                      <SpeakerIcon className="w-3.5 h-3.5" />
                      <span>{isSpeaking ? copy.stopListeningLabel : copy.listenLabel}</span>
                    </button>

                    <Link
                      href={world.route}
                      prefetch={false}
                      className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-ink text-danfo px-4 py-2 font-display text-xs uppercase inline-flex items-center gap-1.5 hover:bg-danfo hover:text-ink"
                    >
                      <span>{isPcm ? "Enter Stop" : "Go to World"}</span>
                      <ArrowRightIcon className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 3: Tools for Learners, Parents & Teachers */}
        <section aria-label="Navigation Map for Learners, Parents and Teachers" className="flex flex-col gap-4">
          <div className="border-b-2 border-ink pb-2">
            <h2 className="font-display text-xl sm:text-2xl">
              {isPcm ? "3. Every Other Room Inside SabiMaths" : "3. Tools for Learners, Parents & Teachers"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {navigationCards.map((card) => (
              <div
                key={card.who}
                className="rounded-2xl border-2 border-ink border-b-4 bg-chalk p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-2">
                  <span className={`w-fit rounded-full border-2 border-ink px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase ${card.badgeBg}`}>
                    {card.who}
                  </span>
                  <h3 className="font-display text-lg leading-snug">{card.title}</h3>
                  <p className="text-sm text-ink/85 leading-relaxed">{card.body}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    href={card.href}
                    prefetch={false}
                    className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-danfo text-ink px-4 py-2 font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5 hover:bg-ankara"
                  >
                    <span>{card.cta}</span>
                    <ArrowRightIcon className="w-3.5 h-3.5" />
                  </Link>
                  {card.secondaryHref && card.secondaryCta && (
                    <Link
                      href={card.secondaryHref}
                      prefetch={false}
                      className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-chalk text-ink px-3.5 py-2 font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5 hover:bg-danfo"
                    >
                      <span>{card.secondaryCta}</span>
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 4: Settings, Languages & Playing Offline */}
        <section
          aria-label="Settings, Languages and Offline Tips"
          className="rounded-2xl border-2 border-ink border-b-4 bg-danfo/25 p-5 sm:p-6 flex flex-col gap-3"
        >
          <h2 className="font-display text-xl">
            {isPcm ? "4. Languages, Voice & Offline Mode (Gear Button)" : "4. Languages, Voice & Playing Offline"}
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm text-ink/90">
            <li className="rounded-xl border-2 border-ink bg-chalk p-3.5 flex flex-col gap-1">
              <span className="font-mono text-xs font-bold uppercase text-adire">5 Languages</span>
              <span>
                Tap the gear button at the top right to switch between English, Pidgin, Hausa, Yorùbá, and Igbo anytime.
              </span>
            </li>
            <li className="rounded-xl border-2 border-ink bg-chalk p-3.5 flex flex-col gap-1">
              <span className="font-mono text-xs font-bold uppercase text-leaf">Nigerian Voices &amp; Auto-Read</span>
              <span>
                Turn on Sound &amp; Speech in Settings to hear host reactions automatically, plus set Read Questions to P1–3, All, or Off so early readers hear every problem aloud.
              </span>
            </li>
            <li className="rounded-xl border-2 border-ink bg-chalk p-3.5 flex flex-col gap-1">
              <span className="font-mono text-xs font-bold uppercase text-laterite">Install for Offline</span>
              <span>
                Tap Install App in Settings (or Add to Home Screen in your phone browser) to practise anywhere with zero mobile data.
              </span>
            </li>
          </ul>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs font-bold text-ink/75">
              Ready to practise? Your trail starts on the Home Map.
            </span>
            <Link
              href="/"
              className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-adire text-chalk px-5 py-2.5 font-display text-sm uppercase inline-flex items-center gap-2 hover:bg-ink hover:text-danfo"
            >
              <span>Back to Home Map</span>
              <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
