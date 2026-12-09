// src/lib/geometry/solid-mesh.ts
// Tiny 3D toolkit for drawing solids the way a maths textbook does: flat
// shaded faces, solid outline edges, dashed hidden edges and smooth outlines on
// curved surfaces. Pure functions, no WebGL and no downloads, so it runs on
// cheap phones. Coordinates: y points up, the viewer looks along -z.

export type Vec3 = readonly [number, number, number];

export type Face = {
  /** Vertex indices, counter-clockwise seen from outside. */
  v: readonly number[];
  /** Smoothing group: edges between different groups are drawn as creases. */
  g: number;
  /** Outward normals at each vertex, for curved surfaces (gives a smooth outline). */
  vn?: readonly Vec3[];
};

export type Mesh = {
  vertices: readonly Vec3[];
  faces: readonly Face[];
};

export type View = { yaw: number; pitch: number };

export const DEFAULT_VIEW: View = { yaw: -32, pitch: 22 };

const rad = (d: number) => (d * Math.PI) / 180;

export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a: Vec3): Vec3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
export const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

/** Rotate a point into view space: turn about the vertical axis, then tilt towards the viewer. */
export function toView(p: Vec3, view: View): Vec3 {
  const y0 = rad(view.yaw);
  const p0 = rad(view.pitch);
  const x1 = p[0] * Math.cos(y0) + p[2] * Math.sin(y0);
  const z1 = -p[0] * Math.sin(y0) + p[2] * Math.cos(y0);
  const y2 = p[1] * Math.cos(p0) - z1 * Math.sin(p0);
  const z2 = p[1] * Math.sin(p0) + z1 * Math.cos(p0);
  return [x1, y2, z2];
}

/** Face normal by Newell's method (works for any flat polygon). */
export function faceNormal(pts: readonly Vec3[]): Vec3 {
  let nx = 0;
  let ny = 0;
  let nz = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    nx += (a[1] - b[1]) * (a[2] + b[2]);
    ny += (a[2] - b[2]) * (a[0] + b[0]);
    nz += (a[0] - b[0]) * (a[1] + b[1]);
  }
  return norm([nx, ny, nz]);
}

/** Turns a solid of height h upside down (y → h − y). */
export function flipY(m: Mesh, h: number): Mesh {
  return orient({
    vertices: m.vertices.map((p) => [p[0], h - p[1], p[2]] as Vec3),
    faces: m.faces.map((f) => (f.vn ? { ...f, vn: f.vn.map((n) => [n[0], -n[1], n[2]] as Vec3) } : f)),
  });
}

export function translate(m: Mesh, d: Vec3): Mesh {
  return { vertices: m.vertices.map((p) => add(p, d)), faces: m.faces };
}

/** Joins meshes into one; smoothing groups stay separate. */
export function merge(...meshes: Mesh[]): Mesh {
  const vertices: Vec3[] = [];
  const faces: Face[] = [];
  let gOffset = 0;
  for (const m of meshes) {
    const base = vertices.length;
    vertices.push(...m.vertices);
    let gMax = 0;
    for (const f of m.faces) {
      faces.push({ ...f, v: f.v.map((i) => i + base), g: f.g + gOffset });
      gMax = Math.max(gMax, f.g);
    }
    gOffset += gMax + 1;
  }
  return { vertices, faces };
}

// ---------- Builders ----------

/** Box from x 0..l, y 0..h, z 0..b, centred on the origin in x and z. */
export function cuboid(l: number, b: number, h: number): Mesh {
  const x0 = -l / 2;
  const z0 = -b / 2;
  const P = (x: number, y: number, z: number): Vec3 => [x0 + x, y, z0 + z];
  const vertices = [
    P(0, 0, 0), P(l, 0, 0), P(l, 0, b), P(0, 0, b),
    P(0, h, 0), P(l, h, 0), P(l, h, b), P(0, h, b),
  ];
  const faces: Face[] = [
    { v: [0, 1, 2, 3], g: 0 }, // bottom
    { v: [4, 7, 6, 5], g: 1 }, // top
    { v: [0, 4, 5, 1], g: 2 }, // back (z = -b/2)
    { v: [3, 2, 6, 7], g: 3 }, // front
    { v: [0, 3, 7, 4], g: 4 }, // left
    { v: [1, 5, 6, 2], g: 5 }, // right
  ];
  return orient({ vertices, faces });
}

