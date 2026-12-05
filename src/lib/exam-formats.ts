// src/lib/exam-formats.ts
// Paper formats for the Exam Hall CBT. "quick" is the short daily mock; the
// others match the length and timing of the real objective papers so learners
// practise stamina and pacing, not just topics.
import type { ClassBand, SecondaryFocus } from "./progress-storage";

export type ExamPaperId = "quick" | "common-entrance" | "bece" | "waec" | "waec-further" | "jamb";

export type ExamPaperFormat = {
  id: ExamPaperId;
  title: string;
  count: number;
  durationSeconds: number;
  /** Plain-language note shown in the lobby. */
  note: string;
  /** SSS papers pin the track; JAMB and WAEC Paper 1 are Core Maths only. */
  focus?: SecondaryFocus;
};

const QUICK: Record<ClassBand, ExamPaperFormat> = {
  p1_3: { id: "quick", title: "Primary 1–3 Timed Check", count: 8, durationSeconds: 10 * 60, note: "A short timed check." },
  p4_6: { id: "quick", title: "Common Entrance Quick Mock", count: 10, durationSeconds: 12 * 60, note: "10 questions to warm up." },
  jss: { id: "quick", title: "BECE Quick Mock", count: 12, durationSeconds: 15 * 60, note: "12 questions to warm up." },
  sss: { id: "quick", title: "WAEC / JAMB Quick Mock", count: 15, durationSeconds: 20 * 60, note: "15 questions to warm up." },
};

const FULL: Record<ClassBand, readonly ExamPaperFormat[]> = {
  p1_3: [],
  p4_6: [
    {
      id: "common-entrance",
      title: "Common Entrance Full Practice Paper",
      count: 50,
      durationSeconds: 60 * 60,
      note: "50 questions in 60 minutes: about 70 seconds each.",
    },
  ],
  jss: [
    {
      id: "bece",
      title: "BECE Mathematics Full Practice Paper",
      count: 50,
      durationSeconds: 60 * 60,
      note: "50 objective questions in 60 minutes.",
    },
  ],
  sss: [
    {
      id: "waec",
      title: "WAEC Core Maths Paper 1 (Objectives)",
      count: 50,
      durationSeconds: 90 * 60,
      note: "50 objective questions in 1 hour 30 minutes, like the real Paper 1.",
      focus: "core",
    },
    {
      id: "waec-further",
      title: "WAEC Further Maths Paper 1 (Objectives)",
      count: 40,
      durationSeconds: 90 * 60,
      note: "40 objective questions in 1 hour 30 minutes: pure maths, statistics, vectors and mechanics.",
      focus: "further",
    },
    {
      id: "jamb",
      title: "JAMB UTME Mathematics",
      count: 40,
      durationSeconds: 30 * 60,
      note: "40 questions in 30 minutes: your share of JAMB's 2-hour, four-subject sitting.",
      focus: "core",
    },
  ],
};

export function getExamPaperFormats(band: ClassBand, focus?: SecondaryFocus): ExamPaperFormat[] {
  const all = [QUICK[band], ...FULL[band]];
  if (band !== "sss" || !focus || focus === "all") {
    return all;
  }
  if (focus === "core") {
    return all
      .filter((f) => f.focus !== "further")
      .map((f) =>
        f.id === "quick"
          ? {
              ...f,
              title: "WAEC / JAMB Core Quick Mock",
              note: "15 Core Maths questions to warm up.",
            }
          : f,
      );
  }
  return all
    .filter((f) => f.id === "quick" || f.focus === "further")
    .map((f) =>
      f.id === "quick"
        ? {
            ...f,
            title: "Further Maths Quick Mock",
            note: "15 Further Maths questions to warm up.",
          }
        : f,
    );
}

export function resolveExamPaper(
  band: ClassBand,
  id: ExamPaperId,
  focus?: SecondaryFocus,
): ExamPaperFormat {
  const list = getExamPaperFormats(band, focus);
  return list.find((f) => f.id === id) ?? list[0] ?? QUICK[band];
}
