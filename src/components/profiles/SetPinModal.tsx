// src/components/profiles/SetPinModal.tsx
// Create or change the 4-digit PIN that locks the parent/teacher profile.
"use client";

import { useState } from "react";
import { AdultAvatar } from "@/components/profiles/AdultAvatar";
import { ModalShell } from "@/components/profiles/ModalShell";
import { PIN_LENGTH, PinDots, PinPad } from "@/components/profiles/PinPad";
import { hashParentPin, saveRolePrefs, useRolePrefs } from "@/lib/role-prefs";

export function SetPinModal({
  title,
  reason,
  onDone,
  onClose,
}: {
  title?: string;
  reason?: string;
  onDone: () => void;
  onClose: () => void;
}) {
  const prefs = useRolePrefs();
  const [first, setFirst] = useState("");
  const [pin, setPin] = useState("");
  const [mismatch, setMismatch] = useState(false);
  const confirming = first.length === PIN_LENGTH;

  function handleChange(next: string) {
    setMismatch(false);
    setPin(next);
    if (next.length < PIN_LENGTH) return;
    if (!confirming) {
      setFirst(next);
      setPin("");
      return;
    }
    if (next === first) {
      saveRolePrefs({ parentPinHash: hashParentPin(next) });
      onDone();
      return;
    }
    setMismatch(true);
    setFirst("");
    setPin("");
  }

  return (
    <ModalShell label="Set PIN" testId="set-pin-modal" onClose={onClose}>
      <AdultAvatar who={prefs.adultAvatar} size={64} locked />
      <div className="text-center">
        <h2 className="font-display font-black text-xl">
          {confirming ? "Type it again" : (title ?? "Choose a 4-digit PIN")}
        </h2>
        <p className="text-sm font-bold text-ink/60 leading-snug">
          {confirming
            ? "Just to be sure."
            : (reason ?? "Children will need this PIN to open your profile.")}
        </p>
      </div>
      <PinDots filled={pin.length} error={mismatch} />
      <p className="min-h-[18px] text-xs font-bold text-laterite" role="status">
        {mismatch ? "The two PINs didn't match. Start again." : ""}
      </p>
      <PinPad value={pin} onChange={handleChange} />
      <button
        type="button"
        data-testid="set-pin-cancel"
        onClick={onClose}
        className="self-start min-h-[40px] px-1 font-display font-extrabold text-sm text-ink/70 cursor-pointer"
      >
        Cancel
      </button>
    </ModalShell>
  );
}
