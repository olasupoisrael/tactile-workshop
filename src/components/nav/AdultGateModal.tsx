// src/components/nav/AdultGateModal.tsx
// Lightweight PIN verification modal when switching from Learner mode into
// Parent Hub or Teacher Studio on a PIN-protected shared family phone.
"use client";

import { useId, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";

function AdultGateDialogInner({
  expectedPin,
  destinationLabel,
  destinationHref,
  onUnlock,
  onClose,
}: {
  expectedPin: string;
  destinationLabel: string;
  destinationHref?: string;
  onUnlock: () => void;
  onClose: () => void;
}) {
  const router = useRouter();
  const inputId = useId();
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (pin.trim() === expectedPin) {
      setPin("");
      setError(false);
      onUnlock();
      if (destinationHref) {
        router.push(destinationHref);
      }
      return;
    }
    setError(true);
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Parent PIN verification"
      data-testid="adult-gate-modal"
      className="fixed inset-0 z-50 bg-ink/55 p-4 flex items-center justify-center"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl border-2 border-line-strong bg-surface text-ink p-5 flex flex-col gap-3.5 shadow-xl"
      >
        <div>
          <span className="rounded-full bg-adire/12 text-adire px-2.5 py-0.5 font-display font-extrabold text-xs">
            Parent Lock Active
          </span>
          <h2 className="font-display font-black text-lg mt-1">
            Enter 4-Digit PIN for {destinationLabel}
          </h2>
          <p className="text-xs text-ink/70 mt-0.5">
            Keeps young learners safely inside Student Mode on shared family phones.
          </p>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor={inputId} className="text-xs font-extrabold text-ink/80">
            4-Digit Parent PIN
          </label>
          <input
            id={inputId}
            name="adult-gate-pin"
            type="password"
            inputMode="numeric"
            maxLength={4}
            autoFocus
            value={pin}
            onChange={(e) => {
              setPin(e.target.value.replace(/\D/g, "").slice(0, 4));
              setError(false);
            }}
            placeholder="••••"
            className="min-h-[48px] rounded-xl border-2 border-line-strong bg-surface-soft px-3.5 py-2 font-mono text-lg font-bold tracking-widest text-center"
          />
          {error && (
            <p className="text-xs font-bold text-laterite">
              Incorrect PIN. Please try again.
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              setPin("");
              setError(false);
              onClose();
            }}
            className="min-h-[44px] rounded-xl border-2 border-line bg-surface-soft px-4 py-2 font-display font-bold text-xs cursor-pointer touch-manipulation hover:bg-danfo/20"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={pin.length !== 4}
            className="min-h-[44px] rounded-xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-5 py-2 font-display font-extrabold text-xs cursor-pointer touch-manipulation disabled:opacity-45"
          >
            Unlock
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
}

export function AdultGateModal({
  open,
  expectedPin,
  destinationLabel,
  destinationHref,
  onUnlock,
  onClose,
}: {
  open: boolean;
  expectedPin: string;
  destinationLabel: string;
  destinationHref?: string;
  onUnlock: () => void;
  onClose: () => void;
}) {
  if (!open || typeof document === "undefined") return null;
  return (
    <AdultGateDialogInner
      expectedPin={expectedPin}
      destinationLabel={destinationLabel}
      destinationHref={destinationHref}
      onUnlock={onUnlock}
      onClose={onClose}
    />
  );
}
