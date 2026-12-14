"use client";

// Crop box for Snap and solve: drag the box to move it, drag a corner to
// resize it. Works with a finger or a mouse. The box is kept in fractions of
// the picture (0–1) so it doesn't care how big the picture is drawn.
import { useRef, type PointerEvent as ReactPointerEvent } from "react";

export type CropRect = { x: number; y: number; w: number; h: number };

const MIN = 0.08;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

type Drag = { mode: "move" | "nw" | "ne" | "sw" | "se"; startX: number; startY: number; start: CropRect };

export function SnapCrop({
  src,
  rect,
  onChange,
}: {
  src: string;
  rect: CropRect;
  onChange: (r: CropRect) => void;
}) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const drag = useRef<Drag | null>(null);

  function begin(e: ReactPointerEvent<HTMLElement>) {
    e.preventDefault();
    e.stopPropagation();
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture?.(e.pointerId);
    const mode = (el.dataset.mode ?? "move") as Drag["mode"];
    drag.current = { mode, startX: e.clientX, startY: e.clientY, start: rect };
  }

  function move(e: ReactPointerEvent<HTMLElement>) {
    const d = drag.current;
    const box = boxRef.current?.getBoundingClientRect();
    if (!d || !box || box.width === 0) return;
    const dx = (e.clientX - d.startX) / box.width;
    const dy = (e.clientY - d.startY) / box.height;
    const s = d.start;
    if (d.mode === "move") {
      onChange({ ...s, x: clamp(s.x + dx, 0, 1 - s.w), y: clamp(s.y + dy, 0, 1 - s.h) });
      return;
    }
    let { x, y, w, h } = s;
    if (d.mode === "nw" || d.mode === "sw") {
      const nx = clamp(s.x + dx, 0, s.x + s.w - MIN);
      w = s.w + (s.x - nx);
      x = nx;
    } else {
      w = clamp(s.w + dx, MIN, 1 - s.x);
    }
    if (d.mode === "nw" || d.mode === "ne") {
      const ny = clamp(s.y + dy, 0, s.y + s.h - MIN);
      h = s.h + (s.y - ny);
      y = ny;
    } else {
      h = clamp(s.h + dy, MIN, 1 - s.y);
    }
    onChange({ x, y, w, h });
  }

  function end() {
    drag.current = null;
  }

  const handle = (mode: Drag["mode"], pos: string) => (
    <span
      key={mode}
      role="presentation"
      data-testid={`snap-crop-${mode}`}
      data-mode={mode}
      onPointerDown={begin}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      className={`absolute ${pos} w-9 h-9 -m-[18px] flex items-center justify-center touch-none cursor-pointer`}
    >
      <span className="w-5 h-5 rounded-full bg-danfo border-[3px] border-ink shadow" />
    </span>
  );

  return (
    <div
      ref={boxRef}
      data-testid="snap-crop"
      className="relative mx-auto w-fit max-w-full overflow-hidden rounded-xl select-none touch-none bg-ink"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- a local photo the learner just picked */}
      <img
        src={src}
        alt="Your photo. Move the box onto one question."
        draggable={false}
        className="block max-w-full max-h-[62vh] w-auto h-auto pointer-events-none"
      />
      <div
        role="presentation"
        data-mode="move"
        data-testid="snap-crop-box"
        onPointerDown={begin}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        className="absolute border-[3px] border-danfo touch-none cursor-move"
        style={{
          left: `${rect.x * 100}%`,
          top: `${rect.y * 100}%`,
          width: `${rect.w * 100}%`,
          height: `${rect.h * 100}%`,
          boxShadow: "0 0 0 9999px rgba(15, 23, 42, 0.55)",
        }}
      >
        {handle("nw", "left-0 top-0")}
        {handle("ne", "right-0 top-0")}
        {handle("sw", "left-0 bottom-0")}
        {handle("se", "right-0 bottom-0")}
      </div>
    </div>
  );
}

/** Cuts the crop out of the picture and shrinks it to at most 1600px, as base64 JPEG (no data: prefix). */
export async function cropToJpegBase64(img: HTMLImageElement, rect: CropRect, maxSide = 1600): Promise<string> {
  const sw = img.naturalWidth * rect.w;
  const sh = img.naturalHeight * rect.h;
  const scale = Math.min(1, maxSide / Math.max(sw, sh));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(sw * scale));
  canvas.height = Math.max(1, Math.round(sh * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, img.naturalWidth * rect.x, img.naturalHeight * rect.y, sw, sh, 0, 0, canvas.width, canvas.height);
  const url = canvas.toDataURL("image/jpeg", 0.85);
  return url.slice(url.indexOf(",") + 1);
}
