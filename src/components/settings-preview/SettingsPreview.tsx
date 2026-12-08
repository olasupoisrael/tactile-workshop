// src/components/settings-preview/SettingsPreview.tsx
// Static, dev-only preview of the proposed Settings + profile switching redesign.
// Uses the app's real tokens, avatars and HomeView behind the overlays so the
// screenshots show exactly how it would look in SabiMaths.
"use client";

import type { ReactNode } from "react";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { HomeView } from "@/components/home/HomeView";
import { DEFAULT_PUPIL_DRAFT, buildPersonSpec } from "@/lib/pupil-storage";

const ADAEZE = buildPersonSpec({ ...DEFAULT_PUPIL_DRAFT, gender: "girl", skin: 4, hair: "puffs", nickname: "Adaeze", outfitColor: "leaf" }, "child");
const TOBI = buildPersonSpec({ ...DEFAULT_PUPIL_DRAFT, gender: "boy", skin: 5, nickname: "Tobi", outfitColor: "adire" }, "child");

/* ---------- small icons (same stroke style as the nav icons) ---------- */
function Svg({ children, className = "w-5 h-5" }: { children: ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}
const LockIcon = (p: { className?: string }) => (
  <Svg {...p}><rect x="4.5" y="10.5" width="15" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></Svg>
);
const GlobeIcon = (p: { className?: string }) => (
  <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" /></Svg>
);
const SpeakerIcon = (p: { className?: string }) => (
  <Svg {...p}><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /></Svg>
);
const DataIcon = (p: { className?: string }) => (
  <Svg {...p}><path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3" /></Svg>
);
const SlidersIcon = (p: { className?: string }) => (
  <Svg {...p}><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></Svg>
);
const ChevronIcon = (p: { className?: string }) => <Svg {...p}><path d="M9 6l6 6-6 6" /></Svg>;
const SwapIcon = (p: { className?: string }) => (
  <Svg {...p}><path d="M7 7h11l-3-3M17 17H6l3 3" /></Svg>
);
const PlusIcon = (p: { className?: string }) => <Svg {...p}><path d="M12 5v14M5 12h14" /></Svg>;
const ChatIcon = (p: { className?: string }) => (
  <Svg {...p}><path d="M5 18.5V7a2.5 2.5 0 0 1 2.5-2.5h9A2.5 2.5 0 0 1 19 7v6a2.5 2.5 0 0 1-2.5 2.5H8.5z" /></Svg>
);
const CloudIcon = (p: { className?: string }) => (
  <Svg {...p}><path d="M7 18a4 4 0 0 1-.6-7.95A5.5 5.5 0 0 1 17 8.5a4.5 4.5 0 0 1 .5 9.5z" /><path d="M9.5 13.5l2 2 3.5-3.5" /></Svg>
);
const BackIcon = (p: { className?: string }) => <Svg {...p}><path d="M15 6l-6 6 6 6" /></Svg>;

/* ---------- building blocks ---------- */
function Switch({ on }: { on: boolean }) {
  return (
    <span
      className={`relative inline-flex w-[54px] h-[32px] shrink-0 rounded-full border-2 border-b-4 ${
        on ? "border-leaf-lip bg-leaf" : "border-line-strong bg-surface-soft"
      }`}
    >
      <span
        className={`absolute top-[2px] w-[22px] h-[22px] rounded-full border-2 bg-surface ${
          on ? "right-[3px] border-leaf-lip" : "left-[3px] border-line-strong"
        }`}
      />
    </span>
  );
}

function Row({
  icon,
  title,
  hint,
  right,
  tint = "text-adire",
}: {
  icon: ReactNode;
  title: string;
  hint?: string;
  right: ReactNode;
  tint?: string;
}) {
  return (
    <div className="min-h-[56px] flex items-center gap-3 py-2">
      <span className={`w-9 h-9 rounded-xl bg-surface-soft border border-line inline-flex items-center justify-center shrink-0 ${tint}`}>
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="font-display font-extrabold text-sm leading-tight">{title}</div>
        {hint && <div className="text-[11px] font-bold text-ink/60 leading-snug">{hint}</div>}
      </div>
      {right}
    </div>
  );
}

function Value({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-0.5 font-display font-extrabold text-xs text-ink/70">
      {children}
      <ChevronIcon className="w-4 h-4" />
    </span>
  );
}

function Popover({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="fixed inset-0 z-40 bg-ink/25" />
      <div
        role="dialog"
        aria-label="Settings"
        className="fixed z-50 right-3 top-[64px] w-[min(340px,calc(100vw-24px))] lg:right-auto lg:top-auto lg:left-4 lg:bottom-[62px] rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface text-ink shadow-xl overflow-hidden"
      >
        {children}
      </div>
    </>
  );
}

function LearnerHeader() {
  return (
    <div className="p-3.5 pb-3 bg-adire text-chalk flex items-center gap-3">
      <AvatarBadge person={ADAEZE} size={52} ring="danfo" bg="chalk" mood="happy" still />
      <div className="min-w-0 flex-1">
        <div className="font-display font-black text-lg leading-tight">Adaeze</div>
        <div className="text-[11px] font-bold text-chalk/80">JSS 2 · 5-day streak</div>
      </div>
      <span className="min-h-[40px] rounded-xl border-2 border-b-4 border-danfo-lip bg-danfo text-ink px-3 font-display font-extrabold text-xs inline-flex items-center gap-1.5">
        <SwapIcon className="w-4 h-4" /> Switch
      </span>
    </div>
  );
}

function Footer() {
  return (
    <div className="px-3.5 py-2.5 border-t-2 border-line bg-surface-soft flex items-center justify-between gap-2">
      <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-leaf">
        <CloudIcon className="w-4 h-4" /> Saved · works offline
      </span>
      <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-ink/60">
        <ChatIcon className="w-3.5 h-3.5" /> Send feedback
      </span>
    </div>
  );
}

/* ---------- states ---------- */
function LearnerSettings() {
  return (
    <Popover>
      <LearnerHeader />
      <div className="px-3.5 divide-y-2 divide-line">
        <Row icon={<GlobeIcon />} title="Language" right={<Value>English</Value>} />
        <Row icon={<SpeakerIcon />} title="Sound" hint="Reads questions out loud" right={<Switch on />} tint="text-leaf" />
        <Row icon={<DataIcon />} title="Data Saver" hint="Uses less data. Phone voice instead of recorded voice." right={<Switch on={false} />} tint="text-ankara" />
        <Row icon={<SlidersIcon />} title="More settings" hint="Voice, reading, animations, install" right={<ChevronIcon className="w-5 h-5 text-ink/50" />} tint="text-ink/70" />
      </div>
      <Footer />
    </Popover>
  );
}

function MoreSettings() {
  return (
    <Popover>
      <div className="px-3.5 py-3 border-b-2 border-line flex items-center gap-2">
        <span className="w-9 h-9 rounded-xl border-2 border-b-4 border-line border-b-line-strong bg-surface-soft inline-flex items-center justify-center">
          <BackIcon className="w-4 h-4" />
        </span>
        <span className="font-display font-black text-base">More settings</span>
      </div>
      <div className="px-3.5 pt-2 pb-1">
        <div className="font-display font-extrabold text-[11px] uppercase tracking-wide text-ink/55">Voice</div>
        <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-2xl border-2 border-line bg-surface-soft p-1">
          {["Nigerian", "British", "American"].map((v, i) => (
            <span key={v} className={`min-h-[38px] rounded-xl inline-flex items-center justify-center font-display font-extrabold text-xs ${i === 0 ? "bg-adire text-chalk border-b-4 border-adire-lip" : "text-ink/75"}`}>
              {v}
            </span>
          ))}
        </div>
        <div className="text-[11px] font-bold text-ink/55 mt-1">Tap an accent to hear it.</div>
      </div>
      <div className="px-3.5 divide-y-2 divide-line">
        <Row icon={<SpeakerIcon />} title="Read questions by itself" hint="On for Primary 1 to 3" right={<Value>P1–3</Value>} tint="text-leaf" />
        <Row icon={<SlidersIcon />} title="Calm screen" hint="Fewer bouncing animations" right={<Switch on={false} />} tint="text-ink/70" />
        <Row icon={<DataIcon />} title="Save for offline" hint="About 5 MB, downloaded once" right={<Value>Get</Value>} tint="text-ankara" />
        <Row icon={<PlusIcon />} title="Add to home screen" hint="Opens like an app" right={<Value>Install</Value>} tint="text-adire" />
      </div>
      <Footer />
    </Popover>
  );
}

function ProfileTile({
  person,
  who,
  name,
  meta,
  active,
  locked,
}: {
  person?: ReturnType<typeof buildPersonSpec>;
  who?: string;
  name: string;
  meta: string;
  active?: boolean;
  locked?: boolean;
}) {
  return (
    <div
      className={`relative rounded-2xl border-2 border-b-4 p-3 flex flex-col items-center text-center gap-1.5 ${
        active ? "border-danfo-lip bg-danfo/20" : locked ? "border-adire-lip/40 bg-adire/5" : "border-line border-b-line-strong bg-surface"
      }`}
    >
      <div className="relative">
        {person ? (
          <AvatarBadge person={person} size={76} ring="ink" bg={active ? "danfo" : "chalk"} mood="happy" still />
        ) : (
          <AvatarBadge who={who ?? "mr-bello"} size={76} ring="ink" bg="adire" mood="happy" still />
        )}
        {locked && (
          <span className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-adire text-chalk border-2 border-surface inline-flex items-center justify-center">
            <LockIcon className="w-4 h-4" />
          </span>
        )}
      </div>
      <div className="font-display font-black text-base leading-tight">{name}</div>
      <div className="text-[11px] font-bold text-ink/60 leading-tight">{meta}</div>
    </div>
  );
}

function ProfilePicker() {
  return (
    <div className="fixed inset-0 z-50 bg-canvas overflow-y-auto">
      <div className="max-w-xl mx-auto px-4 py-8 flex flex-col gap-5">
        <div className="text-center">
          <div className="font-display font-black text-2xl sm:text-3xl">Who is using SabiMaths?</div>
          <div className="text-sm font-bold text-ink/60 mt-1">Tap your picture to start.</div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <ProfileTile person={ADAEZE} name="Adaeze" meta="JSS 2 · 5-day streak" active />
          <ProfileTile person={TOBI} name="Tobi" meta="Primary 4 · 2-day streak" />
          <ProfileTile who="mr-bello" name="Mr Israel" meta="Parent · Teacher" locked />
        </div>
        <div className="rounded-2xl border-2 border-line bg-surface p-3 flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-adire/10 text-adire inline-flex items-center justify-center shrink-0">
            <LockIcon className="w-5 h-5" />
          </span>
          <div className="text-xs font-bold text-ink/70 leading-snug">
            Profiles with a lock belong to parents and teachers. Learners need the PIN to open them.
          </div>
        </div>
      </div>
    </div>
  );
}

function PinPad() {
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];
  return (
    <div className="fixed inset-0 z-50 bg-ink/60 p-4 flex items-center justify-center">
      <div className="w-full max-w-sm rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-5 flex flex-col items-center gap-3">
        <div className="relative">
          <AvatarBadge who="mr-bello" size={72} ring="ink" bg="adire" mood="happy" still />
          <span className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-adire text-chalk border-2 border-surface inline-flex items-center justify-center">
            <LockIcon className="w-4 h-4" />
          </span>
        </div>
        <div className="text-center">
          <div className="font-display font-black text-xl">Hi, Mr Israel</div>
          <div className="text-sm font-bold text-ink/60">Enter your 4-digit PIN</div>
        </div>
        <div className="flex gap-3 my-1">
          {[1, 1, 0, 0].map((f, i) => (
            <span key={i} className={`w-4 h-4 rounded-full border-2 ${f ? "bg-adire border-adire-lip" : "border-line-strong"}`} />
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2 w-full">
          {keys.map((k, i) =>
            k === "" ? (
              <span key={i} />
            ) : (
              <span
                key={i}
                className="min-h-[56px] rounded-2xl border-2 border-b-4 border-line border-b-line-strong bg-surface-soft inline-flex items-center justify-center font-display font-black text-xl"
              >
                {k === "del" ? <BackIcon className="w-5 h-5" /> : k}
              </span>
            ),
          )}
        </div>
        <div className="w-full flex items-center justify-between pt-1">
          <span className="font-display font-extrabold text-sm text-ink/70">Cancel</span>
          <span className="font-display font-extrabold text-sm text-adire">Forgot PIN?</span>
        </div>
      </div>
    </div>
  );
}

function AdultSettings() {
  return (
    <Popover>
      <div className="p-3.5 pb-3 bg-adire text-chalk flex items-center gap-3">
        <AvatarBadge who="mr-bello" size={52} ring="danfo" bg="chalk" mood="happy" still />
        <div className="min-w-0 flex-1">
          <div className="font-display font-black text-lg leading-tight">Mr Israel</div>
          <div className="text-[11px] font-bold text-chalk/80 truncate">israel@gmail.com · synced</div>
        </div>
      </div>
      <div className="px-3.5 pt-3">
        <div className="grid grid-cols-2 gap-1 rounded-2xl border-2 border-line bg-surface-soft p-1">
          <span className="min-h-[40px] rounded-xl bg-danfo border-b-4 border-danfo-lip inline-flex items-center justify-center font-display font-extrabold text-xs">My family</span>
          <span className="min-h-[40px] rounded-xl inline-flex items-center justify-center font-display font-extrabold text-xs text-ink/75">My classes</span>
        </div>
      </div>
      <div className="px-3.5 pt-3">
        <div className="rounded-2xl border-2 border-b-4 border-leaf-lip bg-leaf text-chalk p-3 flex items-center gap-3">
          <div className="flex -space-x-3">
            <AvatarBadge person={ADAEZE} size={38} ring="chalk" bg="chalk" mood="happy" still />
            <AvatarBadge person={TOBI} size={38} ring="chalk" bg="chalk" mood="happy" still />
          </div>
          <div className="flex-1">
            <div className="font-display font-black text-sm">Give phone to a child</div>
            <div className="text-[11px] font-bold text-chalk/85">Opens learner mode. PIN needed to come back.</div>
          </div>
          <ChevronIcon className="w-5 h-5" />
        </div>
      </div>
      <div className="px-3.5 divide-y-2 divide-line">
        <Row icon={<LockIcon />} title="Profile PIN" hint="On · 4 digits" right={<Value>Change</Value>} />
        <Row icon={<PlusIcon />} title="Children on this phone" hint="2 of 6" right={<Value>Manage</Value>} tint="text-leaf" />
        <Row icon={<SlidersIcon />} title="More settings" hint="Language, sound, Data Saver" right={<ChevronIcon className="w-5 h-5 text-ink/50" />} tint="text-ink/70" />
      </div>
      <Footer />
    </Popover>
  );
}

function FirstRun() {
  const options = [
    { who: undefined, person: ADAEZE, title: "I'm a learner", hint: "This is my own phone." },
    { who: "mama-ngozi", title: "I'm a parent", hint: "My child will use this phone. I'll set a PIN." },
    { who: "mr-bello", title: "I'm a teacher", hint: "I'll run classes. I can add my own children later." },
  ];
  return (
    <div className="fixed inset-0 z-50 bg-canvas overflow-y-auto">
      <div className="max-w-md mx-auto px-4 py-8 flex flex-col gap-4">
        <div className="text-center">
          <div className="font-display font-black text-2xl sm:text-3xl">Welcome to SabiMaths</div>
          <div className="text-sm font-bold text-ink/60 mt-1">Who are you?</div>
        </div>
        {options.map((o, i) => (
          <div
            key={o.title}
            className={`rounded-2xl border-2 border-b-4 p-3 flex items-center gap-3 ${
              i === 0 ? "border-danfo-lip bg-danfo/20" : "border-line border-b-line-strong bg-surface"
            }`}
          >
            {o.person ? (
              <AvatarBadge person={o.person} size={60} ring="ink" bg="danfo" mood="happy" still />
            ) : (
              <AvatarBadge who={o.who ?? "mr-bello"} size={60} ring="ink" bg="adire" mood="happy" still />
            )}
            <div className="flex-1">
              <div className="font-display font-black text-base">{o.title}</div>
              <div className="text-xs font-bold text-ink/60 leading-snug">{o.hint}</div>
            </div>
            <ChevronIcon className="w-5 h-5 text-ink/50" />
          </div>
        ))}
        <div className="text-center text-xs font-bold text-ink/55">You can change this later in Settings.</div>
      </div>
    </div>
  );
}

export function SettingsPreview({ state }: { state: string }) {
  return (
    <>
      <style>{"nextjs-portal{display:none!important}"}</style>
      <HomeView />
      {state === "settings" && <LearnerSettings />}
      {state === "more" && <MoreSettings />}
      {state === "who" && <ProfilePicker />}
      {state === "pin" && <PinPad />}
      {state === "adult" && <AdultSettings />}
      {state === "welcome" && <FirstRun />}
    </>
  );
}
