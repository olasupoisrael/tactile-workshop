// src/components/profiles/ModalShell.tsx
// Centred card on a dimmed backdrop, rendered into <body>.
"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";

const subscribeNoop = () => () => {};

export function ModalShell({
  label,
  testId,
  onClose,
  children,
  wide = false,
  full = false,
}: {
  label: string;
  testId?: string;
  onClose?: () => void;
  children: ReactNode;
  wide?: boolean;
  /** Full-screen page look (profile picker) instead of a floating card. */
  full?: boolean;
}) {
  const isClient = useSyncExternalStore(subscribeNoop, () => true, () => false);

  useEffect(() => {
    if (!onClose) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!isClient) return null;

  if (full) {
    return createPortal(
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        data-testid={testId}
        className="fixed inset-0 z-[60] bg-canvas overflow-y-auto"
      >
        {children}
      </div>,
      document.body,
    );
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[60] bg-ink/60 p-4 flex items-center justify-center overflow-y-auto"
      onClick={(e) => {
        if (onClose && e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        data-testid={testId}
        className={`w-full ${wide ? "max-w-md" : "max-w-sm"} max-h-[calc(100vh-2rem)] overflow-y-auto rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface text-ink p-5 flex flex-col items-center gap-3 shadow-xl`}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}
