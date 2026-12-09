// src/lib/geometry/geometry.test.ts
import { describe, expect, it } from "vitest";
import { SYLLABI } from "@/lib/class-practice/syllabus";
import { createRng } from "@/lib/curriculum/types";
import { findLesson, getLesson, LESSONS, lessonChapters, lessonPracticeHref } from "@/lib/lessons";
import { LESSON_VISUALS } from "@/lib/lessons/types";
import { buildFigure, isPlaneFigure, type SolidFigure } from "./figures";
import { angleAt, angleMark, layoutPlane, triangleFromAngles, triangleFromSides, walkBearing } from "./plane";
import { crossingChordsFigure } from "./plane-figures";
import {
  cone,
  cubeIntoThreePyramids,
  cuboid,
  cylinder,
  drawConvex,
  faceNormal,
  fitFrame,
  frustum,
  hemisphere,
  prism,
  pyramid,
  pyramidFrustum,
  sphere,
  toView,
  unrolledConeSide,
  unrolledCylinderSide,
  type Mesh,
} from "./solid-mesh";

function edgeUse(m: Mesh): Map<string, number> {
  const out = new Map<string, number>();
  for (const f of m.faces) {
    for (let k = 0; k < f.v.length; k++) {
      const a = f.v[k];
      const b = f.v[(k + 1) % f.v.length];
      if (a === b) continue;
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      out.set(key, (out.get(key) ?? 0) + 1);
    }
  }
  return out;
}

/** Volume by the divergence theorem; positive only if every face points outward. */
function volume(m: Mesh): number {
  let v = 0;
  for (const f of m.faces) {
    const p0 = m.vertices[f.v[0]];
    for (let k = 1; k + 1 < f.v.length; k++) {
      const p1 = m.vertices[f.v[k]];
      const p2 = m.vertices[f.v[k + 1]];
      v +=
        (p0[0] * (p1[1] * p2[2] - p1[2] * p2[1]) - p0[1] * (p1[0] * p2[2] - p1[2] * p2[0]) + p0[2] * (p1[0] * p2[1] - p1[1] * p2[0])) / 6;
    }
  }
  return v;
}

const SOLIDS: Record<string, { mesh: Mesh; v: number; tol: number }> = {
  cuboid: { mesh: cuboid(4, 3, 2), v: 24, tol: 1e-9 },
  prism: { mesh: prism([[0, 0], [3, 0], [0, 4]], 5), v: 30, tol: 1e-9 },
  pyramid: { mesh: pyramid(3, 3, 4), v: 12, tol: 1e-9 },
  pyramidFrustum: { mesh: pyramidFrustum(4, 2, 3), v: (3 / 3) * (16 + 8 + 4), tol: 1e-9 },
  cylinder: { mesh: cylinder(1, 2), v: 2 * Math.PI, tol: 0.03 },
  cone: { mesh: cone(1, 3), v: Math.PI, tol: 0.03 },
  frustum: { mesh: frustum(2, 1, 3), v: Math.PI * (4 + 2 + 1), tol: 0.03 },
  sphere: { mesh: sphere(1), v: (4 / 3) * Math.PI, tol: 0.04 },
  hemisphere: { mesh: hemisphere(1), v: (2 / 3) * Math.PI, tol: 0.06 },
};

