// src/components/guide/HowToUseView.tsx
// Friendly, plain-language "How to Use SabiMaths" walkthrough for learners,
// parents, and teachers with direct shortcuts and 1-tap Nigerian host voice previews.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { PEOPLE } from "@/components/avatar/people";
import { AppShell } from "@/components/nav/AppShell";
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
  "exam-hall": "adire",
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
          badge: "Start Here",
          title: "Pick Your Class Level",
          body: "Tap P1-3, P4-6, JSS, or SSS right at the top of the Learn path. Not sure your level? Take the quick 3-Minute Level Check.",
          href: "/diagnostic",
          cta: "3-Min Level Check",
        },
        {
          num: "2",
          badge: "Practise",
          title: "Tap Any Stop on Your Trail",
          body: "Each stepping stone teaches real school maths with hands-on trays, balance scales, Naira notes, and charts. Every round gives 5 fresh questions.",
          href: "/motor-park",
          cta: "Try City Trips & Transit",
        },
        {
          num: "3",
          badge: "No Stress",
          title: "Hints, Step Coach & Nigerian Voice",
          body: "Stuck on a sum? Tap Small Hint, How E Work, Rough Work, or follow the Step-by-Step Coach. Tap Listen anytime — or turn on Auto-Read for P1-3.",
          href: "/market",
          cta: "Visit Shops, Mall & Market",
        },
      ]
    : [
        {
          num: "1",
          badge: "Start Here",
          title: "Pick Your Class Level",
          body: "Choose P1-3, P4-6, JSS, or SSS right on the Learn path (with Core or Further Maths for SSS). Unsure where to begin? Take the 3-Minute Level Check.",
          href: "/diagnostic",
          cta: "Take 3-Min Level Check",
        },
        {
          num: "2",
          badge: "Practise",
          title: "Tap Any Stepping Stone",
          body: "Each stop pairs everyday life with school maths using interactive Naira trays, fraction trays, balance scales, and diagrams. Every round builds 5 fresh questions.",
          href: "/motor-park",
          cta: "Explore City Trips & Transit",
        },
        {
          num: "3",
          badge: "Get Help",
          title: "Hints, Step Coach & Nigerian Voice",
          body: "Never feel stuck: tap Show Hint, Concept Guide, or Scratchpad — and if you miss a sum, get a Coach Tip plus 1-by-1 worked steps. Early readers (P1-3) auto-hear questions aloud.",
          href: "/market",
          cta: "Explore Shops, Mall & Market",
        },
      ];

  const navigationCards = [
    {
      who: "Class & Exam Bank",
      badgeBg: "bg-adire text-chalk",
      title: isPcm ? "Practise Class Topics Chapter by Chapter" : "Practise by Class or Exam Board",
      body: isPcm
        ? "Open P1 to SSS 3 (including Further Maths) chapter by chapter with fresh numbers every round and full chalkboard steps."
        : "Pick Primary 1 to SSS 3 (including Further Maths) chapter by chapter, or practise Common Entrance, BECE, WAEC, NECO, and JAMB questions with chalkboard steps.",
      href: "/past-questions?mode=class",
      cta: isPcm ? "Open Class Practice" : "Open Question Bank",
    },
    {
      who: "Study Pods",
      badgeBg: "bg-leaf text-chalk",
      title: isPcm ? "Solve Blind With Friends & Share on WhatsApp" : "Study Pods · Solve Together with Friends",
      body: isPcm
        ? "Create a Pod code, set one 5 or 10-question round for your squad, solve before seeing anyone else's score, and discuss mistakes on WhatsApp."
        : "Create a group for your classmates or hostel friends, solve the same challenge blindly, see who cracked each question, and discuss paper working in WhatsApp.",
      href: "/pods",
      cta: isPcm ? "Open Study Pods" : "Open Study Pods",
    },
    {
      who: "Daily Challenge",
      badgeBg: "bg-danfo text-ink",
      title: isPcm ? "Play Today's 3-Question Daily Sabi" : "Play the Daily Sabi Challenge",
      body: isPcm
        ? "Every midnight (WAT), 3 fresh maths questions drop for Primary and Secondary. Build your daily streak and share your score card inside family or school WhatsApp groups."
        : "Every day at midnight (WAT), everyone gets the same 3-question Nigerian maths puzzle for Primary (P1–6) and Secondary (JSS–SSS). Keep your streak and share your result card on WhatsApp.",
      href: "/daily",
      cta: isPcm ? "Play Daily Sabi" : "Open Daily Challenge",
    },
    {
      who: "For Learners",
      badgeBg: "bg-danfo text-ink",
      title: isPcm ? "Customise Your Look & Switch Siblings" : "Customise Your Avatar & Share One Phone",
      body: isPcm
        ? "Design your own hair, cap, agbada, lab coat, or school bag in Avatar Studio. Two or more children fit share one phone — tap Settings then Learners to switch profiles."
        : "Pick your skin tone, hairstyle (puffs, locs, braids, cornrows), headwear, outfit, and props. Siblings sharing one device can each keep their own profile via Settings → Learners.",
      href: "/pupil",
      cta: isPcm ? "Open Avatar Studio" : "Open Avatar Studio",
    },
    {
      who: "For Exam Prep",
      badgeBg: "bg-adire text-chalk",
      title: isPcm ? "Practise Timed Exam CBT" : "Practise Under a Real Exam Timer",
      body: isPcm
        ? "Get ready for Common Entrance, BECE, WAEC, or JAMB inside Mr. Bello's Exam Hall. Jump between questions on the grid and check every step when time finish."
        : "Prepare for Common Entrance, BECE, WAEC, and JAMB inside Mr. Bello's Exam Hall. Switch to Timed CBT Mode for a countdown clock, question grid, and full worked review.",
      href: "/exam-hall?mode=cbt",
      cta: isPcm ? "Open Timed CBT" : "Open Timed CBT Exam",
    },
    {
      who: "For Parents",
      badgeBg: "bg-leaf text-chalk",
      title: isPcm ? "Check Progress & Sync Family Account" : "Track Progress & Sync Across Devices",
      body: isPcm
        ? "See strong topics, weak areas, and exam readiness on one clean sheet. Sign in to a free account to sync up to 6 children across any phone or laptop."
        : "View topic mastery, daily streaks, and areas needing review in one place. Sign in to a free account to keep up to 6 learners synced across any phone or computer.",
      href: "/report",
      cta: "Open Progress Report",
    },
    {
      who: "For Teachers",
      badgeBg: "bg-ankara text-ink",
      title: isPcm ? "Create Live Classrooms & Homework Links" : "Run Live Classrooms & WhatsApp Drills",
      body: isPcm
        ? "Sign in, make a free Classroom (CLS-XXXXXX) and tap it under My classes to see live student scores and weak topics, or drop a 5-question homework link inside WhatsApp."
        : "Sign in and create a free classroom code (CLS-XXXXXX) that only your account can open, to track live student submissions, class averages, and weak-topic hotspots — or share instant WhatsApp drill links.",
      href: "/classroom",
      cta: isPcm ? "Open Classrooms" : "Open Teacher Classrooms",
      secondaryHref: "/drill",
      secondaryCta: isPcm ? "Homework Link Builder" : "Homework Drill Builder",
    },
    {
      who: "Print & Paper",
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
    <AppShell active="guide">
      <div className="mx-auto max-w-5xl w-full px-3 sm:px-6 py-4 sm:py-7 flex flex-col gap-7">
        {/* Friendly Welcome Banner */}
        <section
          aria-label="App Guide Introduction"
          className="rounded-2xl border-2 border-adire-lip border-b-4 bg-adire text-chalk p-5 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5"
        >
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="w-fit rounded-full bg-danfo text-ink px-3 py-0.5 text-xs font-extrabold">
              {isPcm ? "Instant Play · Cloud Sync & Offline" : "Start Instantly · Sync Across Devices"}
            </span>
            <h1 className="font-display font-black text-2xl sm:text-3xl leading-tight">
              {isPcm
                ? "Learn Maths Your Own Way, Step by Step"
                : "How to Use SabiMaths in 60 Seconds"}
            </h1>
            <p className="text-sm sm:text-base text-chalk/90 leading-relaxed">
              {isPcm
                ? "Start practising right away, and sign in anytime to sync your progress across phones and laptops. Pick your class, tap any world, and tap Listen anytime."
                : "Start practising right away — and sign in anytime to keep your streaks, avatar, and learners synced across phones and computers. Works offline too."}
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
          <div className="border-b-2 border-line pb-2 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display font-black text-xl sm:text-2xl">
              1. Start in 3 Simple Steps
            </h2>
            <span className="text-xs font-bold text-ink/65">
              Primary 1–6 · JSS 1–3 · SSS 1–3
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {quickSteps.map((step) => (
              <div
                key={step.num}
                className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-9 h-9 rounded-full border-2 border-danfo-lip bg-danfo text-ink font-display font-black text-lg inline-flex items-center justify-center shrink-0">
                      {step.num}
                    </span>
                    <span className="rounded-full bg-adire/10 text-adire px-2.5 py-0.5 text-xs font-extrabold">
                      {step.badge}
                    </span>
                  </div>
                  <h3 className="font-display font-extrabold text-lg leading-snug">{step.title}</h3>
                  <p className="text-sm text-ink/80 leading-relaxed">{step.body}</p>
                </div>

                <Link
                  href={step.href}
                  prefetch={false}
                  className="min-h-[44px] rounded-2xl border-2 border-danfo-lip border-b-4 bg-danfo text-ink px-4 py-2 font-display font-extrabold text-sm inline-flex items-center justify-between gap-2 hover:bg-ankara hover:border-ankara-lip"
                >
                  <span>{step.cta}</span>
                  <ArrowRightIcon className="w-4 h-4 shrink-0" />
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Section 2: All 8 Nigerian Maths Worlds */}
        <section aria-label="All 8 Maths Worlds Directory" className="flex flex-col gap-4">
          <div className="border-b-2 border-line pb-2 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display font-black text-xl sm:text-2xl">
              {isPcm ? "2. All 8 Worlds & Your Guides" : "2. All 8 Maths Worlds & Host Voices"}
            </h2>
            <span className="text-xs font-bold text-ink/65">
              Tap Listen to hear each Nigerian voice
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
                  className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <AvatarBadge
                      who={world.hostId}
                      size={56}
                      ring="ink"
                      bg={WORLD_BG_TOKEN[world.id]}
                      mood="happy"
                      still={still}
                    />
                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-danfo/25 px-2 py-0.5 text-[11px] font-extrabold">
                          Stop {idx + 1}
                        </span>
                        <span className="text-xs font-extrabold text-adire">
                          {host.name}
                        </span>
                      </div>
                      <h3 className="font-display font-black text-lg leading-tight">{worldTitle}</h3>
                      <p className="text-xs sm:text-sm text-ink/80 leading-snug">
                        {WORLD_PLAIN_GUIDE[world.id][lang]}
                      </p>
                      <p className="text-xs font-bold text-ink/65 italic">
                        &ldquo;{greeting}&rdquo;
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-line">
                    <button
                      type="button"
                      aria-pressed={isSpeaking}
                      aria-label={isSpeaking ? `Stop ${host.name}` : `Hear ${host.name} speak`}
                      onClick={() => handleHearHost(world.hostId)}
                      className={`min-h-[44px] rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                        isSpeaking
                          ? "border-adire-lip bg-adire text-chalk"
                          : "border-line-strong bg-surface-soft text-ink hover:bg-danfo/30"
                      }`}
                    >
                      <SpeakerIcon className="w-3.5 h-3.5" />
                      <span>{isSpeaking ? copy.stopListeningLabel : copy.listenLabel}</span>
                    </button>

                    <Link
                      href={world.route}
                      prefetch={false}
                      className="min-h-[44px] rounded-2xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-4 py-2 font-display font-extrabold text-xs inline-flex items-center gap-1.5 hover:bg-danfo hover:border-danfo-lip hover:text-ink"
                    >
                      <span>{isPcm ? "Enter Stop" : "Start Lesson"}</span>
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
          <div className="border-b-2 border-line pb-2">
            <h2 className="font-display font-black text-xl sm:text-2xl">
              {isPcm ? "3. Every Other Room Inside SabiMaths" : "3. Tools for Learners, Parents & Teachers"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {navigationCards.map((card) => (
              <div
                key={card.who}
                className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-2">
                  <span className={`w-fit rounded-full px-3 py-0.5 text-xs font-extrabold ${card.badgeBg}`}>
                    {card.who}
                  </span>
                  <h3 className="font-display font-extrabold text-lg leading-snug">{card.title}</h3>
                  <p className="text-sm text-ink/80 leading-relaxed">{card.body}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    href={card.href}
                    prefetch={false}
                    className="min-h-[44px] rounded-2xl border-2 border-danfo-lip border-b-4 bg-danfo text-ink px-4 py-2 font-display font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 hover:bg-ankara hover:border-ankara-lip"
                  >
                    <span>{card.cta}</span>
                    <ArrowRightIcon className="w-3.5 h-3.5" />
                  </Link>
                  {card.secondaryHref && card.secondaryCta && (
                    <Link
                      href={card.secondaryHref}
                      prefetch={false}
                      className="min-h-[44px] rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft text-ink px-3.5 py-2 font-display font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 hover:bg-danfo/25"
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
          className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-5 sm:p-6 flex flex-col gap-4"
        >
          <h2 className="font-display font-black text-xl">
            {isPcm ? "4. Languages, Voice & Offline Mode" : "4. Languages, Voice & Playing Offline"}
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm text-ink/85">
            <li className="rounded-2xl border border-line bg-surface-soft p-3.5 flex flex-col gap-1">
              <span className="font-display font-extrabold text-xs text-adire">5 Languages</span>
              <span>
                Tap the gear button to switch between English, Pidgin, Hausa, Yorùbá, and Igbo anytime.
              </span>
            </li>
            <li className="rounded-2xl border border-line bg-surface-soft p-3.5 flex flex-col gap-1">
              <span className="font-display font-extrabold text-xs text-leaf">Nigerian Voices &amp; Auto-Read</span>
              <span>
                Hear real Nigerian host reactions, plus set Read Questions to P1–3, All, or Off so early readers hear every problem aloud.
              </span>
            </li>
            <li className="rounded-2xl border border-line bg-surface-soft p-3.5 flex flex-col gap-1">
              <span className="font-display font-extrabold text-xs text-laterite">Install for Offline</span>
              <span>
                Tap Install App in Settings (or Add to Home Screen in your browser) to practise anywhere with zero mobile data.
              </span>
            </li>
          </ul>

          <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-bold text-ink/65">
              Ready to practise? Your trail starts on the Learn path.
            </span>
            <Link
              href="/"
              data-testid="guide-back-home"
              className="min-h-[44px] rounded-2xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-5 py-2.5 font-display font-extrabold text-sm inline-flex items-center gap-2 hover:bg-ink hover:text-danfo"
            >
              <span>Back to Learn Path</span>
              <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
