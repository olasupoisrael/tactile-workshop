// src/lib/past-questions/to-problem.ts
// Turns exam-bank and class-practice items into GeneratedProblems for the CBT
// and Study Pod runners. Kept apart from past-questions/index so a page can use
// it without bundling every class syllabus.
import type { GeneratedProblem } from "@/lib/curriculum/types";
import type { ClassBand } from "@/lib/progress-storage";
import { describeClassItem } from "@/lib/class-practice/query";
import { CLASS_LEVEL_META, type ClassQuestion } from "@/lib/class-practice/types";
import { EXAM_BOARD_BAND, describeSource, trackOf, type BankTrack } from "./bank-query";
import type { BankItem, PastQuestion } from "./types";

const OPTION_IDS = ["a", "b", "c", "d"] as const;

function itemToProblem(
  q: BankItem,
  meta: { band: ClassBand; track?: BankTrack; topicId: string; tag: string },
): GeneratedProblem {
  const both = (text: string) => ({ en: text, pcm: text });
  return {
    instanceId: `bank-${q.id}`,
    worldId: "exam-hall",
    hostId: "mr-bello",
    band: meta.band,
    track: meta.band === "sss" ? (meta.track ?? "core") : undefined,
    topicId: meta.topicId,
    nerdcTag: meta.tag,
    topicLabel: both(q.topic),
    prompt: both(q.prompt),
    hint: both(q.steps[0] ?? ""),
    workingSteps: {
      en: q.tip ? [...q.steps, `Quick trick: ${q.tip}`] : q.steps,
      pcm: q.tip ? [...q.steps, `Quick trick: ${q.tip}`] : q.steps,
    },
    rightReaction: both("Correct!"),
    wrongReaction: both("Not quite. Check the worked steps."),
    ...(q.board ? { board: q.board } : {}),
    interaction: {
      kind: "choice",
      options: q.options.map((text, i) => ({ id: OPTION_IDS[i], text: both(text) })),
      correctId: OPTION_IDS[q.answerIndex],
    },
    displayAnswer: q.options[q.answerIndex],
  };
}

/** Wraps a bank item as a multiple-choice GeneratedProblem for the CBT runner. */
export function bankQuestionToProblem(q: PastQuestion): GeneratedProblem {
  return itemToProblem(q, {
    band: EXAM_BOARD_BAND[q.exam],
    track: trackOf(q),
    topicId: `bank-${q.exam}${q.track === "further" ? "-further" : ""}`,
    tag: describeSource(q),
  });
}

/** Wraps a class-practice item for the CBT runner. */
export function classQuestionToProblem(q: ClassQuestion): GeneratedProblem {
  return itemToProblem(q, {
    band: CLASS_LEVEL_META[q.level].band,
    track: q.track,
    topicId: `class-${q.level}${q.track === "further" ? "-further" : ""}`,
    tag: describeClassItem(q),
  });
}
