// src/lib/class-practice/syllabus/load.ts
// Loads one class syllabus on demand. Each class is its own download, so the
// question bank only fetches the class a learner picks (not all fifteen).
import type { ClassLevel, ClassTrack } from "../types";
import type { Syllabus } from "./types";

const LOADERS: Record<string, () => Promise<Syllabus>> = {
  "p1:core": () => import("./p1").then((m) => m.P1_SYLLABUS),
  "p2:core": () => import("./p2").then((m) => m.P2_SYLLABUS),
  "p3:core": () => import("./p3").then((m) => m.P3_SYLLABUS),
  "p4:core": () => import("./p4").then((m) => m.P4_SYLLABUS),
  "p5:core": () => import("./p5").then((m) => m.P5_SYLLABUS),
  "p6:core": () => import("./p6").then((m) => m.P6_SYLLABUS),
  "jss1:core": () => import("./jss1").then((m) => m.JSS1_SYLLABUS),
  "jss2:core": () => import("./jss2").then((m) => m.JSS2_SYLLABUS),
  "jss3:core": () => import("./jss3").then((m) => m.JSS3_SYLLABUS),
  "ss1:core": () => import("./ss1").then((m) => m.SS1_SYLLABUS),
  "ss2:core": () => import("./ss2").then((m) => m.SS2_SYLLABUS),
  "ss3:core": () => import("./ss3").then((m) => m.SS3_SYLLABUS),
  "ss1:further": () => import("./fm1").then((m) => m.FM1_SYLLABUS),
  "ss2:further": () => import("./fm2").then((m) => m.FM2_SYLLABUS),
  "ss3:further": () => import("./fm3").then((m) => m.FM3_SYLLABUS),
};

export const SYLLABUS_KEYS: readonly string[] = Object.keys(LOADERS);

const loaded = new Map<string, Syllabus>();
const pending = new Map<string, Promise<Syllabus | undefined>>();
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((fn) => fn());

/** Calls back whenever a syllabus finishes loading (for useSyncExternalStore). */
export function subscribeSyllabi(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export const syllabusKey = (level: ClassLevel, track: ClassTrack) => `${level}:${track}`;

/** The syllabus if it has already been loaded, else undefined. */
export function getLoadedSyllabus(level: ClassLevel, track: ClassTrack): Syllabus | undefined {
  return loaded.get(syllabusKey(level, track));
}

/** Loads (once) the syllabus for a class and track. Resolves undefined if there is none. */
export function loadSyllabus(level: ClassLevel, track: ClassTrack): Promise<Syllabus | undefined> {
  const key = syllabusKey(level, track);
  const done = loaded.get(key);
  if (done) return Promise.resolve(done);
  let p = pending.get(key);
  if (!p) {
    const loader = LOADERS[key];
    p = loader
      ? loader().then(
          (s) => {
            loaded.set(key, s);
            pending.delete(key);
            notify();
            return s;
          },
          (err) => {
            pending.delete(key);
            throw err;
          },
        )
      : Promise.resolve(undefined);
    pending.set(key, p);
  }
  return p;
}
