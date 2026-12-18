// src/components/profiles/BoyGirlAsk.tsx
// One-time "Are you a boy or a girl?" for learners set up before sign-up
// asked it (they were all shown as boys). Once picked it never shows again;
// the X hides it until the app is next opened.
"use client";

import { useEffect, useState, type JSX } from "react";
import { ModalShell } from "@/components/profiles/ModalShell";
import { BoyGirlPicker } from "@/components/profiles/BoyGirlPicker";
import { loadPupilDraft, savePupilDraft, usePupilDraft, withChosenGender } from "@/lib/pupil-storage";

const ONBOARDED_KEY = "cast.onboarded.v1";
const LATER_KEY = "cast.gender-ask-later.v1";

export function BoyGirlAsk({ enabled }: { enabled: boolean }): JSX.Element | null {
  const draft = usePupilDraft();
  const [open, setOpen] = useState(false);
  const needed = enabled && !draft.genderSet;

  useEffect(() => {
    if (!needed) return undefined;
    let timer = 0;
    const tryOpen = () => {
      try {
        if (window.localStorage.getItem(ONBOARDED_KEY) !== "1") return;
        if (window.sessionStorage.getItem(LATER_KEY) === "1") return;
      } catch {
        return;
      }
      // Wait our turn behind any other card on screen (profile picker, welcome, etc.).
      if (document.querySelector('[role="dialog"]')) {
        timer = window.setTimeout(tryOpen, 2000);
        return;
      }
      setOpen(true);
    };
    timer = window.setTimeout(tryOpen, 1200);
    return () => window.clearTimeout(timer);
  }, [needed]);

  if (!open || !needed) return null;

  const later = () => {
    try {
      window.sessionStorage.setItem(LATER_KEY, "1");
    } catch {}
    setOpen(false);
  };

  return (
    <ModalShell label="Boy or girl" testId="boy-girl-ask" onClose={later}>
      <div className="w-full flex flex-col gap-4">
        <div className="relative text-center">
          <button
            type="button"
            aria-label="Not now"
            onClick={later}
            className="absolute -top-1 -right-1 w-9 h-9 rounded-full text-ink/60 font-display font-black text-lg cursor-pointer hover:bg-surface-soft hover:text-ink"
          >
            &times;
          </button>
          <h2 className="font-display font-black text-2xl text-ink leading-tight px-8">
            {draft.nickname ? `${draft.nickname}, are you a boy or a girl?` : "Are you a boy or a girl?"}
          </h2>
        </div>
        <BoyGirlPicker
          draft={draft}
          onPick={(g) => {
            savePupilDraft(withChosenGender(loadPupilDraft(), g));
            setOpen(false);
          }}
        />
      </div>
    </ModalShell>
  );
}
