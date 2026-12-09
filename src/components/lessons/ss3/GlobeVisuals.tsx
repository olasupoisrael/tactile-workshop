// src/components/lessons/ss3/GlobeVisuals.tsx
// Pictures for SSS 3 longitude and latitude: a globe you can turn, a point you
// place by latitude and longitude, the slice through the poles for r = R cos θ,
// and distances along a meridian, along a parallel and over the pole.
"use client";

import { useMemo, useState } from "react";
import { PlaneCanvas } from "@/components/geometry/PlaneView";
import { earthSliceFigure, globeFigure } from "@/lib/geometry/globe";
import { Choice, Note, Readout, Slider, Stage } from "../VisualKit";

const R = 6400;
const PI = 22 / 7;
const rad = (d: number) => (d * Math.PI) / 180;
const km = (x: number) => `${Math.round(x).toLocaleString("en-GB")} km`;
const latText = (d: number) => (d === 0 ? "0°" : `${Math.abs(d)}°${d > 0 ? "N" : "S"}`);
const lonText = (d: number) => (d === 0 ? "0°" : `${Math.abs(d)}°${d > 0 ? "E" : "W"}`);

// ---------- The globe: great and small circles ----------

export function GlobeVisual() {
  const [yaw, setYaw] = useState(-25);
  const [show, setShow] = useState<"equator" | "meridian" | "parallel">("parallel");
  const fig = useMemo(
    () =>
      globeFigure({
        view: { yaw, tilt: 22 },
        axis: true,
        paths:
          show === "equator"
            ? [{ kind: "parallel", at: 0, from: -180, to: 180, tone: "ankara" }]
            : show === "meridian"
              ? [
                  { kind: "meridian", at: 40, from: -90, to: 90, tone: "ankara" },
                  { kind: "meridian", at: -140, from: -90, to: 90, tone: "ankara" },
                ]
              : [{ kind: "parallel", at: 50, from: -180, to: 180, tone: "ankara" }],
        alt: "A globe with the equator, meridians and parallels of latitude.",
      }),
    [yaw, show],
  );
  const rows: [string, string][] =
    show === "equator"
      ? [
          ["The equator", "latitude 0°"],
          ["Centre", "the centre of the earth"],
          ["So it is", "a great circle"],
        ]
      : show === "meridian"
        ? [
            ["A meridian and its partner", "pole to pole and back"],
            ["Centre", "the centre of the earth"],
            ["So it is", "a great circle"],
          ]
        : [
            ["The parallel 50°N", "smaller than the equator"],
            ["Centre", "on the axis, above O"],
            ["So it is", "a small circle"],
          ];
  return (
    <Stage testId="vis-globe">
      <Choice
        label="Circle"
        testId="globe-show"
        value={show}
        onChange={setShow}
        options={[
          { id: "equator", text: "Equator" },
          { id: "meridian", text: "Meridians" },
          { id: "parallel", text: "A parallel" },
        ]}
      />
      <PlaneCanvas fig={fig} height={250} label="A globe you can turn." testId="globe-svg" />
      <Slider
        label="Turn the earth"
        value={yaw}
        min={-180}
        max={180}
        step={5}
        onChange={setYaw}
        testId="globe-yaw"
        left="west"
        right="east"
      />
      <Readout testId="globe-readout" rows={rows} />
      <Note>Blue is the equator, green is the Greenwich meridian (0°). Dashed parts are on the far side.</Note>
    </Stage>
  );
}

// ---------- Placing a point; longitude and time ----------

