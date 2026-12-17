// src/lib/class-practice/prerequisites.ts
// "Revise the basics": for each chapter, the earlier chapter(s) it builds on,
// so a learner who is struggling can be pointed to the right foundation
// (like IXL's building-block skills). Rules, checked by tests:
// - a prerequisite is in the same class or an earlier one, never a later one;
// - it is at most one school stage down (SSS → JSS, JSS → upper Primary),
//   so an SSS learner is never sent to Primary work;
// - SSS Further Maths may point to SSS Core Maths.
// Keys and values are "level:track:chapter", e.g. "ss2:core:4".
import { SYLLABUS_CHAPTER_INDEX, SYLLABUS_CHAPTER_TERMS } from "./chapter-index";
import { CLASS_LEVEL_META, type ClassLevel, type ClassTrack, type Term } from "./types";

const P: Record<string, readonly string[]> = {
  // ---- Primary 4–6 (earlier primary classes) ----
  "p4:core:1": ["p3:core:1"],
  "p4:core:5": ["p3:core:5", "p3:core:6"],
  "p4:core:6": ["p3:core:8"],
  "p4:core:7": ["p3:core:9"],
  "p4:core:8": ["p4:core:6"],
  "p4:core:9": ["p4:core:7"],
  "p4:core:10": ["p3:core:4"],
  "p4:core:11": ["p4:core:10"],
  "p4:core:12": ["p4:core:6"],
  "p4:core:14": ["p3:core:11"],
  "p4:core:16": ["p3:core:12"],
  "p4:core:18": ["p3:core:14"],
  "p4:core:19": ["p3:core:15"],
  "p4:core:20": ["p3:core:17"],
  "p4:core:21": ["p3:core:18"],
  "p5:core:1": ["p4:core:1"],
  "p5:core:2": ["p4:core:4"],
  "p5:core:3": ["p4:core:5"],
  "p5:core:4": ["p4:core:6", "p4:core:7"],
  "p5:core:5": ["p4:core:9"],
  "p5:core:6": ["p4:core:10"],
  "p5:core:7": ["p4:core:10"],
  "p5:core:8": ["p4:core:10", "p4:core:8"],
  "p5:core:9": ["p5:core:8"],
  "p5:core:10": ["p4:core:12"],
  "p5:core:13": ["p4:core:11"],
  "p5:core:16": ["p3:core:13"],
  "p5:core:17": ["p4:core:18"],
  "p5:core:18": ["p4:core:20"],
  "p5:core:19": ["p4:core:19"],
  "p5:core:22": ["p4:core:21"],
  "p5:core:23": ["p5:core:21"],
  "p5:core:24": ["p4:core:22"],
  "p5:core:27": ["p4:core:23"],
  "p5:core:28": ["p4:core:23"],
  "p6:core:1": ["p5:core:1"],
  "p6:core:3": ["p5:core:4"],
  "p6:core:4": ["p5:core:4"],
  "p6:core:5": ["p4:core:8", "p4:core:9"],
  "p6:core:6": ["p5:core:8"],
  "p6:core:7": ["p5:core:4"],
  "p6:core:9": ["p5:core:12"],
  "p6:core:10": ["p5:core:7"],
  "p6:core:11": ["p5:core:13"],
  "p6:core:12": ["p5:core:10"],
  "p6:core:13": ["p5:core:14"],
  "p6:core:14": ["p5:core:10"],
  "p6:core:16": ["p5:core:16", "p5:core:17"],
  "p6:core:18": ["p5:core:26"],
  "p6:core:19": ["p5:core:21"],
  "p6:core:20": ["p5:core:22"],
  "p6:core:21": ["p5:core:19"],
  "p6:core:22": ["p5:core:18"],
  "p6:core:23": ["p5:core:28"],

  // ---- JSS 1 (upper Primary) ----
  "jss1:core:1": ["p6:core:1"],
  "jss1:core:2": ["p6:core:5"],
  "jss1:core:3": ["p6:core:18"],
  "jss1:core:4": ["p6:core:6"],
  "jss1:core:5": ["p6:core:6", "p6:core:11"],
  "jss1:core:6": ["p6:core:3", "p6:core:4"],
  "jss1:core:7": ["p5:core:11"],
  "jss1:core:8": ["p5:core:8", "p5:core:9"],
  "jss1:core:9": ["p6:core:9"],
  "jss1:core:10": ["p5:core:26"],
  "jss1:core:11": ["p6:core:13"],
  "jss1:core:12": ["jss1:core:11"],
  "jss1:core:13": ["p6:core:13"],
  "jss1:core:14": ["p6:core:20"],
  "jss1:core:15": ["p6:core:16"],
  "jss1:core:16": ["p6:core:16"],
  "jss1:core:17": ["p5:core:24"],
  "jss1:core:18": ["p6:core:22"],
  "jss1:core:19": ["p5:core:23"],
  "jss1:core:20": ["p6:core:19"],
  "jss1:core:21": ["p6:core:23"],
  "jss1:core:22": ["p5:core:27"],
  "jss1:core:23": ["p5:core:28"],

  // ---- JSS 2 ----
  "jss2:core:1": ["jss1:core:1", "p6:core:12"],
  "jss2:core:2": ["jss1:core:1"],
  "jss2:core:3": ["jss1:core:2", "p5:core:10"],
  "jss2:core:4": ["p6:core:10", "p6:core:11"],
  "jss2:core:5": ["jss1:core:5"],
  "jss2:core:6": ["jss1:core:5", "p6:core:11"],
  "jss2:core:7": ["jss1:core:9"],
  "jss2:core:8": ["jss1:core:7"],
  "jss2:core:9": ["jss1:core:22"],
  "jss2:core:10": ["jss1:core:12"],
  "jss2:core:11": ["jss1:core:13"],
  "jss2:core:12": ["jss1:core:13", "jss1:core:7"],
  "jss2:core:13": ["jss1:core:13", "jss1:core:7"],
  "jss2:core:14": ["jss1:core:14"],
  "jss2:core:15": ["p6:core:8"],
  "jss2:core:16": ["jss1:core:20", "jss1:core:14"],
  "jss2:core:17": ["jss1:core:20"],
  "jss2:core:18": ["p6:core:19", "jss1:core:20"],
  "jss2:core:19": ["jss2:core:3", "p6:core:14"],
  "jss2:core:20": ["jss1:core:19"],
  "jss2:core:21": ["jss1:core:22"],
  "jss2:core:22": ["p6:core:23"],

  // ---- JSS 3 ----
  "jss3:core:1": ["jss1:core:10"],
  "jss3:core:2": ["jss2:core:11"],
  "jss3:core:3": ["jss2:core:4"],
  "jss3:core:4": ["jss2:core:6"],
  "jss3:core:5": ["jss2:core:3", "jss1:core:4"],
  "jss3:core:6": ["jss1:core:10"],
  "jss3:core:7": ["jss2:core:10"],
  "jss3:core:8": ["jss2:core:10"],
  "jss3:core:9": ["jss2:core:11", "jss1:core:8"],
  "jss3:core:10": ["jss2:core:11"],
  "jss3:core:11": ["jss2:core:11"],
  "jss3:core:12": ["jss2:core:14", "jss2:core:15"],
  "jss3:core:13": ["jss3:core:12", "jss1:core:18"],
  "jss3:core:14": ["jss2:core:19"],
  "jss3:core:15": ["jss2:core:19"],
  "jss3:core:16": ["jss1:core:16"],
  "jss3:core:17": ["jss2:core:20"],
  "jss3:core:18": ["jss1:core:23"],
  "jss3:core:19": ["jss2:core:21"],

  // ---- SSS 1 Core (JSS) ----
  "ss1:core:1": ["jss3:core:1", "jss1:core:3"],
  "ss1:core:2": ["jss1:core:2"],
  "ss1:core:3": ["jss2:core:1"],
  "ss1:core:4": ["ss1:core:3", "jss2:core:1"],
  "ss1:core:6": ["ss1:core:5"],
  "ss1:core:7": ["jss3:core:11", "jss3:core:3"],
  "ss1:core:8": ["jss3:core:8"],
  "ss1:core:10": ["ss1:core:9"],
  "ss1:core:11": ["jss3:core:17"],
  "ss1:core:12": ["jss3:core:17"],
  "ss1:core:13": ["jss2:core:16"],
  "ss1:core:14": ["jss2:core:14"],
  "ss1:core:15": ["jss3:core:14", "jss3:core:15"],
  "ss1:core:16": ["ss1:core:15"],
  "ss1:core:17": ["jss3:core:16"],
  "ss1:core:18": ["jss1:core:18", "jss3:core:13"],
  "ss1:core:19": ["jss3:core:19", "jss3:core:18"],
  "ss1:core:20": ["jss3:core:18"],

  // ---- SSS 2 Core ----
  "ss2:core:1": ["ss1:core:4", "jss2:core:1"],
  "ss2:core:2": ["jss2:core:7"],
  "ss2:core:3": ["ss1:core:3", "jss3:core:10"],
  "ss2:core:4": ["jss3:core:8", "ss1:core:8"],
  "ss2:core:5": ["jss3:core:10", "ss1:core:8"],
  "ss2:core:6": ["jss2:core:13"],
  "ss2:core:7": ["ss1:core:9"],
  "ss2:core:8": ["jss2:core:12"],
  "ss2:core:9": ["jss3:core:9", "jss3:core:7"],
  "ss2:core:10": ["ss1:core:13", "jss2:core:19"],
  "ss2:core:11": ["ss1:core:13"],
  "ss2:core:12": ["jss3:core:15", "ss1:core:15"],
  "ss2:core:13": ["jss2:core:18"],
  "ss2:core:14": ["jss3:core:19"],
  "ss2:core:15": ["jss3:core:18"],
  "ss2:core:16": ["ss2:core:15", "jss3:core:18"],
  "ss2:core:17": ["jss3:core:19"],
  "ss2:core:18": ["jss2:core:22"],

  // ---- SSS 3 Core ----
  "ss3:core:1": ["jss3:core:5", "jss2:core:3"],
  "ss3:core:2": ["jss3:core:10"],
  "ss3:core:3": ["ss1:core:4", "ss2:core:1"],
  "ss3:core:4": ["jss3:core:4", "jss2:core:6"],
  "ss3:core:5": ["jss3:core:8", "jss3:core:10"],
  "ss3:core:6": ["ss1:core:16"],
  "ss3:core:7": ["ss1:core:18"],
  "ss3:core:8": ["ss1:core:17", "ss1:core:15"],
  "ss3:core:9": ["jss2:core:13", "jss2:core:19"],
  "ss3:core:10": ["jss2:core:13"],
  "ss3:core:11": ["jss2:core:12", "ss2:core:8"],
  "ss3:core:12": ["ss2:core:6"],
  "ss3:core:13": ["ss3:core:12"],
  "ss3:core:14": ["ss1:core:2"],
  "ss3:core:15": ["ss1:core:5"],
  "ss3:core:16": ["ss1:core:1", "jss3:core:5"],
  "ss3:core:17": ["jss2:core:13"],
  "ss3:core:18": ["ss1:core:17", "ss1:core:18"],
  "ss3:core:19": ["ss1:core:11", "ss1:core:13"],
  "ss3:core:20": ["ss1:core:17", "ss1:core:18"],
  "ss3:core:21": ["ss2:core:16", "ss2:core:18"],
  // Vectors and transformations: coordinates (gradient, straight line), Pythagoras, bearings.
  "ss3:core:22": ["ss3:core:9", "ss2:core:13", "jss3:core:12"],

  // ---- SSS 1 Further Maths ----
  "ss1:further:1": ["ss1:core:5"],
  "ss1:further:2": ["ss1:core:2", "ss1:core:5"],
  "ss1:further:3": ["ss1:core:3", "ss1:core:4"],
  "ss1:further:4": ["jss3:core:5"],
  "ss1:further:5": ["ss1:core:3", "jss3:core:10"],
  "ss1:further:6": ["jss2:core:12"],
  "ss1:further:7": ["ss1:core:5"],
  "ss1:further:8": ["ss1:core:9"],
  "ss1:further:10": ["ss1:core:15", "ss1:core:16"],
  "ss1:further:12": ["jss2:core:13"],
  "ss1:further:14": ["jss2:core:18"],
  "ss1:further:15": ["ss1:further:14"],
  "ss1:further:16": ["ss1:further:14"],
  "ss1:further:17": ["jss3:core:19"],
  "ss1:further:18": ["jss3:core:18"],
  "ss1:further:19": ["ss1:further:18"],

  // ---- SSS 2 Further Maths ----
  "ss2:further:1": ["ss1:core:8"],
  "ss2:further:2": ["jss3:core:8"],
  "ss2:further:3": ["ss1:further:8"],
  "ss2:further:4": ["ss2:further:3"],
  "ss2:further:5": ["jss2:core:22"],
  "ss2:further:6": ["jss2:core:10", "ss2:further:5"],
  "ss2:further:7": ["ss1:further:10"],
  "ss2:further:8": ["ss2:further:7"],
  "ss2:further:9": ["ss2:core:6", "ss1:further:12"],
  "ss2:further:10": ["ss2:further:9"],
  "ss2:further:11": ["ss1:further:12", "ss2:core:10"],
  "ss2:further:12": ["ss2:further:5"],
  "ss2:further:13": ["ss1:further:16"],
  "ss2:further:14": ["ss1:further:15"],
  "ss2:further:15": ["ss2:further:14"],
  "ss2:further:16": ["ss2:further:14"],
  "ss2:further:17": ["ss1:further:20"],

  // ---- SSS 3 Further Maths ----
  "ss3:further:1": ["ss1:further:6"],
  "ss3:further:2": ["ss3:core:2"],
  "ss3:further:3": ["ss3:further:2"],
  "ss3:further:4": ["ss3:further:2"],
  "ss3:further:5": ["ss2:core:9"],
  "ss3:further:6": ["ss2:further:9"],
  "ss3:further:7": ["ss3:further:6"],
  "ss3:further:8": ["ss2:further:11"],
  "ss3:further:9": ["ss1:further:12"],
  "ss3:further:10": ["ss2:further:12"],
  "ss3:further:11": ["ss1:further:19"],
  "ss3:further:12": ["ss2:further:13"],
  "ss3:further:13": ["ss3:further:12"],
  "ss3:further:14": ["ss3:further:13"],
  "ss3:further:15": ["ss2:further:10"],
  "ss3:further:16": ["ss2:further:17"],
};

