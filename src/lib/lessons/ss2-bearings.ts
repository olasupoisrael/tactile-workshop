// src/lib/lessons/ss2-bearings.ts
// "See it first" lesson for New Concept Mathematics SS 2, Chapter 13: bearings.
// One step per textbook section, in book order: looking up and down, turning
// clockwise from North, then journeys split into east and north parts.
import type { Lesson } from "./types";

export const SS2_BEARINGS_LESSON: Lesson = {
  id: "ss2-bearings",
  title: "Bearings",
  chapterLabel: "SSS 2 · Chapter 13",
  intro: "Look up a tree and down a cliff, turn a compass needle and walk a two-leg journey. Always sketch first.",
  blurb: "See angles of elevation and depression, turn a compass to read three-figure and back bearings, and split a journey into east and north parts.",
  level: "ss2",
  track: "core",
  chapter: 13,
  steps: [
    {
      section: "Angles of elevation and depression",
      short: "Elevation and depression",
      think: {
        q: "You look down from the top of a cliff at a boat. Where do you measure the angle of depression from?",
        options: ["The horizontal at your eye", "The cliff face", "The sea bed", "The boat"],
        answer: 0,
        after: "Switch between looking up and looking down below.",
      },
      visuals: ["elevation"],
      why: [
        "Both angles start from a horizontal line: up for elevation, down for depression.",
        "The horizontal at the top and the ground are parallel, so the depression from the top equals the elevation from the boat (alternate angles).",
        "That leaves a right-angled triangle: tan = opposite ÷ adjacent gives a height or a distance.",
      ],
      formulas: ["\\tan\\theta = \\dfrac{\\text{height}}{\\text{distance}}", "\\text{depression from } T = \\text{elevation from } B"],
      watch: "Don't measure depression from the vertical cliff. Draw the horizontal line at the top first.",
    },
    {
      section: "The cardinal points and bearing notation",
      short: "Bearings",
      think: {
        q: "Facing North, you turn clockwise until you face South-East. How far have you turned?",
        options: ["135°", "45°", "225°", "315°"],
        answer: 0,
        after: "Turn Q round the compass below.",
      },
      visuals: ["compass"],
      why: [
        "North is 000°, East 090°, South 180°, West 270°, turning clockwise.",
        "A compass bearing like S 40° E starts at North or South and turns towards East or West: S 40° E is 180° − 40° = 140°.",
        "To come back the way you went, turn half a circle: the back bearing differs by 180°.",
      ],
      formulas: ["\\text{S}\\,40^\\circ\\,\\text{E} = 180^\\circ - 40^\\circ = 140^\\circ", "\\text{Back bearing} = \\theta \\pm 180^\\circ"],
      key: "Three-figure bearings: from North, clockwise, always three digits (045°, not 45°).",
      watch: "Draw a North line at EVERY point. The bearing of A from B is measured at B.",
    },
    {
      section: "Practical problems on bearings and distances",
      short: "Journeys",
      think: {
        q: "A boat sails 6 km on 060°, then 8 km on 150°. How far is it from where it started?",
        options: ["10 km", "14 km", "2 km", "48 km"],
        answer: 0,
        after: "Set those two bearings below.",
      },
      visuals: ["journey"],
      why: [
        "Sketch it: a North line at each point and the legs as arrows.",
        "Split each leg: east part = d sin(bearing), north part = d cos(bearing). Add up the parts.",
        "Distance = √(east² + north²). If the turn between legs isn't 90°, the cosine rule does it in one step.",
      ],
      formulas: ["\\text{East} = d\\sin\\theta,\\quad \\text{North} = d\\cos\\theta", "AC = \\sqrt{E^2 + N^2}"],
      watch: "Bearings start at North, so EAST uses sine and NORTH uses cosine: the opposite of the usual x-y habit.",
    },
  ],
};
