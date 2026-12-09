// src/lib/geometry/geometry.test.ts
import { describe, expect, it } from "vitest";
import { SYLLABI } from "@/lib/class-practice/syllabus";
import { createRng } from "@/lib/curriculum/types";
import { findLesson, LESSONS } from "@/lib/lessons";
import { buildFigure, type SolidFigure } from "./figures";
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

describe("See it first lessons", () => {
  it("each lesson step matches a textbook section, and every section has a step", () => {
    for (const link of LESSONS) {
      for (const c of link.chapters) {
        const syl = SYLLABI.find((s) => s.level === c.level && s.track === c.track)!;
        expect(syl.chapters.find((ch) => ch.n === c.n), `${c.level} ch ${c.n}`).toBeDefined();
      }
      const home = link.chapters[0];
      const ch = SYLLABI.find((s) => s.level === home.level && s.track === home.track)!.chapters.find((x) => x.n === home.n)!;
      expect(link.lesson.steps.map((s) => s.section)).toEqual(ch.sections.map((s) => s.title));
      for (const step of link.lesson.steps) {
        expect(step.think.answer).toBeLessThan(step.think.options.length);
        expect(new Set(step.think.options).size).toBe(step.think.options.length);
        expect(step.visuals.length).toBeGreaterThan(0);
      }
    }
  });

  it("finds the lesson from the class chapter", () => {
    expect(findLesson("ss1", "core", 18)?.href).toBe("/learn/ss1-solids");
    expect(findLesson("ss1", "core", 17)).toBeUndefined();
  });
});