export const CHAPTER_PREREQUISITES: Readonly<Record<string, readonly string[]>> = P;

export type ChapterRef = {
  level: ClassLevel;
  track: ClassTrack;
  n: number;
  title: string;
  term: Term;
  /** e.g. "JSS 3 · Factorisation of quadratic expressions" */
  label: string;
  /** Opens that chapter's questions in the Question Bank. */
  href: string;
};

export function chapterRef(key: string): ChapterRef | undefined {
  const [level, track, nRaw] = key.split(":") as [ClassLevel, ClassTrack, string];
  const n = Number(nRaw);
  const title = SYLLABUS_CHAPTER_INDEX[`${level}:${track}`]?.[n];
  const term = SYLLABUS_CHAPTER_TERMS[`${level}:${track}`]?.[n];
  if (!title || !term || !CLASS_LEVEL_META[level]) return undefined;
  const label = `${CLASS_LEVEL_META[level].label}${track === "further" ? " Further Maths" : ""} · ${title}`;
  const sp = new URLSearchParams({ mode: "class", level, track, term: String(term), topic: title });
  return { level, track, n, title, term, label, href: `/past-questions?${sp.toString()}` };
}

/** The chapters to revise first for a chapter, in the order listed. */
export function prerequisitesOf(level: ClassLevel, track: ClassTrack, n: number): ChapterRef[] {
  return (P[`${level}:${track}:${n}`] ?? []).map(chapterRef).filter((c): c is ChapterRef => !!c);
}