export function LatLongVisual() {
  const [la, setLa] = useState(30);
  const [lo, setLo] = useState(45);
  const fig = useMemo(
    () =>
      globeFigure({
        view: { yaw: -lo / 2 - 10, tilt: 20 },
        meridians: [lo],
        parallels: [la],
        paths: [
          { kind: "meridian", at: lo, from: 0, to: la, tone: "ankara" },
          { kind: "parallel", at: 0, from: Math.min(0, lo), to: Math.max(0, lo), tone: "adire" },
        ],
        places: [{ name: "P", lat: la, lon: lo }],
        radii: ["P"],
        alt: `P at latitude ${latText(la)}, longitude ${lonText(lo)}.`,
      }),
    [la, lo],
  );
  const hours = lo / 15;
  const t = 12 + hours;
  const clock = `${Math.floor(((t % 24) + 24) % 24)}:${String(Math.round((((t % 1) + 1) % 1) * 60)).padStart(2, "0")}`;
  return (
    <Stage testId="vis-lat-long">
      <PlaneCanvas fig={fig} height={250} label={`P at ${latText(la)}, ${lonText(lo)}.`} testId="ll-svg" />
      <Slider
        label="Latitude of P"
        value={la}
        min={-80}
        max={80}
        step={5}
        onChange={setLa}
        testId="ll-lat"
        left="S"
        right="N"
      />
      <Slider
        label="Longitude of P"
        value={lo}
        min={-150}
        max={150}
        step={15}
        onChange={setLo}
        testId="ll-lon"
        left="W"
        right="E"
      />
      <Readout
        testId="ll-readout"
        rows={[
          ["P", `(${latText(la)}, ${lonText(lo)})`],
          ["Latitude", "angle up or down from the equator"],
          ["Longitude", "angle east or west of Greenwich"],
          [
            "Time at P when 12:00 at Greenwich",
            `${clock} (${lonText(lo)} ÷ 15° = ${Math.abs(hours)} h ${lo >= 0 ? "ahead" : "behind"})`,
          ],
        ]}
      />
      <Note>
        Latitude is read up the meridian (orange); longitude along the equator (blue). Each 15° of longitude is 1 hour.
      </Note>
    </Stage>
  );
}

// ---------- Radius of a parallel ----------

export function ParallelRadiusVisual() {
  const [t, setT] = useState(60);
  const fig = useMemo(
    () =>
      earthSliceFigure({
        places: [{ name: "P", lat: t }],
        parallelAt: { name: "P", r: "r", R: "R", theta: `${t}°` },
        alt: `Slice through the poles: the parallel ${t}°N has radius R cos ${t}°.`,
      }),
    [t],
  );
  const r = R * Math.cos(rad(t));
  return (
    <Stage testId="vis-parallel-radius">
      <PlaneCanvas fig={fig} height={250} label={`The parallel ${t}°N seen edge-on.`} testId="pr-svg" />
      <Slider
        label="Latitude"
        value={t}
        min={0}
        max={85}
        step={5}
        onChange={setT}
        testId="pr-t"
        left="equator"
        right="pole"
      />
      <Readout
        testId="pr-readout"
        rows={[
          ["OP", "R = 6400 km (any point on the surface)"],
          ["Angle at O", `${t}° (the latitude)`],
          ["r = R cos θ", `6400 × cos ${t}° = ${km(r)}`],
        ]}
      />
      <Note>
        The green line is the parallel seen edge-on. Its radius r is the side next to the angle θ in a right-angled
        triangle, so r = R cos θ.
      </Note>
    </Stage>
  );
}

// ---------- Along a meridian ----------

export function MeridianDistanceVisual() {
  const [a, setA] = useState(-10);
  const [b, setB] = useState(40);
  const d = Math.abs(a - b);
  const fig = useMemo(
    () =>
      earthSliceFigure({
        places: [
          { name: "P", lat: a },
          { name: "Q", lat: b },
        ],
        arcs: [{ from: a, to: b }],
        angles: d > 0 ? [{ a: a < b ? "P" : "Q", b: a < b ? "Q" : "P", label: `${d}°` }] : [],
        alt: `Slice along a meridian: P at ${latText(a)}, Q at ${latText(b)}.`,
      }),
    [a, b, d],
  );
  return (
    <Stage testId="vis-meridian">
      <PlaneCanvas
        fig={fig}
        height={250}
        label={`P at ${latText(a)} and Q at ${latText(b)} on one meridian.`}
        testId="md-svg"
      />
      <Slider
        label="Latitude of P"
        value={a}
        min={-80}
        max={80}
        step={5}
        onChange={setA}
        testId="md-a"
        left="S"
        right="N"
      />
      <Slider
        label="Latitude of Q"
        value={b}
        min={-80}
        max={80}
        step={5}
        onChange={setB}
        testId="md-b"
        left="S"
        right="N"
      />
      <Readout
        testId="md-readout"
        rows={[
          ["Angle at the centre", `${a * b < 0 ? "add" : "subtract"}: ${d}°`],
          ["PQ", `${d}/360 × 2 × 22/7 × 6400 = ${km((d / 360) * 2 * PI * R)}`],
        ]}
      />
      <Note>A meridian is a great circle of radius R, so PQ is just an arc: (angle ÷ 360) × 2πR.</Note>
    </Stage>
  );
}

