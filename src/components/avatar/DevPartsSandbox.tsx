// src/components/avatar/DevPartsSandbox.tsx
// Interactive Motion-sprung <Avatar /> switcher for /dev/parts (Gate 2).
"use client";

import { useState } from "react";
import Link from "next/link";
import * as ToggleGroup from "@radix-ui/react-toggle-group";
import { Avatar } from "@/components/avatar/Avatar";
import { PEOPLE, type NamedPersonId } from "@/components/avatar/people";
import { MOODS, POSES, type Mood, type Pose } from "@/components/avatar/pivots";
import { MotionToggle } from "@/components/motion/MotionControls";
import { type Token } from "@/config/palette";
import { usePupilPerson } from "@/lib/pupil-storage";

type CastKey = NamedPersonId | "pupil";

const CAST_OPTIONS: readonly { key: CastKey; label: string }[] = [
  { key: "conductor-seyi", label: PEOPLE["conductor-seyi"].name },
  { key: "mama-ngozi", label: PEOPLE["mama-ngozi"].name },
  { key: "coach-musa", label: PEOPLE["coach-musa"].name },
  { key: "mr-bello", label: PEOPLE["mr-bello"].name },
  { key: "engr-ada", label: PEOPLE["engr-ada"].name },
  { key: "tech-amina", label: PEOPLE["tech-amina"].name },
  { key: "pupil", label: "Pupil" },
];

const STAGE_BGS: readonly Token[] = ["chalk", "adire", "danfo"];

const btnClass =
  "border-2 border-ink px-2.5 py-1 font-mono text-xs font-bold cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire";

export function DevPartsSandbox() {
  const pupilSpec = usePupilPerson();
  const [castKey, setCastKey] = useState<CastKey>("conductor-seyi");
  const [pose, setPose] = useState<Pose>("idle");
  const [mood, setMood] = useState<Mood>("neutral");
  const [bg, setBg] = useState<Token>("chalk");

  const bgClass =
    bg === "adire" ? "bg-adire text-chalk" : bg === "danfo" ? "bg-danfo text-ink" : "bg-chalk text-ink";

  const avatarProps =
    castKey === "pupil"
      ? { person: pupilSpec }
      : { who: castKey };

  return (
    <section
      aria-label="Live spring avatar stage"
      data-testid="live-spring-sandbox"
      className="flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink pb-1">
        <h2 className="font-display text-lg sm:text-2xl">
          0. Live Spring Stage (&lt;Avatar /&gt;)
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <MotionToggle compact />
          <Link
            href="/pupil"
            className="border-2 border-ink bg-danfo text-ink px-2.5 py-1 font-mono text-xs font-bold uppercase hover:bg-ink hover:text-danfo"
          >
            Open /pupil creator
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[0.85fr_1.15fr] border-2 border-ink bg-chalk">
        {/* Live Animated Preview (240px + 48px) */}
        <div
          className={`flex items-end justify-center gap-6 p-6 min-h-[290px] border-b-2 lg:border-b-0 lg:border-r-2 border-ink ${bgClass}`}
          data-testid="sandbox-stage"
          data-cast={castKey}
          data-pose={pose}
          data-mood={mood}
          data-bg={bg}
        >
          <Avatar {...avatarProps} pose={pose} mood={mood} height={240} />
          <div className="flex flex-col items-center gap-1">
            <Avatar {...avatarProps} pose={pose} mood={mood} height={48} />
            <span className="font-mono text-[10px] font-bold">48px</span>
          </div>
        </div>

        {/* Switcher Controls */}
        <div className="p-4 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <span id="sandbox-cast-label" className="font-mono text-xs font-bold uppercase">
              Person
            </span>
            <ToggleGroup.Root
              type="single"
              aria-labelledby="sandbox-cast-label"
              value={castKey}
              onValueChange={(val) => {
                if (val && CAST_OPTIONS.some((c) => c.key === val)) {
                  setCastKey(val as CastKey);
                }
              }}
              className="flex flex-wrap gap-1.5"
            >
              {CAST_OPTIONS.map((opt) => (
                <ToggleGroup.Item
                  key={opt.key}
                  value={opt.key}
                  className={`${btnClass} ${
                    castKey === opt.key ? "bg-ink text-danfo" : "bg-chalk text-ink hover:bg-danfo"
                  }`}
                >
                  {opt.key === "pupil" && pupilSpec.name !== "Pupil"
                    ? `Pupil (${pupilSpec.name})`
                    : opt.label}
                </ToggleGroup.Item>
              ))}
            </ToggleGroup.Root>
          </div>

          <div className="flex flex-col gap-1.5">
            <span id="sandbox-pose-label" className="font-mono text-xs font-bold uppercase">
              Pose (SPRINGS.pose)
            </span>
            <ToggleGroup.Root
              type="single"
              aria-labelledby="sandbox-pose-label"
              value={pose}
              onValueChange={(val) => {
                if ((POSES as readonly string[]).includes(val)) setPose(val as Pose);
              }}
              className="flex flex-wrap gap-1.5"
            >
              {POSES.map((p) => (
                <ToggleGroup.Item
                  key={p}
                  value={p}
                  className={`${btnClass} ${
                    pose === p ? "bg-ink text-danfo" : "bg-chalk text-ink hover:bg-danfo"
                  }`}
                >
                  {p}
                </ToggleGroup.Item>
              ))}
            </ToggleGroup.Root>
          </div>

          <div className="flex flex-col gap-1.5">
            <span id="sandbox-mood-label" className="font-mono text-xs font-bold uppercase">
              Mood (SPRINGS.snap)
            </span>
            <ToggleGroup.Root
              type="single"
              aria-labelledby="sandbox-mood-label"
              value={mood}
              onValueChange={(val) => {
                if ((MOODS as readonly string[]).includes(val)) setMood(val as Mood);
              }}
              className="flex flex-wrap gap-1.5"
            >
              {MOODS.map((m) => (
                <ToggleGroup.Item
                  key={m}
                  value={m}
                  className={`${btnClass} ${
                    mood === m ? "bg-ink text-danfo" : "bg-chalk text-ink hover:bg-danfo"
                  }`}
                >
                  {m}
                </ToggleGroup.Item>
              ))}
            </ToggleGroup.Root>
          </div>

          <div className="flex flex-col gap-1.5">
            <span id="sandbox-bg-label" className="font-mono text-xs font-bold uppercase">
              Background
            </span>
            <ToggleGroup.Root
              type="single"
              aria-labelledby="sandbox-bg-label"
              value={bg}
              onValueChange={(val) => {
                if ((STAGE_BGS as readonly string[]).includes(val)) setBg(val as Token);
              }}
              className="flex flex-wrap gap-1.5"
            >
              {STAGE_BGS.map((tok) => (
                <ToggleGroup.Item
                  key={tok}
                  value={tok}
                  className={`${btnClass} uppercase ${
                    bg === tok ? "bg-ink text-danfo" : "bg-chalk text-ink hover:bg-danfo"
                  }`}
                >
                  {tok}
                </ToggleGroup.Item>
              ))}
            </ToggleGroup.Root>
          </div>
        </div>
      </div>
    </section>
  );
}