/** Prism whose cross-section is a polygon in the x–y plane, stretched along z. */
export function prism(section: readonly (readonly [number, number])[], length: number): Mesh {
  const n = section.length;
  const vertices: Vec3[] = [];
  for (const [x, y] of section) vertices.push([x, y, -length / 2]);
  for (const [x, y] of section) vertices.push([x, y, length / 2]);
  const faces: Face[] = [
    { v: section.map((_, i) => i), g: 0 },
    { v: section.map((_, i) => n + i), g: 1 },
  ];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    faces.push({ v: [i, j, n + j, n + i], g: 2 + i });
  }
  return orient({ vertices, faces });
}

/** Frustum of a cone: bottom radius R, top radius r (0 for a cone, R for a cylinder), height h. */
export function frustum(R: number, r: number, h: number, segments = 48): Mesh {
  const vertices: Vec3[] = [];
  const faces: Face[] = [];
  const top = r > 1e-9;
  for (let i = 0; i < segments; i++) {
    const a = (2 * Math.PI * i) / segments;
    vertices.push([R * Math.cos(a), 0, R * Math.sin(a)]);
  }
  if (top) {
    for (let i = 0; i < segments; i++) {
      const a = (2 * Math.PI * i) / segments;
      vertices.push([r * Math.cos(a), h, r * Math.sin(a)]);
    }
  } else {
    vertices.push([0, h, 0]);
  }
  // Slope of the side: outward normal of a generator.
  const slant = Math.hypot(R - r, h);
  const ny = (R - r) / slant;
  const nr = h / slant;
  const sideNormal = (a: number): Vec3 => [nr * Math.cos(a), ny, nr * Math.sin(a)];
  faces.push({ v: Array.from({ length: segments }, (_, i) => i), g: 0 });
  if (top) faces.push({ v: Array.from({ length: segments }, (_, i) => segments + i), g: 1 });
  for (let i = 0; i < segments; i++) {
    const j = (i + 1) % segments;
    const ai = (2 * Math.PI * i) / segments;
    const aj = (2 * Math.PI * j) / segments;
    if (top) {
      faces.push({
        v: [i, segments + i, segments + j, j],
        g: 2,
        vn: [sideNormal(ai), sideNormal(ai), sideNormal(aj), sideNormal(aj)],
      });
    } else {
      // The apex is listed twice so each generator keeps its own normal: the
      // smooth outline then runs straight up to the tip.
      faces.push({ v: [i, segments, segments, j], g: 2, vn: [sideNormal(ai), sideNormal(ai), sideNormal(aj), sideNormal(aj)] });
    }
  }
  return orient({ vertices, faces });
}

export const cylinder = (r: number, h: number, segments = 48) => frustum(r, r, h, segments);
export const cone = (r: number, h: number, segments = 48) => frustum(r, 0, h, segments);

/** Pyramid on a rectangular base l × b (centred), apex straight above the centre. */
export function pyramid(l: number, b: number, h: number): Mesh {
  const vertices: Vec3[] = [
    [-l / 2, 0, -b / 2],
    [l / 2, 0, -b / 2],
    [l / 2, 0, b / 2],
    [-l / 2, 0, b / 2],
    [0, h, 0],
  ];
  const faces: Face[] = [
    { v: [0, 1, 2, 3], g: 0 },
    { v: [0, 4, 1], g: 1 },
    { v: [1, 4, 2], g: 2 },
    { v: [2, 4, 3], g: 3 },
    { v: [3, 4, 0], g: 4 },
  ];
  return orient({ vertices, faces });
}

