// src/lib/lessons/index.ts
// "See it first" visual lessons, and which class chapters they teach.
import type { ClassLevel, ClassTrack } from "@/lib/class-practice/types";
import { SS1_SOLIDS_LESSON, type Lesson } from "./ss1-solids";

export type LessonLink = {
  lesson: Lesson;
  href: string;
  /** Class chapters that this lesson teaches (or revises). */
  chapters: readonly { level: ClassLevel; track: ClassTrack; n: number }[];
};

export const LESSONS: readonly LessonLink[] = [
  {
    lesson: SS1_SOLIDS_LESSON,
    href: "/learn/ss1-solids",
    chapters: [
      { level: "ss1", track: "core", n: 18 },
      { level: "ss3", track: "core", n: 7 },
    ],
  },
];

export function findLesson(level: ClassLevel, track: ClassTrack, chapter: number): LessonLink | undefined {
  return LESSONS.find((l) => l.chapters.some((c) => c.level === level && c.track === track && c.n === chapter));
}

export type { Lesson, LessonStep, LessonVisual } from "./ss1-solids";
