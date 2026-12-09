// src/components/auth/DeleteAccountModal.tsx
// Settings → More settings → Delete account. Asks for the parent PIN first
// (when the phone has one and a learner is using it), then asks the person to
// type DELETE. Deletes the account and its cloud copy, clears this phone and
// goes back to the sign-in screen.
"use client";

import { useId, useState } from "react";
import { AdultGateModal } from "@/components/nav/AdultGateModal";
import { ModalShell } from "@/components/profiles/ModalShell";
import { clearLearnerDataOnThisPhone } from "@/lib/device-reset";
import { needsPinToEnterAdult, useRolePrefs } from "@/lib/role-prefs";
import { deleteAccount, useAuthSession } from "@/lib/supabase-auth";

const CONFIRM_WORD = "DELETE";

export function DeleteAccountModal({ onClose }: { onClose: () => void }) {
  const session = useAuthSession();
  const prefs = useRolePrefs();
  const [unlocked, setUnlocked] = useState(() => !needsPinToEnterAdult(prefs));
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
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

  const ready = typed.trim().toUpperCase() === CONFIRM_WORD;

  async function handleDelete(e: React.FormEvent) {
    e.preventDefault();
    if (!ready || busy) return;
    setBusy(true);
    setError(null);
    const res = await deleteAccount();
    if (res.ok) {
      clearLearnerDataOnThisPhone();
      window.location.replace(`${window.location.origin}/`);
      return;
    }
    setBusy(false);
    setError(res.error ?? "Something went wrong. Try again.");
  }

  return (
    <ModalShell label="Delete account" testId="delete-account-modal" onClose={busy ? undefined : onClose} wide>
      <form onSubmit={handleDelete} className="w-full flex flex-col gap-3">
        <h2 className="font-display font-black text-xl text-center">Delete your account?</h2>
        <p className="text-sm font-bold text-ink/75 leading-snug text-center">
          This deletes <span className="text-ink [overflow-wrap:anywhere]">{session?.email || "your account"}</span> and
          all progress saved to it, for every learner. It can&apos;t be undone.
        </p>
        <div className="flex flex-col gap-1">
          <label htmlFor={inputId} className="font-display font-extrabold text-sm">
            Type {CONFIRM_WORD} to confirm
          </label>
          <input
            id={inputId}
            name="confirm-delete"
            data-testid="delete-account-input"
            type="text"
            value={typed}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            onChange={(e) => setTyped(e.target.value.slice(0, 12))}
            className="w-full rounded-xl border-2 border-line-strong bg-surface-soft px-3.5 py-2.5 text-base font-bold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-laterite"
          />
        </div>
        {error && (
          <p
            role="status"
            data-testid="delete-account-error"
            className="rounded-xl border-2 border-laterite-lip bg-laterite/10 px-3 py-2 text-xs font-bold text-ink leading-snug"
          >
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={!ready || busy}
          data-testid="delete-account-confirm"
          className="min-h-[50px] rounded-2xl border-2 border-b-4 border-laterite-lip bg-laterite text-chalk px-4 font-display font-black text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {busy ? "Deleting…" : "Delete account for good"}
        </button>
        <button
          type="button"
          disabled={busy}
          data-testid="delete-account-cancel"
          onClick={onClose}
          className="min-h-[44px] font-display font-extrabold text-sm text-ink/70 cursor-pointer disabled:opacity-50"
        >
          Cancel
        </button>
      </form>
    </ModalShell>
  );
}