/** Frustum of a square pyramid: base side a, top side b, height h. */
export function pyramidFrustum(a: number, b: number, h: number): Mesh {
  const vertices: Vec3[] = [
    [-a / 2, 0, -a / 2], [a / 2, 0, -a / 2], [a / 2, 0, a / 2], [-a / 2, 0, a / 2],
    [-b / 2, h, -b / 2], [b / 2, h, -b / 2], [b / 2, h, b / 2], [-b / 2, h, b / 2],
  ];
  const faces: Face[] = [
    { v: [0, 1, 2, 3], g: 0 },
    { v: [4, 7, 6, 5], g: 1 },
    { v: [0, 4, 5, 1], g: 2 },
    { v: [1, 5, 6, 2], g: 3 },
    { v: [2, 6, 7, 3], g: 4 },
    { v: [3, 7, 4, 0], g: 5 },
  ];
  return orient({ vertices, faces });
}

/**
 * Part of a sphere centred at `centre`, between latitudes lat0 and lat1 (degrees,
 * -90 = bottom pole). A flat cap closes any cut that is not at a pole.
 */
export function sphereZone(
  r: number,
  lat0 = -90,
  lat1 = 90,
  centre: Vec3 = [0, 0, 0],
  rings = 16,
  segments = 40,
  closeCuts = true,
): Mesh {
  const vertices: Vec3[] = [];
  const faces: Face[] = [];
  const latAt = (k: number) => rad(lat0 + ((lat1 - lat0) * k) / rings);
  const ringStart: number[] = [];
  const pole: (number | null)[] = [];
  const P = (lat: number, a: number): Vec3 => [r * Math.cos(lat) * Math.cos(a), r * Math.sin(lat), r * Math.cos(lat) * Math.sin(a)];
  for (let k = 0; k <= rings; k++) {
    const lat = latAt(k);
    if (Math.abs(Math.cos(lat)) < 1e-9) {
      pole.push(vertices.length);
      ringStart.push(-1);
      vertices.push(add(centre, [0, r * Math.sin(lat), 0]));
      continue;
    }
    pole.push(null);
    ringStart.push(vertices.length);
    for (let i = 0; i < segments; i++) vertices.push(add(centre, P(lat, (2 * Math.PI * i) / segments)));
  }
  const nAt = (k: number, i: number): Vec3 => norm(P(latAt(k), (2 * Math.PI * i) / segments));
  const idx = (k: number, i: number) => (pole[k] !== null ? (pole[k] as number) : ringStart[k] + (i % segments));
  for (let k = 0; k < rings; k++) {
    for (let i = 0; i < segments; i++) {
      const j = i + 1;
      const quad = [idx(k, i), idx(k, j), idx(k + 1, j), idx(k + 1, i)];
      const normals = [nAt(k, i), nAt(k, j), nAt(k + 1, j), nAt(k + 1, i)];
      // Drop the repeated pole vertex so the face stays a proper triangle.
      const v: number[] = [];
      const vn: Vec3[] = [];
      quad.forEach((q, n) => {
        if (!v.includes(q)) {
          v.push(q);
          vn.push(normals[n]);
        }
      });
      faces.push({ v, g: 0, vn });
    }
  }
  if (closeCuts) {
    if (pole[0] === null) faces.push({ v: Array.from({ length: segments }, (_, i) => ringStart[0] + i), g: 1 });
    if (pole[rings] === null) faces.push({ v: Array.from({ length: segments }, (_, i) => ringStart[rings] + i), g: 2 });
  }
  return orient({ vertices, faces });
}

export const sphere = (r: number) => sphereZone(r, -90, 90, [0, r, 0]);
/** Hemisphere resting on its flat face. */
export const hemisphere = (r: number) => sphereZone(r, 0, 90, [0, 0, 0], 8);

/** Makes every face wind counter-clockwise seen from outside (assumes a convex solid). */
export function orient(m: Mesh): Mesh {
  const c = centroid(m.vertices);
  const faces = m.faces.map((f) => {
    const pts = f.v.map((i) => m.vertices[i]);
    const n = faceNormal(pts);
    const mid = centroid(pts);
    if (dot(n, sub(mid, c)) >= 0) return f;
    return { ...f, v: [...f.v].reverse(), ...(f.vn ? { vn: [...f.vn].reverse() } : {}) };
  });
  return { vertices: m.vertices, faces };
}