// ---------- Along a parallel ----------

export function ParallelDistanceVisual() {
  const [t, setT] = useState(40);
  const [d, setD] = useState(60);
  const fig = useMemo(
    () =>
      globeFigure({
        view: { yaw: -d / 2 + 15, tilt: 26 },
        parallels: [t],
        meridians: [-15, d - 15],
        paths: [
          { kind: "parallel", at: t, from: -15, to: d - 15, tone: "ankara" },
          { kind: "parallel", at: 0, from: -15, to: d - 15, tone: "adire" },
        ],
        places: [
          { name: "X", lat: t, lon: -15 },
          { name: "Y", lat: t, lon: d - 15 },
        ],
        alt: `X and Y on the parallel ${t}°N, ${d}° of longitude apart.`,
      }),
    [t, d],
  );
  const along = (d / 360) * 2 * PI * R * Math.cos(rad(t));
  return (
    <Stage testId="vis-parallel-distance">
      <PlaneCanvas
        fig={fig}
        height={250}
        label={`X and Y ${d} degrees of longitude apart on ${t}°N.`}
        testId="pd-svg"
      />
      <Slider
        label="Latitude"
        value={t}
        min={0}
        max={80}
        step={5}
        onChange={setT}
        testId="pd-t"
        left="0°"
        right="80°N"
      />
      <Slider label="Difference in longitude" value={d} min={10} max={180} step={5} onChange={setD} testId="pd-d" />
      <Readout
        testId="pd-readout"
        rows={[
          ["Same gap on the equator", km((d / 360) * 2 * PI * R)],
          ["Radius of the parallel", `6400 cos ${t}° = ${km(R * Math.cos(rad(t)))}`],
          ["XY", `${d}/360 × 2π × 6400 cos ${t}° = ${km(along)}`],
        ]}
      />
      <Note>Move up the slider: the same longitude gap gets shorter, because the circle shrinks by cos θ.</Note>
    </Stage>
  );
}

// ---------- Over the pole ----------

export function OverPoleVisual() {
  const [t, setT] = useState(60);
  const fig = useMemo(
    () =>
      earthSliceFigure({
        places: [
          { name: "A", lat: t, side: 1 },
          { name: "B", lat: t, side: -1 },
        ],
        arcs: [
          { from: t, to: 90, side: 1 },
          { from: t, to: 90, side: -1 },
        ],
        angles: [{ a: "A", b: "B", label: `${180 - 2 * t}°` }],
        alt: `A and B at ${t}°N on opposite meridians; the angle between them at the centre is ${180 - 2 * t} degrees.`,
      }),
    [t],
  );
  const pole = ((180 - 2 * t) / 360) * 2 * PI * R;
  const par = 0.5 * 2 * PI * R * Math.cos(rad(t));
  return (
    <Stage testId="vis-over-pole">
      <PlaneCanvas fig={fig} height={250} label={`A and B at ${t}°N on opposite sides of the earth.`} testId="op-svg" />
      <Slider label="Latitude of A and B" value={t} min={10} max={85} step={5} onChange={setT} testId="op-t" />
      <Readout
        testId="op-readout"
        rows={[
          ["Over the pole: angle", `180° − 2 × ${t}° = ${180 - 2 * t}°`],
          ["Over the pole", km(pole)],
          ["Along the parallel (half way round)", km(par)],
        ]}
      />
      <Note>
        The route over the pole is part of a great circle, the biggest circle on the earth, so it is the shortest way.
      </Note>
    </Stage>
  );
}