describe("solid meshes", () => {
  for (const [name, { mesh, v, tol }] of Object.entries(SOLIDS)) {
    it(`${name} is closed, faces point outward, and has the right volume`, () => {
      for (const n of edgeUse(mesh).values()) expect(n).toBe(2);
      expect(Math.abs(volume(mesh) - v) / v).toBeLessThan(tol);
    });
  }

  it("draws a cube like a textbook: 3 faces seen, 9 solid edges, 3 dashed", () => {
    const m = cuboid(2, 2, 2);
    const model = drawConvex(m, { yaw: -32, pitch: 22 }, fitFrame([m], 320, 240));
    expect(model.faces).toHaveLength(3);
    expect(model.visible).toHaveLength(9);
    expect(model.hidden).toHaveLength(3);
  });

  it("gives a sphere a round outline", () => {
    const m = sphere(1);
    const f = fitFrame([m], 320, 240);
    const model = drawConvex(m, { yaw: 10, pitch: 30 }, f);
    expect(model.hidden).toHaveLength(0);
    expect(model.visible.length).toBeGreaterThan(30);
    for (const [a] of model.visible) {
      const d = Math.hypot(a[0] - f.cx, a[1] - f.cy);
      expect(Math.abs(d - f.s) / f.s).toBeLessThan(0.02);
    }
  });

  it("draws a cone's outline straight up to the tip", () => {
    const m = cone(1, 2);
    const view = { yaw: 0, pitch: 0 };
    const f = fitFrame([m], 320, 240);
    const model = drawConvex(m, view, f);
    const apex = toView([0, 2, 0], view);
    const tipY = f.cy - (apex[1] - toView(f.centre, view)[1]) * f.s;
    const ys = model.visible.flatMap(([a, b]) => [a[1], b[1]]);
    expect(Math.min(...ys)).toBeCloseTo(tipY, 0);
  });
});

describe("nets and dissections", () => {
  it("a fully peeled tin label is a flat rectangle 2πr wide", () => {
    const sheet = unrolledCylinderSide(1.5, 2, 1);
    const xs = sheet.vertices.map((p) => p[0]);
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(2 * Math.PI * 1.5, 6);
    for (const p of sheet.vertices) expect(p[2]).toBeCloseTo(1.5, 6);
  });

  it("a half-peeled label keeps its length", () => {
    const sheet = unrolledCylinderSide(1, 2, 0.5, 200);
    let len = 0;
    for (let i = 0; i + 2 < sheet.vertices.length; i += 2) {
      const a = sheet.vertices[i];
      const b = sheet.vertices[i + 2];
      len += Math.hypot(b[0] - a[0], b[2] - a[2]);
    }
    expect(len).toBeCloseTo(2 * Math.PI, 2);
  });

  it("an opened party hat is a flat sector of radius l with arc 2πr", () => {
    const r = 1;
    const h = 2;
    const l = Math.hypot(r, h);
    const sector = unrolledConeSide(r, h, 1, 400);
    for (const p of sector.vertices) expect(p[1]).toBeCloseTo(h, 6);
    let arc = 0;
    for (let i = 1; i + 1 < sector.vertices.length; i++) {
      const a = sector.vertices[i];
      const b = sector.vertices[i + 1];
      arc += Math.hypot(b[0] - a[0], b[2] - a[2]);
      expect(Math.hypot(a[0], a[2])).toBeCloseTo(l, 6);
    }
    expect(arc).toBeCloseTo(2 * Math.PI * r, 2);
  });

  it("three equal pyramids fill the cube", () => {
    const parts = cubeIntoThreePyramids(2, 0);
    const vols = parts.map(volume);
    for (const v of vols) expect(v).toBeCloseTo(8 / 3, 9);
    for (const p of parts) for (const n of edgeUse(p).values()) expect(n).toBe(2);
  });

  it("faceNormal handles any flat polygon", () => {
    expect(faceNormal([[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]])).toEqual([0, 0, 1]);
  });
});

describe("labelled question diagrams", () => {
  const ss1 = SYLLABI.find((s) => s.level === "ss1" && s.track === "core")!;
  const solids = ss1.chapters.find((c) => c.n === 18)!;

  it("every SSS 1 solids question comes with a labelled diagram", () => {
    for (const sec of solids.sections) {
      for (const make of sec.makers) {
        for (let seed = 1; seed <= 6; seed++) {
          const q = make(createRng(seed * 7919));
          expect(q.figure, `${sec.title}: ${q.prompt}`).toBeDefined();
          const built = buildFigure(q.figure as SolidFigure);
          expect(built.labels.length).toBeGreaterThan(0);
          // Every measurement in the diagram is the one in the question.
          for (const lab of built.labels) {
            if (/\d/.test(lab.text)) expect(q.prompt).toContain(lab.text.replace(" cm", ""));
          }
        }
      }
    }
  });
});