export function centroid(pts: readonly Vec3[]): Vec3 {
  let x = 0;
  let y = 0;
  let z = 0;
  for (const p of pts) {
    x += p[0];
    y += p[1];
    z += p[2];
  }
  const n = pts.length || 1;
  return [x / n, y / n, z / n];
}

// ---------- Drawing model ----------

export type Pt = readonly [number, number];

export type DrawModel = {
  /** Front faces, each with a light level 0..1. */
  faces: { pts: Pt[]; light: number; depth: number; g: number }[];
  /** Visible crease edges and outlines. */
  visible: [Pt, Pt][];
  /** Hidden crease edges (drawn dashed). */
  hidden: [Pt, Pt][];
};

/** Screen centre, scale, and the 3D point that sits at the screen centre (the solid turns about it). */
export type Frame = { cx: number; cy: number; s: number; centre: Vec3 };

/** Screen frame that keeps the solid the same size while it turns. */
export function fitFrame(meshes: readonly Mesh[], width: number, height: number, pad = 28): Frame {
  const all = meshes.flatMap((m) => m.vertices);
  const lo: [number, number, number] = [Infinity, Infinity, Infinity];
  const hi: [number, number, number] = [-Infinity, -Infinity, -Infinity];
  for (const p of all) {
    for (let k = 0; k < 3; k++) {
      lo[k] = Math.min(lo[k], p[k]);
      hi[k] = Math.max(hi[k], p[k]);
    }
  }
  const c: Vec3 = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
  let R = 0;
  for (const p of all) R = Math.max(R, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
  const s = (Math.min(width, height) / 2 - pad) / (R || 1);
  return { cx: width / 2, cy: height / 2, s, centre: c };
}

/** View-space position (relative to the frame centre) of a world point. */
export function viewPoint(p: Vec3, view: View, f: Frame): Vec3 {
  return toView(sub(p, f.centre), view);
}

export function project(p: Vec3, view: View, f: Frame): Pt {
  const q = viewPoint(p, view, f);
  return [f.cx + q[0] * f.s, f.cy - q[1] * f.s];
}

const LIGHT: Vec3 = norm([-0.45, 0.75, 0.5]);

/**
 * Textbook drawing of one convex solid: front faces shaded, edges between
 * different faces solid when seen and dashed when hidden, and the smooth
 * outline of curved surfaces.
 */
export function drawConvex(m: Mesh, view: View, f: Frame): DrawModel {
  const vv = m.vertices.map((p) => viewPoint(p, view, f));
  const P = (i: number): Pt => [f.cx + vv[i][0] * f.s, f.cy - vv[i][1] * f.s];
  const front: boolean[] = [];
  const faces: DrawModel["faces"] = [];
  m.faces.forEach((face) => {
    const n = faceNormal(face.v.map((i) => vv[i]));
    const isFront = n[2] > 1e-6;
    front.push(isFront);
    if (isFront) {
      const depth = face.v.reduce((acc, i) => acc + vv[i][2], 0) / face.v.length;
      faces.push({ pts: face.v.map(P), light: Math.max(0, dot(n, LIGHT)), depth, g: face.g });
    }
  });
  faces.sort((a, b) => a.depth - b.depth);

  const edges = new Map<string, { a: number; b: number; faces: number[] }>();
  m.faces.forEach((face, fi) => {
    for (let k = 0; k < face.v.length; k++) {
      const a = face.v[k];
      const b = face.v[(k + 1) % face.v.length];
      if (a === b) continue;
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      const e = edges.get(key);
      if (e) e.faces.push(fi);
      else edges.set(key, { a, b, faces: [fi] });
    }
  });

  const visible: [Pt, Pt][] = [];
  const hidden: [Pt, Pt][] = [];
  for (const e of edges.values()) {
    const groups = new Set(e.faces.map((fi) => m.faces[fi].g));
    const crease = e.faces.length === 1 || groups.size > 1;
    const anyFront = e.faces.some((fi) => front[fi]);
    if (crease) {
      (anyFront ? visible : hidden).push([P(e.a), P(e.b)]);
    } else if (!m.faces[e.faces[0]].vn) {
      // Flat faces in one group that fold away from each other (rare): outline.
      const fr = e.faces.map((fi) => front[fi]);
      if (fr.includes(true) && fr.includes(false)) visible.push([P(e.a), P(e.b)]);
    }
  }

  // Smooth outline of curved faces: where the surface turns edge-on.
  m.faces.forEach((face) => {
    if (!face.vn) return;
    const g = face.vn.map((n) => toView(n, view)[2]);
    const cuts: Pt[] = [];
    for (let k = 0; k < face.v.length; k++) {
      const k2 = (k + 1) % face.v.length;
      const ga = g[k];
      const gb = g[k2];
      if ((ga > 0 && gb <= 0) || (ga <= 0 && gb > 0)) {
        const t = ga / (ga - gb);
        const a = vv[face.v[k]];
        const b = vv[face.v[k2]];
        const p = lerp3(a, b, t);
        cuts.push([f.cx + p[0] * f.s, f.cy - p[1] * f.s]);
      }
    }
    if (cuts.length >= 2) visible.push([cuts[0], cuts[1]]);
  });

  return { faces, visible, hidden };
}

/**
 * Painter's drawing for open sheets and several separate pieces (unrolling a
 * net, pulling a cube apart). Faces are drawn back to front with their own
 * outline edges, so nearer pieces cover farther ones.
 */
export function drawScene(
  meshes: readonly { mesh: Mesh; tone: number }[],
  view: View,
  f: Frame,
): { pts: Pt[]; light: number; tone: number; back: boolean; edges: [Pt, Pt][] }[] {
  const out: { pts: Pt[]; light: number; tone: number; back: boolean; edges: [Pt, Pt][]; depth: number }[] = [];
  for (const { mesh, tone } of meshes) {
    const vv = mesh.vertices.map((p) => viewPoint(p, view, f));
    const P = (i: number): Pt => [f.cx + vv[i][0] * f.s, f.cy - vv[i][1] * f.s];
    const count = new Map<string, number>();
    const group = new Map<string, Set<number>>();
    for (const face of mesh.faces) {
      for (let k = 0; k < face.v.length; k++) {
        const a = face.v[k];
        const b = face.v[(k + 1) % face.v.length];
        if (a === b) continue;
        const key = a < b ? `${a}-${b}` : `${b}-${a}`;
        count.set(key, (count.get(key) ?? 0) + 1);
        const s = group.get(key) ?? new Set<number>();
        s.add(face.g);
        group.set(key, s);
      }
    }
    for (const face of mesh.faces) {
      const n = faceNormal(face.v.map((i) => vv[i]));
      const edges: [Pt, Pt][] = [];
      for (let k = 0; k < face.v.length; k++) {
        const a = face.v[k];
        const b = face.v[(k + 1) % face.v.length];
        if (a === b) continue;
        const key = a < b ? `${a}-${b}` : `${b}-${a}`;
        if ((count.get(key) ?? 0) === 1 || (group.get(key)?.size ?? 0) > 1) edges.push([P(a), P(b)]);
      }
      const back = n[2] <= 0;
      out.push({
        pts: face.v.map(P),
        light: Math.abs(dot(back ? scale(n, -1) : n, LIGHT)),
        tone,
        back,
        edges,
        depth: face.v.reduce((acc, i) => acc + vv[i][2], 0) / face.v.length,
      });
    }
  }
  out.sort((a, b) => a.depth - b.depth);
  return out;
}

// ---------- Unrolling ----------

/**
 * The curved surface of a cylinder part-way unrolled onto a flat sheet.
 * t = 0 is the closed tube; t = 1 is a flat rectangle 2πr wide, touching the
 * tube along its front line. The sheet bends round a circle of radius r/(1 − t).
 */
export function unrolledCylinderSide(r: number, h: number, t: number, strips = 40): Mesh {
  const W = 2 * Math.PI * r;
  const tt = Math.min(1, Math.max(0, t));
  const rho = tt >= 0.999 ? Infinity : r / (1 - tt);
  const vertices: Vec3[] = [];
  for (let i = 0; i <= strips; i++) {
    const s = -W / 2 + (W * i) / strips; // arc length from the front line
    let x: number;
    let z: number;
    if (!Number.isFinite(rho)) {
      x = s;
      z = r;
    } else {
      const a = s / rho;
      x = rho * Math.sin(a);
      z = r - rho * (1 - Math.cos(a));
    }
    vertices.push([x, 0, z], [x, h, z]);
  }
  const faces: Face[] = [];
  for (let i = 0; i < strips; i++) {
    const a = 2 * i;
    faces.push({ v: [a, a + 2, a + 3, a + 1], g: 0 });
  }
  return { vertices, faces };
}

/**
 * The curved surface of a cone opening out into its net, a sector of radius l.
 * t = 0 is the cone; t = 1 is the flat sector (arc 2πr), still hanging from the
 * apex. In between, the sheet wraps a wider cone with the same slant height.
 */
export function unrolledConeSide(r: number, h: number, t: number, strips = 40): Mesh {
  const l = Math.hypot(r, h);
  const tt = Math.min(1, Math.max(0, t));
  const rho = r + (l - r) * tt; // base radius of the cone the sheet wraps
  const sinA = rho / l;
  const cosA = Math.sqrt(Math.max(0, 1 - sinA * sinA));
  const angle = (2 * Math.PI * r) / l; // sector angle of the net
  const apex: Vec3 = [0, h, 0];
  const vertices: Vec3[] = [apex];
  for (let i = 0; i <= strips; i++) {
    const phi = -angle / 2 + (angle * i) / strips;
    const psi = (phi * l) / rho + Math.PI / 2; // azimuth on the wider cone, centred at the front
    vertices.push([l * sinA * Math.cos(psi), h - l * cosA, l * sinA * Math.sin(psi)]);
  }
  const faces: Face[] = [];
  for (let i = 0; i < strips; i++) faces.push({ v: [0, i + 2, i + 1], g: 0 });
  return { vertices, faces };
}

/** Flat disc (as a one-face mesh) of radius r at height y, tilted about the x-axis by `tilt` degrees. */
export function disc(r: number, y: number, tilt = 0, offset: Vec3 = [0, 0, 0], segments = 40): Mesh {
  const vertices: Vec3[] = [];
  const c = Math.cos(rad(tilt));
  const s = Math.sin(rad(tilt));
  for (let i = 0; i < segments; i++) {
    const a = (2 * Math.PI * i) / segments;
    const x = r * Math.cos(a);
    const z = r * Math.sin(a);
    vertices.push(add(offset, [x, y + z * s, z * c]));
  }
  return { vertices, faces: [{ v: Array.from({ length: segments }, (_, i) => i), g: 0 }] };
}

/**
 * The three equal pyramids that fill a cube of side a (all share one corner).
 * `spread` pushes them apart so learners can see each one.
 */
export function cubeIntoThreePyramids(a: number, spread: number): Mesh[] {
  const h = a / 2;
  const corner: Vec3 = [-h, a, -h]; // shared apex: top back-left corner
  const bases: Vec3[][] = [
    [[-h, 0, -h], [h, 0, -h], [h, 0, h], [-h, 0, h]], // bottom
    [[h, 0, -h], [h, a, -h], [h, a, h], [h, 0, h]], // right
    [[-h, 0, h], [h, 0, h], [h, a, h], [-h, a, h]], // front
  ];
  const push: Vec3[] = [
    [0, -1, 0],
    [1, 0, 0],
    [0, 0, 1],
  ];
  return bases.map((base, k) => {
    const vertices: Vec3[] = [...base, corner].map((p) => add(p, scale(push[k], spread)));
    const faces: Face[] = [
      { v: [0, 1, 2, 3], g: 0 },
      { v: [0, 4, 1], g: 1 },
      { v: [1, 4, 2], g: 2 },
      { v: [2, 4, 3], g: 3 },
      { v: [3, 4, 0], g: 4 },
    ];
    return orient({ vertices, faces });
  });
}
