// src/components/nav/AdultGateModal.tsx
// "Hi, Mr Israel. Enter your PIN": unlock screen for the locked parent/teacher
// profile. Learners can't leave learner mode without it. Forgot PIN resets
// through the account's own sign-in (Google or email code).
"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { AdultAvatar } from "@/components/profiles/AdultAvatar";
import { ModalShell } from "@/components/profiles/ModalShell";
import { PIN_LENGTH, PinDots, PinPad } from "@/components/profiles/PinPad";
import { adultDisplayName, useRolePrefs, verifyParentPin } from "@/lib/role-prefs";
import { isAccountAuthAvailable, signOutAccount, useAuthSession } from "@/lib/supabase-auth";
import { markPinResetPending } from "@/lib/pin-reset";

const AccountAuthModal = dynamic(
  () => import("@/components/auth/AccountAuthModal").then((m) => m.AccountAuthModal),
  { ssr: false },
);

const MAX_PIN_ATTEMPTS = 5;
const LOCK_SECONDS = 30;

function AdultGateDialogInner({
  expectedPinHash,
  destinationHref,
  onUnlock,
  onClose,
}: {
  expectedPinHash: string;
  destinationHref?: string;
  onUnlock: () => void;
  onClose: () => void;
}) {
  const router = useRouter();
  const prefs = useRolePrefs();
  const session = useAuthSession();
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);
  const [failedCount, setFailedCount] = useState(0);
  const [cooldownLeft, setCooldownLeft] = useState(0);
  const [forgot, setForgot] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    if (cooldownLeft <= 0) return;
    const id = window.setInterval(() => {
      setCooldownLeft((prev) => {
        if (prev <= 1) {
          setFailedCount(0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldownLeft]);

  function handleChange(next: string) {
    if (cooldownLeft > 0) return;
    setError(false);
    setPin(next);
    if (next.length < PIN_LENGTH) return;
    if (verifyParentPin(next, expectedPinHash)) {
      setPin("");
      onUnlock();
      if (destinationHref) router.push(destinationHref);
      return;
    }
    const nextFailed = failedCount + 1;
    setFailedCount(nextFailed);
    setPin("");
    setError(true);
    if (nextFailed >= MAX_PIN_ATTEMPTS) setCooldownLeft(LOCK_SECONDS);
  }

  const name = adultDisplayName(prefs);
  const canReset = isAccountAuthAvailable();

  return (
    <ModalShell label="Enter PIN" testId="adult-gate-modal" onClose={onClose}>
      <AdultAvatar who={prefs.adultAvatar} size={72} locked />
      {forgot ? (
        <div className="w-full flex flex-col gap-3 text-center" data-testid="adult-gate-forgot">
          <h2 className="font-display font-black text-xl">Forgot your PIN?</h2>
          {canReset ? (
            <>
              <p className="text-sm font-bold text-ink/70">
                Sign in again with your account (Google or the 6-digit email code). Then you can set
                a new PIN.
              </p>
              <button
                type="button"
                data-testid="adult-gate-reset-signin"
                onClick={() => {
                  markPinResetPending();
                  if (session) signOutAccount();
                  setAuthOpen(true);
                }}
                className="min-h-[48px] rounded-2xl border-2 border-b-4 border-adire-lip bg-adire text-chalk px-4 font-display font-extrabold text-sm cursor-pointer"
              >
                Sign in to reset PIN
              </button>
            </>
          ) : (
            <p className="text-sm font-bold text-ink/70">
              Ask the person who set up this phone. They can reset it by signing in to their
              SabiMaths account.
            </p>
          )}
          <button
            type="button"
            onClick={() => setForgot(false)}
            className="min-h-[40px] font-display font-extrabold text-sm text-ink/70 cursor-pointer"
          >
            Back
          </button>
        </div>
      ) : (
        <>
          <div className="text-center">
            <h2 className="font-display font-black text-xl">Hi, {name}</h2>
            <p className="text-sm font-bold text-ink/60">Enter your 4-digit PIN</p>
          </div>
          <PinDots filled={pin.length} error={error} />
          <p className="min-h-[18px] text-xs font-bold text-laterite" role="status">
            {cooldownLeft > 0
              ? `Too many wrong PINs. Wait ${cooldownLeft}s.`
              : error
                ? "Wrong PIN. Try again."
                : ""}
          </p>
          <PinPad value={pin} onChange={handleChange} disabled={cooldownLeft > 0} />
          <div className="w-full flex items-center justify-between pt-1">
            <button
              type="button"
              data-testid="adult-gate-cancel"
              onClick={onClose}
              className="min-h-[40px] px-1 font-display font-extrabold text-sm text-ink/70 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              data-testid="adult-gate-forgot-btn"
              onClick={() => setForgot(true)}
              className="min-h-[40px] px-1 font-display font-extrabold text-sm text-adire cursor-pointer"
            >
              Forgot PIN?
            </button>
          </div>
        </>
      )}
      {authOpen && (
        <AccountAuthModal open={authOpen} defaultTab="signin" onClose={() => setAuthOpen(false)} />
      )}
    </ModalShell>
  );
}

export function AdultGateModal({
  open,
  expectedPinHash,
  destinationHref,
  onUnlock,
  onClose,
}: {
  open: boolean;
  expectedPinHash: string;
  destinationLabel?: string;
  destinationHref?: string;
  onUnlock: () => void;
  onClose: () => void;
}) {
  if (!open || typeof document === "undefined") return null;
  return (
    <AdultGateDialogInner
      expectedPinHash={expectedPinHash}
      destinationHref={destinationHref}
      onUnlock={onUnlock}
      onClose={onClose}
    />
  );
}
