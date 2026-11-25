// src/components/session/ScratchpadDrawer.tsx
// Lightweight offline rough-work canvas + quick notes pad for multi-step calculations
// (pointer-events finger/mouse drawing in CAST Ink/Adire, undo, clear, zero dependencies).
"use client";

import { useEffect, useId, useRef, useState } from "react";
import { PALETTE, UI_SURFACES } from "@/config/palette";

type Stroke = {
  color: string;
  points: Array<{ x: number; y: number }>;
};

export function ScratchpadDrawer({
  open,
  title,
  onClose,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [penColor, setPenColor] = useState<"ink" | "adire">("ink");
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [notes, setNotes] = useState("");
  const notesId = useId();

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Clean daylight paper grid in subtle ink/8
    ctx.fillStyle = UI_SURFACES.surface;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = PALETTE.ink;
    ctx.globalAlpha = 0.08;
    ctx.lineWidth = 1;
    for (let x = 24; x < canvas.width; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 24; y < canvas.height; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    for (const stroke of strokes) {
      if (stroke.points.length < 2) continue;
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(stroke.points[0]!.x, stroke.points[0]!.y);
      for (let i = 1; i < stroke.points.length; i++) {
        ctx.lineTo(stroke.points[i]!.x, stroke.points[i]!.y);
      }
      ctx.stroke();
    }
  }, [open, strokes]);

  if (!open) return null;

  function getPoint(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getPoint(e);
    const color = penColor === "ink" ? PALETTE.ink : PALETTE.adire;
    setStrokes((prev) => [...prev, { color, points: [pt, pt] }]);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    const pt = getPoint(e);
    setStrokes((prev) => {
      if (prev.length === 0) return prev;
      const copy = [...prev];
      const last = copy[copy.length - 1]!;
      copy[copy.length - 1] = { ...last, points: [...last.points, pt] };
      return copy;
    });
  }

  function handlePointerUp() {
    drawingRef.current = false;
  }

  return (
    <section
      aria-label="Rough work scratchpad"
      data-testid="scratchpad-drawer"
      className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-3 sm:p-4 flex flex-col gap-2.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-display font-extrabold text-xs text-ink">
          {title} · Finger / Mouse Canvas
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-pressed={penColor === "ink"}
            onClick={() => setPenColor("ink")}
            className={`min-h-[40px] min-w-[44px] rounded-xl border-2 px-2.5 py-1 font-display text-xs font-extrabold cursor-pointer ${penColor === "ink"
              ? "border-ink-lip bg-ink text-danfo"
              : "border-line bg-surface-soft text-ink hover:bg-danfo/20"
              }`}
          >
            Ink
          </button>
          <button
            type="button"
            aria-pressed={penColor === "adire"}
            onClick={() => setPenColor("adire")}
            className={`min-h-[40px] min-w-[44px] rounded-xl border-2 px-2.5 py-1 font-display text-xs font-extrabold cursor-pointer ${penColor === "adire"
              ? "border-adire-lip bg-adire text-chalk"
              : "border-line bg-surface-soft text-ink hover:bg-danfo/20"
              }`}
          >
            Blue
          </button>
          <button
            type="button"
            disabled={strokes.length === 0}
            onClick={() => setStrokes((prev) => prev.slice(0, -1))}
            className="min-h-[40px] min-w-[44px] rounded-xl border-2 border-line bg-surface-soft text-ink px-2.5 py-1 font-display text-xs font-extrabold cursor-pointer hover:bg-danfo/20 disabled:opacity-40"
          >
            Undo
          </button>
          <button
            type="button"
            disabled={strokes.length === 0 && !notes}
            onClick={() => {
              setStrokes([]);
              setNotes("");
            }}
            className="min-h-[40px] min-w-[44px] rounded-xl border-2 border-line bg-surface-soft text-ink px-2.5 py-1 font-display text-xs font-extrabold cursor-pointer hover:bg-danfo/30 disabled:opacity-40"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Hide scratchpad"
            className="min-h-[40px] min-w-[44px] rounded-xl border-2 border-line-strong bg-surface-soft text-ink px-2.5 py-1 font-display text-xs font-extrabold cursor-pointer hover:bg-ink hover:text-danfo"
          >
            Hide
          </button>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={640}
        height={220}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="w-full h-44 sm:h-52 rounded-xl border-2 border-line-strong touch-none cursor-crosshair bg-surface"
      />

      <div className="flex flex-col gap-1">
        <label htmlFor={notesId} className="sr-only">
          Typed rough work notes
        </label>
        <input
          id={notesId}
          name="rough-work-notes"
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Optional typed rough work (e.g. 2x + 5 = 17 => 2x = 12)"
          className="min-h-[44px] w-full rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-2 font-mono text-xs font-bold text-ink placeholder:text-ink/50 focus-visible:outline-2 focus-visible:outline-adire"
        />
      </div>
    </section>
  );
}
