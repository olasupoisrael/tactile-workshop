// src/components/auth/SignInGate.tsx
// The app's front door. Until this phone is signed in (Google or email code),
// the first thing anyone sees is this screen. After one sign-in the app keeps
// working without data and saves progress to the account when back online.
// "Try without an account" is a small way in for learners with no email; it
// can be undone any time in Settings (Sign in, or Reset this phone).
"use client";

import { useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { ModalShell } from "@/components/profiles/ModalShell";
import { CloudIcon, DataIcon, MailIcon, PhoneOffIcon } from "@/components/nav/settings-icons";
import { GoogleLogo } from "./GoogleLogo";
import { APP_NAME } from "@/config/brand";
import {
  joinNames,
  setGuestMode,
  shouldShowSignInGate,
  summariseLocalProgress,
  useGuestMode,
} from "@/lib/device-reset";
import { useOnlineStatus } from "@/lib/online-status";
import { useProfilesStore } from "@/lib/profiles-storage";
import { usePupilPerson } from "@/lib/pupil-storage";
import { isAccountAuthAvailable, startGoogleSignIn, useAuthSession } from "@/lib/supabase-auth";

const AccountAuthModal = dynamic(
  () => import("@/components/auth/AccountAuthModal").then((m) => m.AccountAuthModal),
  { ssr: false },
);

const subscribeNoop = () => () => {};
const readHash = () => window.location.hash;
const serverHash = () => "";

export function SignInGate() {
  const pathname = usePathname() ?? "/";
  const session = useAuthSession();
  const guest = useGuestMode();
  const hash = useSyncExternalStore(subscribeNoop, readHash, serverHash);
  const isClient = useSyncExternalStore(subscribeNoop, () => true, () => false);

  const show =
    isClient &&
    shouldShowSignInGate({
      authAvailable: isAccountAuthAvailable(),
      signedIn: Boolean(session),
      guest,
      pathname,
      hash,
    });

  if (!show) return null;
  return <SignInScreen />;
}

function SignInScreen() {
  const store = useProfilesStore();
  const pupilPerson = usePupilPerson();
  const online = useOnlineStatus();
  const [authTab, setAuthTab] = useState<"signup" | "signin" | null>(null);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const summary = summariseLocalProgress(store);
  const returning = summary.hasProgress;
  const who = joinNames(summary.names);

  return (
    <ModalShell label={`Sign in to ${APP_NAME}`} testId="sign-in-gate" full>
      <div className="min-h-full max-w-md mx-auto px-5 py-8 sm:py-12 flex flex-col gap-5">
        <div className="flex items-center gap-2.5">
          <BrandLogo size={36} />
          <span className="font-display font-black text-xl">{APP_NAME}</span>
        </div>

        <div className="flex items-center gap-3.5">
          {returning ? (
            <AvatarBadge person={pupilPerson} size={72} ring="ink" bg="danfo" mood="happy" still />
          ) : (
            <AvatarBadge who="conductor-seyi" size={72} ring="ink" bg="danfo" mood="happy" still />
          )}
          <div className="min-w-0">
            <h1 className="font-display font-black text-2xl sm:text-3xl leading-tight">
              {returning ? (summary.names[0] ? `Welcome back, ${summary.names[0]}!` : "Welcome back!") : "Welcome!"}
            </h1>
            <p className="text-sm font-bold text-ink/65 leading-snug">
              {returning ? "Sign in to keep your progress safe." : "Sign in to start learning."}
            </p>
          </div>
        </div>

        {returning && (
          <div
            data-testid="sign-in-gate-local-progress"
            className="rounded-2xl border-2 border-danfo-lip bg-danfo/15 p-3.5 text-sm font-bold text-ink leading-snug"
          >
            {who ? `${who}'s` : "Your"} progress
            {summary.totalSolved > 0 ? ` (${summary.totalSolved} answers` : ""}
            {summary.totalSolved > 0 && summary.bestStreak > 0 ? `, ${summary.bestStreak}-day streak` : ""}
            {summary.totalSolved > 0 ? ")" : ""} is only on this phone right now. Sign in and it moves
            into your account, so nothing is lost.
          </div>
        )}

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            disabled={googleBusy}
            data-testid="sign-in-gate-google"
            onClick={() => {
              setError(null);
              setGoogleBusy(true);
              const res = startGoogleSignIn();
              if (!res.ok) {
                setGoogleBusy(false);
                setError(res.error);
              }
            }}
            className="min-h-[54px] w-full rounded-2xl border-2 border-line-strong border-b-4 bg-surface text-ink px-4 font-display font-black text-base cursor-pointer hover:bg-surface-soft disabled:opacity-60 flex items-center justify-center gap-3"
          >
            <GoogleLogo />
            {googleBusy ? "Opening Google…" : "Continue with Google"}
          </button>
          <button
            type="button"
            data-testid="sign-in-gate-email"
            onClick={() => setAuthTab("signup")}
            className="min-h-[54px] w-full rounded-2xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-4 font-display font-black text-base cursor-pointer hover:bg-ink flex items-center justify-center gap-3"
          >
            <MailIcon className="w-5 h-5" />
            Use my email
          </button>
          <button
            type="button"
            data-testid="sign-in-gate-have-account"
            onClick={() => setAuthTab("signin")}
            className="min-h-[40px] font-display font-extrabold text-sm text-adire cursor-pointer hover:underline"
          >
            I already have an email account
          </button>
          {error && (
            <p role="status" className="rounded-xl bg-laterite text-chalk px-3 py-2 text-xs font-bold">
              {error}
            </p>
          )}
          {!online && (
            <p
              role="status"
              data-testid="sign-in-gate-offline"
              className="rounded-xl border-2 border-ankara-lip bg-ankara/15 px-3 py-2 text-xs font-bold text-ink leading-snug"
            >
              No internet right now. Connect once to sign in. After that, {APP_NAME} works without data.
            </p>
          )}
        </div>

        <ul className="rounded-2xl border-2 border-line bg-surface p-3.5 flex flex-col gap-2.5" aria-label="How it works">
          {[
            { icon: <CloudIcon className="w-5 h-5" />, tint: "text-leaf bg-leaf/10", text: "Sign in once with internet." },
            { icon: <DataIcon className="w-5 h-5" />, tint: "text-ankara bg-ankara/15", text: "Then practise without data. Your work saves on the phone." },
            { icon: <PhoneOffIcon className="w-5 h-5" />, tint: "text-adire bg-adire/10", text: "When you're back online, it saves to your account. Lost phone? Sign in on another." },
          ].map((row) => (
            <li key={row.text} className="flex items-center gap-3">
              <span className={`w-9 h-9 rounded-xl inline-flex items-center justify-center shrink-0 ${row.tint}`}>{row.icon}</span>
              <span className="text-xs sm:text-sm font-bold text-ink/80 leading-snug">{row.text}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-2 border-t-2 border-line flex flex-col items-center gap-1.5 text-center">
          <button
            type="button"
            data-testid="sign-in-gate-guest"
            onClick={() => setGuestMode(true)}
            className="min-h-[40px] px-2 font-display font-extrabold text-sm text-ink/70 cursor-pointer hover:text-ink hover:underline"
          >
            {returning ? "Not now, keep using this phone only" : "No email? Try without an account"}
          </button>
          <p className="text-[11px] font-bold text-ink/55 leading-snug">
            Without an account, progress stays on this phone only. You can sign in later in Settings.
          </p>
          <a href="/privacy" className="text-[11px] font-bold text-adire hover:underline">
            Privacy Policy
          </a>
        </div>
      </div>

      {authTab && (
        <AccountAuthModal open defaultTab={authTab} onClose={() => setAuthTab(null)} />
      )}
    </ModalShell>
  );
}
