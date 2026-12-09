// src/app/learn/[lesson]/page.tsx
// "See it first" picture lessons, one page per class chapter (/learn/ss1-solids,
// /learn/ss2-circle-theorems, …). Every lesson is built at deploy time.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonView } from "@/components/lessons/LessonView";
import { getLesson, LESSONS, lessonHref, lessonPracticeHref } from "@/lib/lessons";

export function generateStaticParams() {
  return LESSONS.map((l) => ({ lesson: l.id }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[lesson]">): Promise<Metadata> {
  const lesson = getLesson((await params).lesson);
  if (!lesson) return {};
  const level = lesson.chapterLabel.split(" · ")[0];
  return {
    title: `See it first: ${lesson.title} (${level})`,
    description: lesson.blurb,
    alternates: { canonical: lessonHref(lesson) },
  };
}

export default async function LessonPage({ params }: PageProps<"/learn/[lesson]">) {
  const lesson = getLesson((await params).lesson);
  if (!lesson) notFound();
  return <LessonView lesson={lesson} practiceHref={lessonPracticeHref(lesson)} />;
}
