// src/components/parent/PracticeReminder.tsx
// Parent Hub → Practice reminder: one notification a day at the time picked,
// skipped on days the app was already opened. See src/lib/reminders.ts.
// ReminderChips is shared with Settings (JSS/SSS learners on their own phone).
"use client";

import { useState, useSyncExternalStore } from "react";
import {
  REMINDER_TIMES,
  getReminderSupport,
  reminderTimeLabel,
  turnOffReminder,
  turnOnReminder,
  useReminderMinute,
} from "@/lib/reminders";

const chip = (on: boolean) =>
  `min-h-[40px] rounded-xl border-2 border-b-4 px-3 py-1.5 font-display font-extrabold text-xs cursor-pointer disabled:cursor-wait ${
    on
      ? "border-adire-lip bg-adire text-chalk"
      : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/20"
  }`;

const noop = () => () => {};

/** True once this build has a push key (otherwise reminders are hidden). */
export function useRemindersAvailable(): boolean {
  return useSyncExternalStore(noop, () => getReminderSupport() !== "not-set-up", () => false);
}

/** Off / time chips plus a one-line note when something blocks it. */
export function ReminderChips() {
  const minute = useReminderMinute();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  const pick = async (m: number) => {
    if (busy || m === minute) return;
    setBusy(true);
    setNote("");
    if (m === 0) {
      await turnOffReminder();
    } else {
      const res = await turnOnReminder(m);
      if (!res.ok) setNote(res.error);
    }
    setBusy(false);
  };

  return (
    <>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Practice reminder">
        <button
          type="button"
          aria-pressed={minute === 0}
          data-testid="reminder-off"
          disabled={busy}
          onClick={() => void pick(0)}
          className={chip(minute === 0)}
        >
          Off
        </button>
        {REMINDER_TIMES.map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={minute === m}
            data-testid={`reminder-${m}`}
            disabled={busy}
            onClick={() => void pick(m)}
            className={chip(minute === m)}
          >
            {reminderTimeLabel(m)}
          </button>
        ))}
      </div>
      {note && (
        <p role="status" data-testid="reminder-note" className="text-xs font-bold text-ink/80">
          {note}
        </p>
      )}
    </>
  );
}

/** Parent Hub section. */
export function PracticeReminder() {
  // Not set up on this build (no push key yet): show nothing rather than a dead control.
  if (!useRemindersAvailable()) return null;
  return (
    <section
      data-testid="parent-reminder"
      className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-5 flex flex-col gap-3"
    >
      <div>
        <h2 className="font-display font-black text-base text-ink">Practice reminder</h2>
        <p className="text-xs text-ink/70 mt-0.5">One a day, skipped if they&apos;ve already practised.</p>
      </div>
      <ReminderChips />
    </section>
  );
}