describe("flat question diagrams", () => {
  // Chapters taught with flat diagrams. A question with numbers must carry one.
  const CHAPTERS: readonly { level: string; n: number }[] = [
    { level: "ss1", n: 11 },
    { level: "ss1", n: 12 },
    { level: "ss1", n: 13 },
    { level: "ss1", n: 15 },
    { level: "ss1", n: 16 },
    { level: "ss1", n: 14 },
    { level: "ss1", n: 17 },
    { level: "ss2", n: 10 },
    { level: "ss3", n: 6 },
    { level: "ss3", n: 8 },
    { level: "ss3", n: 9 },
    { level: "ss3", n: 10 },
    { level: "ss2", n: 11 },
    { level: "ss2", n: 12 },
    { level: "ss2", n: 13 },
  ];

  it("every question in the diagram chapters has a sound diagram", () => {
    for (const { level, n } of CHAPTERS) {
      const ch = SYLLABI.find((s) => s.level === level && s.track === "core")!.chapters.find((c) => c.n === n)!;
      for (const sec of ch.sections) {
        for (const make of sec.makers) {
          for (let seed = 1; seed <= 8; seed++) {
            const q = make(createRng(seed * 7919));
            if (!q.figure) {
              expect(/\d/.test(q.prompt), `${level} ch ${n} ${sec.title}: ${q.prompt}`).toBe(false);
              continue;
            }
            const fig = q.figure;
            expect(isPlaneFigure(fig)).toBe(true);
            if (!isPlaneFigure(fig)) continue;
            const names = new Set(Object.keys(fig.points));
            for (const p of Object.values(fig.points)) expect(p.every(Number.isFinite), q.prompt).toBe(true);
            for (const sg of fig.segments ?? []) expect(names.has(sg.a) && names.has(sg.b), `${sg.a}${sg.b} in ${q.prompt}`).toBe(true);
            for (const g of fig.angles ?? []) expect([g.at, g.a, g.b].every((k) => names.has(k)), q.prompt).toBe(true);
            // Every number printed on the diagram comes from the question.
            const printed = [...(fig.segments ?? []).map((x) => x.label), ...(fig.angles ?? []).map((x) => x.label)];
            for (const label of fig.reference ? [] : printed) {
              for (const num of label?.match(/\d+(\.\d+)?/g) ?? []) expect(q.prompt, `${label} in ${q.prompt}`).toContain(num);
            }
            // At most one unknown, and never the answer printed.
            expect(printed.filter((l) => l === "?").length).toBeLessThanOrEqual(1);
            const layout = layoutPlane(fig);
            for (const pt of Object.values(layout.at)) {
              expect(pt[0]).toBeGreaterThanOrEqual(-1);
              expect(pt[0]).toBeLessThanOrEqual(layout.width + 1);
            }
          }
        }
      }
    }
  });

  it("crossing chords are drawn to scale", () => {
    const f = crossingChordsFigure(3, 8, 4, 6, {}, false);
    const d = (a: string, b: string) => Math.hypot(f.points[a][0] - f.points[b][0], f.points[a][1] - f.points[b][1]);
    expect(d("A", "X")).toBeCloseTo(3);
    expect(d("X", "B")).toBeCloseTo(8);
    expect(d("C", "X")).toBeCloseTo(4);
    expect(d("X", "D")).toBeCloseTo(6);
    const r = f.circles![0].r;
    for (const k of ["A", "B", "C", "D"]) expect(Math.hypot(...f.points[k])).toBeCloseTo(r);
  });

  it("angle marks measure the angle they mark", () => {
    const m = angleMark([0, 0], [10, 0], [0, -10]);
    expect(m.degrees).toBeCloseTo(90);
    expect(angleMark([0, 0], [10, 0], [0, -10], { reflex: true }).degrees).toBeCloseTo(270);
    const t = triangleFromSides(5, 4, 3);
    expect(angleAt(t.B, t.A, t.C)).toBeCloseTo(90);
    const u = triangleFromAngles(10, 50, 60);
    expect(angleAt(u.B, u.A, u.C)).toBeCloseTo(50);
    expect(angleAt(u.A, u.B, u.C)).toBeCloseTo(60);
  });

  it("bearings walk clockwise from North", () => {
    const [x, y] = walkBearing([0, 0], 90, 5);
    expect(x).toBeCloseTo(5);
    expect(y).toBeCloseTo(0);
    const [x2, y2] = walkBearing([0, 0], 225, Math.SQRT2);
    expect(x2).toBeCloseTo(-1);
    expect(y2).toBeCloseTo(-1);
  });
});

