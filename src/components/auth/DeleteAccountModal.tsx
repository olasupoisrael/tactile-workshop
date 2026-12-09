// src/components/auth/DeleteAccountModal.tsx
// Settings → More settings → Delete account.
// 1. Parent PIN first (when the phone has one and a learner is using it).
// 2. We email a 6-digit code to the account's address, so only whoever reads
//    that inbox (usually the parent) can confirm.
// 3. The account is deleted after 30 days and signed out on every phone.
//    Signing in again before then offers "Keep my account".
"use client";

import { useId, useState } from "react";
import { AdultGateModal } from "@/components/nav/AdultGateModal";
import { ModalShell } from "@/components/profiles/ModalShell";
import { clearLearnerDataOnThisPhone } from "@/lib/device-reset";
import { needsPinToEnterAdult, useRolePrefs } from "@/lib/role-prefs";
import {
  ACCOUNT_DELETION_GRACE_DAYS,
  formatDeletionDate,
  normaliseEmailCode,
  requestAccountDeletion,
  sendAccountDeletionCode,
  signOutAccount,
  useAuthSession,
} from "@/lib/supabase-auth";

type Step = "intro" | "code" | "done";

const primaryBtn =
  "min-h-[50px] rounded-2xl border-2 border-b-4 border-laterite-lip bg-laterite text-chalk px-4 font-display font-black text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";
const quietBtn =
  "min-h-[44px] font-display font-extrabold text-sm text-ink/70 cursor-pointer disabled:opacity-50";

export function DeleteAccountModal({ onClose }: { onClose: () => void }) {
  const session = useAuthSession();
  const prefs = useRolePrefs();
  const [unlocked, setUnlocked] = useState(() => !needsPinToEnterAdult(prefs));
  const [step, setStep] = useState<Step>("intro");
  const [email] = useState(() => session?.email ?? "");
  const [code, setCode] = useState("");
  const [deleteAfter, setDeleteAfter] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resent, setResent] = useState(false);
  const inputId = useId();

  if (!unlocked) {
    return (
      <AdultGateModal
        open
        expectedPinHash={prefs.parentPinHash}
        onUnlock={() => setUnlocked(true)}
        onClose={onClose}
      />
    );
  }

  const shownEmail = <span className="text-ink [overflow-wrap:anywhere]">{email || "your email"}</span>;

  async function sendCode(again = false) {
    setBusy(true);
    setError(null);
    const res = await sendAccountDeletionCode();
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setResent(again);
    setStep("code");
  }

  async function confirm(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const res = await requestAccountDeletion(code);
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setDeleteAfter(res.deleteAfter);
    setStep("done");
  }

  function finish() {
    signOutAccount();
    clearLearnerDataOnThisPhone();
    window.location.replace(`${window.location.origin}/`);
  }

  const errorBox = error && (
    <p
      role="status"
      data-testid="delete-account-error"
      className="rounded-xl border-2 border-laterite-lip bg-laterite/10 px-3 py-2 text-xs font-bold text-ink leading-snug"
    >
      {error}
    </p>
  );

  return (
    <ModalShell
      label="Delete account"
      testId="delete-account-modal"
      onClose={busy || step === "done" ? undefined : onClose}
      wide
    >
      {step === "intro" && (
        <div className="w-full flex flex-col gap-3">
          <h2 className="font-display font-black text-xl text-center">Delete your account?</h2>
          <p className="text-sm font-bold text-ink/75 leading-snug text-center">
            We&apos;ll email a code to {shownEmail}. After you enter it, the account and all its progress are
            deleted in {ACCOUNT_DELETION_GRACE_DAYS} days. Sign in before then to keep it.
          </p>
          {errorBox}
          <button
            type="button"
            disabled={busy}
            data-testid="delete-account-send-code"
            onClick={() => sendCode()}
            className={primaryBtn}
          >
            {busy ? "Sending…" : "Email me a code"}
          </button>
          <button type="button" disabled={busy} data-testid="delete-account-cancel" onClick={onClose} className={quietBtn}>
            Cancel
          </button>
        </div>
      )}

      {step === "code" && (
        <form onSubmit={confirm} className="w-full flex flex-col gap-3">
          <h2 className="font-display font-black text-xl text-center">Enter the code</h2>
          <p className="text-sm font-bold text-ink/75 leading-snug text-center">
            {resent ? "We sent a new code to " : "We sent a code to "}
            {shownEmail}.
          </p>
          <label htmlFor={inputId} className="sr-only">
            6-digit code
          </label>
          <input
            id={inputId}
            name="delete-account-code"
            data-testid="delete-account-code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="123456"
            value={code}
            onChange={(e) => setCode(normaliseEmailCode(e.target.value))}
            className="w-full rounded-xl border-2 border-line-strong bg-surface-soft px-3.5 py-3 text-center font-mono text-2xl font-bold tracking-[0.3em] text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-laterite"
          />
          {errorBox}
          <button type="submit" disabled={busy || code.length < 6} data-testid="delete-account-confirm" className={primaryBtn}>
            {busy ? "Checking…" : `Delete in ${ACCOUNT_DELETION_GRACE_DAYS} days`}
          </button>
          <div className="flex items-center justify-between gap-2">
            <button type="button" disabled={busy} onClick={() => sendCode(true)} className={quietBtn}>
              Send a new code
            </button>
            <button type="button" disabled={busy} data-testid="delete-account-cancel" onClick={onClose} className={quietBtn}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {step === "done" && (
        <div className="w-full flex flex-col gap-3" data-testid="delete-account-done">
          <h2 className="font-display font-black text-xl text-center">Account will be deleted</h2>
          <p className="text-sm font-bold text-ink/75 leading-snug text-center">
            {shownEmail} will be deleted on <span className="text-ink">{formatDeletionDate(deleteAfter)}</span>.
            Changed your mind? Sign in before then and tap Keep my account.
          </p>
          <button type="button" data-testid="delete-account-finish" onClick={finish} className={primaryBtn}>
            OK
          </button>
        </div>
      )}
    </ModalShell>
  );
}
