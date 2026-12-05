// src/lib/scheme-of-work.ts
// Term-and-week planner for teachers. Spreads each class band's topics across
// three 12-week terms, rotating through the worlds so every term touches
// number, algebra, geometry and statistics. Weeks 11–12 of each term are
// revision (Exam Hall mixed practice). This is a suggested order: teachers can
// still pick any topic by hand.
import { WORLD_META_MAP } from "@/lib/curriculum/world-meta";
import type { ClassBand, WorldId } from "./progress-storage";

export const TERMS = [1, 2, 3] as const;
export type Term = (typeof TERMS)[number];
export const WEEKS_PER_TERM = 12;
export const TEACHING_WEEKS_PER_TERM = 10;

export const TERM_LABELS: Record<Term, string> = {
  1: "First Term",
  2: "Second Term",
  3: "Third Term",
};

const WORLD_ORDER: readonly WorldId[] = [
  "market",
  "motor-park",
  "football",
  "workshop",
  "solar-lab",
  "tailor",
  "clinic",
];

export type SchemeWeek = {
  term: Term;
  week: number;
  worldId: WorldId;
  topicId?: string;
  topicLabel: string;
  revision: boolean;
};

/** Topics for a band in round-robin world order (topic 1 of each world, then topic 2, …). */
export function getSchemeTopicSequence(band: ClassBand): Array<{ worldId: WorldId; topicId: string; label: string }> {
  const lists = WORLD_ORDER.map((w) => ({ w, topics: WORLD_META_MAP[w].bandTopics[band] }));
  const longest = Math.max(...lists.map((l) => l.topics.length));
  const seq: Array<{ worldId: WorldId; topicId: string; label: string }> = [];
  for (let i = 0; i < longest; i++) {
    for (const { w, topics } of lists) {
      const t = topics[i];
      if (t) seq.push({ worldId: w, topicId: t.id, label: t.label.en });
    }
  }
  return seq;
}

export function getSchemeWeek(band: ClassBand, term: Term, week: number): SchemeWeek {
  const w = Math.min(Math.max(1, Math.trunc(week)), WEEKS_PER_TERM);
  if (w > TEACHING_WEEKS_PER_TERM) {
    return {
      term,
      week: w,
      worldId: "exam-hall",
      topicLabel: `${TERM_LABELS[term]} revision (mixed topics)`,
      revision: true,
    };
  }
  const seq = getSchemeTopicSequence(band);
  const index = ((term - 1) * TEACHING_WEEKS_PER_TERM + (w - 1)) % Math.max(1, seq.length);
  const item = seq[index];
  return { term, week: w, worldId: item.worldId, topicId: item.topicId, topicLabel: item.label, revision: false };
}

export function getSchemeTerm(band: ClassBand, term: Term): SchemeWeek[] {
  return Array.from({ length: WEEKS_PER_TERM }, (_, i) => getSchemeWeek(band, term, i + 1));
}