describe("See it first lessons", () => {
  it("each lesson follows its chapter section by section", () => {
    for (const lesson of LESSONS) {
      for (const c of lessonChapters(lesson)) {
        const syl = SYLLABI.find((s) => s.level === c.level && s.track === c.track)!;
        expect(syl.chapters.find((ch) => ch.n === c.n), `${c.level} ch ${c.n}`).toBeDefined();
      }
      const ch = SYLLABI.find((s) => s.level === lesson.level && s.track === lesson.track)!.chapters.find((x) => x.n === lesson.chapter)!;
      expect(lesson.steps.map((s) => s.section), lesson.id).toEqual(ch.sections.map((s) => s.title));
      for (const step of lesson.steps) {
        expect(step.think.answer).toBeLessThan(step.think.options.length);
        expect(new Set(step.think.options).size).toBe(step.think.options.length);
        expect(step.visuals.length).toBeGreaterThan(0);
        for (const vis of step.visuals) expect(LESSON_VISUALS).toContain(vis);
      }
      expect(lesson.id).toMatch(/^[a-z0-9-]+$/);
    }
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length);
  });

  it("finds the lesson from the class chapter", () => {
    expect(findLesson("ss1", "core", 18)?.href).toBe("/learn/ss1-solids");
    expect(findLesson("ss3", "core", 7)?.href).toBe("/learn/ss1-solids");
    expect(findLesson("ss2", "core", 11)?.href).toBe("/learn/ss2-circle-theorems");
    expect(findLesson("ss1", "core", 17)?.href).toBe("/learn/ss1-plane-mensuration");
    expect(findLesson("ss3", "core", 6)?.href).toBe("/learn/ss3-trig-graphs");
    expect(findLesson("ss3", "core", 19)?.href).toBe("/learn/ss1-constructions");
    expect(findLesson("ss3", "core", 20)?.href).toBe("/learn/ss1-plane-mensuration");
    expect(findLesson("jss1", "core", 20)?.href).toBe("/learn/jss1-angles");
    expect(findLesson("jss2", "core", 19)?.href).toBe("/learn/jss2-pythagoras");
    expect(findLesson("jss3", "core", 14)?.href).toBe("/learn/jss3-tangent");
    expect(findLesson("p5", "core", 17)?.href).toBe("/learn/p5-area");
    expect(findLesson("p1", "core", 10)).toBeUndefined();
    expect(findLesson("ss1", "core", 1)).toBeUndefined();
  });

  it("sends learners to practise the right chapter", () => {
    const href = lessonPracticeHref(getLesson("ss2-bearings")!);
    const q = new URLSearchParams(href.split("?")[1]);
    expect(q.get("level")).toBe("ss2");
    expect(q.get("topic")).toBe("Bearings");
    expect(q.get("term")).toBe("3");
    expect(new URLSearchParams(lessonPracticeHref(getLesson("ss1-solids")!).split("?")[1]).get("term")).toBe("3");
  });
});
