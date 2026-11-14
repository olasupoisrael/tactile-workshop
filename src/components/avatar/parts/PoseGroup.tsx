// src/components/avatar/parts/PoseGroup.tsx
"use client";

import { useEffect, useRef, type ReactNode } from "react";
import {
  animate,
  motion,
  useMotionValue,
} from "motion/react";
import { SPRINGS } from "@/config/motion";
import { useMotionEnabled } from "@/lib/motion-prefs";
import type { Mood } from "../pivots";
import type { SlotTransform } from "./types";

/**
 * Renders an SVG <g transform="..."> element that stays pixel-identical between
 * static SSR sheets (`still`) and live Motion-sprung animations. When given a
 * MotionValue<string>, we subscribe directly to `transform.on("change")` and
 * update the native SVG `transform` attribute instead of CSS `style.transform`,
 * because Motion's SVG renderer forces `style.transformOrigin = "50% 50%"`
 * which conflicts with matrices pre-baked around `(0, 0)`.
 */
export function PoseGroup({
  id,
  transform,
  fill,
  stroke,
  strokeWidth,
  strokeLinecap,
  strokeLinejoin,
  children,
}: {
  id?: string;
  transform: SlotTransform;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  strokeLinecap?: "round" | "butt" | "square";
  strokeLinejoin?: "round" | "miter" | "bevel";
  children?: ReactNode;
}) {
  const svgProps = { id, fill, stroke, strokeWidth, strokeLinecap, strokeLinejoin };

  if (typeof transform === "string") {
    return (
      <g {...svgProps} transform={transform}>
        {children}
      </g>
    );
  }

  return (
    <AnimatedPoseGroup svgProps={svgProps} transform={transform}>
      {children}
    </AnimatedPoseGroup>
  );
}

function AnimatedPoseGroup({
  svgProps,
  transform,
  children,
}: {
  svgProps: {
    id?: string;
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    strokeLinecap?: "round" | "butt" | "square";
    strokeLinejoin?: "round" | "miter" | "bevel";
  };
  transform: Exclude<SlotTransform, string>;
  children?: ReactNode;
}) {
  const groupRef = useRef<SVGGElement>(null);
  const initialTransform = transform.get();

  useEffect(() => {
    const apply = (value: string) => {
      groupRef.current?.setAttribute("transform", value);
    };
    apply(transform.get());
    return transform.on("change", apply);
  }, [transform]);

  return (
    <g ref={groupRef} {...svgProps} transform={initialTransform}>
      {children}
    </g>
  );
}

/**
 * Snappy scale pop when a character's mood flips in animated mode (SPRINGS.snap).
 */
export function MoodSnap({
  mood,
  animated,
  children,
}: {
  mood: Mood;
  animated?: boolean;
  children: ReactNode;
}) {
  if (!animated) {
    return <>{children}</>;
  }
  return <AnimatedMoodSnap mood={mood}>{children}</AnimatedMoodSnap>;
}

function AnimatedMoodSnap({
  mood,
  children,
}: {
  mood: Mood;
  children: ReactNode;
}) {
  const prefersReduced = !useMotionEnabled();
  const scaleX = useMotionValue(1);
  const scaleY = useMotionValue(1);
  const prevMoodRef = useRef(mood);

  useEffect(() => {
    if (prevMoodRef.current === mood) return;
    prevMoodRef.current = mood;
    if (prefersReduced) {
      scaleX.jump(1);
      scaleY.jump(1);
      return;
    }
    scaleX.jump(1.08);
    scaleY.jump(0.72);
    const c1 = animate(scaleX, 1, SPRINGS.snap);
    const c2 = animate(scaleY, 1, SPRINGS.snap);
    return () => {
      c1.stop();
      c2.stop();
    };
  }, [mood, prefersReduced, scaleX, scaleY]);

  return (
    <motion.g
      style={{
        scaleX,
        scaleY,
        transformOrigin: "50% 50%",
        transformBox: "fill-box",
      }}
    >
      {children}
    </motion.g>
  );
}

/**
 * Ground shadow ellipse that shrinks smoothly when the avatar leaps (pose.torsoY < -10).
 */
export function ShadowEllipse({
  cx,
  cy,
  scale,
  fill,
  fillOpacity,
  animated,
}: {
  cx: number;
  cy: number;
  scale: number;
  fill: string;
  fillOpacity: number;
  animated?: boolean;
}) {
  const rx = 52 * scale;
  const ry = 10 * scale;
  if (!animated) {
    return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={fill} fillOpacity={fillOpacity} />;
  }
  return (
    <motion.ellipse
      cx={cx}
      cy={cy}
      initial={false}
      animate={{ rx, ry }}
      transition={SPRINGS.pose}
      fill={fill}
      fillOpacity={fillOpacity}
    />
  );
}
