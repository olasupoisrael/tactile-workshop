// src/lib/lessons/index.ts
// "See it first" visual lessons, and which class chapters they teach.
import { SYLLABUS_CHAPTER_INDEX, SYLLABUS_CHAPTER_TERMS } from "@/lib/class-practice/chapter-index";
import type { ClassLevel, ClassTrack } from "@/lib/class-practice/types";
import { SS1_CONSTRUCTIONS_LESSON, SS1_QUADS_LOCI_LESSON } from "./ss1-constructions";
import { SS1_PLANE_MENSURATION_LESSON } from "./ss1-mensuration";
import { SS1_SOLIDS_LESSON } from "./ss1-solids";
import { SS1_PARALLELOGRAMS_LESSON, SS1_TRIANGLE_THEOREMS_LESSON } from "./ss1-theorems";
import { SS1_TRIG_GRAPHS_LESSON, SS1_TRIG_RATIOS_LESSON } from "./ss1-trig";
import { SS2_BEARINGS_LESSON } from "./ss2-bearings";
import { SS3_COORDINATES_LESSON, SS3_STRAIGHT_LINE_LESSON } from "./ss3-coordinates";
import { SS3_LATITUDE_LESSON } from "./ss3-globe";
import { JSS1_LESSONS } from "./jss1-shapes";
import { JSS2_LESSONS } from "./jss2-shapes";
import { JSS3_LESSONS } from "./jss3-shapes";
import { PRIMARY_LESSONS_1 } from "./primary-shapes-1";
import { PRIMARY_LESSONS_2 } from "./primary-shapes-2";
import { SS3_TRIG_GRAPHS_LESSON } from "./ss3-trig-graphs";
import { SS2_CHORDS_LESSON, SS2_CIRCLE_THEOREMS_LESSON } from "./ss2-circles";
import { SS2_SINE_COSINE_LESSON } from "./ss2-trig";
import type { Lesson } from "./types";

export const LESSONS: readonly Lesson[] = [
  SS1_CONSTRUCTIONS_LESSON,
  SS1_QUADS_LOCI_LESSON,
  SS1_TRIANGLE_THEOREMS_LESSON,
  SS1_PARALLELOGRAMS_LESSON,
  SS1_TRIG_RATIOS_LESSON,
  SS1_TRIG_GRAPHS_LESSON,
  SS1_PLANE_MENSURATION_LESSON,
  SS1_SOLIDS_LESSON,
  SS2_CHORDS_LESSON,
  SS2_CIRCLE_THEOREMS_LESSON,
  SS2_SINE_COSINE_LESSON,
  SS2_BEARINGS_LESSON,
  SS3_TRIG_GRAPHS_LESSON,
  ...JSS1_LESSONS,
  ...JSS2_LESSONS,
  ...JSS3_LESSONS,
  ...PRIMARY_LESSONS_1,
  ...PRIMARY_LESSONS_2,
  SS3_LATITUDE_LESSON,
  SS3_COORDINATES_LESSON,
  SS3_STRAIGHT_LINE_LESSON,
];

export const lessonHref = (lesson: Lesson) => `/learn/${lesson.id}`;

export function getLesson(id: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === id);
}

/** Every class chapter a lesson teaches or revises. */
export function lessonChapters(lesson: Lesson): { level: ClassLevel; track: ClassTrack; n: number }[] {
  return [{ level: lesson.level, track: lesson.track, n: lesson.chapter }, ...(lesson.alsoFor ?? [])];
}

export function findLesson(level: ClassLevel, track: ClassTrack, chapter: number): { lesson: Lesson; href: string } | undefined {
  const lesson = LESSONS.find((l) => lessonChapters(l).some((c) => c.level === level && c.track === track && c.n === chapter));
  return lesson ? { lesson, href: lessonHref(lesson) } : undefined;
}

/** Practice for the whole chapter in the question bank. */
export function lessonPracticeHref(lesson: Lesson): string {
  const key = `${lesson.level}:${lesson.track}`;
  const title = SYLLABUS_CHAPTER_INDEX[key]?.[lesson.chapter];
  const term = SYLLABUS_CHAPTER_TERMS[key]?.[lesson.chapter];
  const params = new URLSearchParams({ mode: "class", level: lesson.level, track: lesson.track });
  if (title && term) {
    params.set("term", String(term));
    params.set("topic", title);
  }
  return `/past-questions?${params.toString()}`;
}

export type { Lesson, LessonStep, LessonVisual } from "./types";
