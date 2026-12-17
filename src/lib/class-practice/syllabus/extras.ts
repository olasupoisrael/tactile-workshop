// src/lib/class-practice/syllabus/extras.ts
// Extra question makers added to existing sections, kept in their own files
// (one per class) so each section can reach at least three kinds of question
// without rewriting the chapter files. Keys are "chapter number|section title";
// a key that names no section throws, so a typo can't hide questions.
import type { Maker, SyllabusChapter } from "./types";

export type ExtraMakers = Readonly<Record<string, readonly Maker[]>>;

export function withExtras(chapters: readonly SyllabusChapter[], extras: ExtraMakers): SyllabusChapter[] {
  const used = new Set<string>();
  const out = chapters.map((ch) => {
    const sections = ch.sections.map((sec) => {
      const key = `${ch.n}|${sec.title}`;
      const more = extras[key];
      if (!more) return sec;
      used.add(key);
      return { ...sec, makers: [...sec.makers, ...more] };
    });
    return { ...ch, sections };
  });
  const unknown = Object.keys(extras).filter((k) => !used.has(k));
  if (unknown.length > 0) throw new Error(`withExtras: no such section: ${unknown.join("; ")}`);
  return out;
}
