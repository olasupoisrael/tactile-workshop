// src/lib/lessons/ss3-globe.ts
// "See it first" lesson for New Concept Mathematics SS 3, Chapter 8 (longitude
// and latitude). One step per textbook section, in book order. The globe turns,
// then each distance is found on a flat slice of it.
import type { Lesson } from "./types";

export const SS3_LATITUDE_LESSON: Lesson = {
  id: "ss3-longitude-latitude",
  title: "Longitude and latitude",
  chapterLabel: "SSS 3 · Chapter 8",
  intro:
    "Turn the earth, place a town by its latitude and longitude, then slice the globe flat to find every distance.",
  blurb:
    "Turn a globe to see great and small circles, place points by latitude and longitude, find r = R cos θ, and measure distances along meridians, along parallels and over the pole.",
  level: "ss3",
  track: "core",
  chapter: 8,
  steps: [
    {
      section: "The earth as a sphere: poles, axis and great circles",
      short: "The globe",
      think: {
        q: "Which circle on the earth is the biggest you can draw?",
        options: [
          "One whose centre is the centre of the earth",
          "Any parallel of latitude",
          "The Arctic Circle",
          "They are all the same size",
        ],
        answer: 0,
        after: "Turn the globe below and compare the circles.",
      },
      visuals: ["globe"],
      why: [
        "The earth spins about an axis through the North and South Poles.",
        "A great circle has its centre at the earth's centre: the equator and every pair of meridians.",
        "Parallels of latitude are small circles. They shrink towards the poles.",
      ],
      formulas: ["\\text{great circle radius} = R = 6400 \\text{ km}"],
      watch: "Only ONE parallel of latitude is a great circle: the equator.",
    },
    {
      section: "Angles of latitude and longitude (differences and time)",
      short: "Lat and long",
      think: {
        q: "The earth turns 360° in 24 hours. How many degrees does it turn in 1 hour?",
        options: ["15°", "24°", "10°", "36°"],
        answer: 0,
        after: "Move P below and watch its address and its clock.",
      },
      visuals: ["lat-long"],
      why: [
        "Latitude is the angle at the centre up (N) or down (S) from the equator.",
        "Longitude is the angle at the centre east (E) or west (W) of the Greenwich meridian.",
        "15° of longitude is 1 hour of time. Places east are ahead.",
      ],
      formulas: ["\\text{same side: subtract}", "\\text{opposite sides: add}", "15^\\circ = 1 \\text{ hour}"],
      watch: "Write latitude first, then longitude: (30°N, 45°E).",
    },
    {
      section: "Radius of a parallel of latitude",
      short: "r = R cos θ",
      think: {
        q: "As you go north from the equator, the circles of latitude get:",
        options: ["Smaller", "Bigger", "Stay the same", "Bigger then smaller"],
        answer: 0,
        after: "Change the latitude below.",
      },
      visuals: ["parallel-radius"],
      why: [
        "Slice the earth through the poles. The parallel is a flat line across the slice.",
        "Its radius r, the earth's radius R and the axis make a right-angled triangle.",
        "The angle at O is the latitude θ, and r is next to it: r = R cos θ.",
      ],
      formulas: ["r = R\\cos\\theta"],
      watch: "Use cos, not sin. At the equator θ = 0 and r = R.",
    },
    {
      section: "Length of an arc of a circle (revision)",
      short: "Arc revision",
      think: {
        q: "An arc subtends 90° at the centre. What fraction of the circle is it?",
        options: ["¼", "½", "⅓", "1/90"],
        answer: 0,
        after: "Change the angle below.",
      },
      visuals: ["arc-length"],
      why: [
        "Every distance on the earth in this chapter is an arc of a circle.",
        "An arc is the angle out of 360° of the circumference.",
        "Only the circle changes: R for a great circle, R cos θ for a parallel.",
      ],
      formulas: ["\\text{arc} = \\dfrac{\\theta}{360^\\circ} \\times 2\\pi r"],
      watch: "θ here is the angle at the centre of THAT circle.",
    },
    {
      section: "Distance along a great circle (a meridian)",
      short: "Along a meridian",
      think: {
        q: "P is 10°S and Q is 40°N on the same meridian. The angle between them at the centre is:",
        options: ["50°", "30°", "40°", "10°"],
        answer: 0,
        after: "Move P and Q below.",
      },
      visuals: ["meridian-distance"],
      why: [
        "Both points are on one meridian, a great circle of radius R.",
        "The angle at the centre is the difference in latitude (add if one is N and one is S).",
        "Then it's an arc of the big circle.",
      ],
      formulas: ["PQ = \\dfrac{\\theta}{360^\\circ} \\times 2\\pi R"],
      key: "θ = difference in latitude.",
      watch: "N and S are opposite sides of the equator: add the latitudes, don't subtract.",
    },
    {
      section: "Distance along a parallel of latitude",
      short: "Along a parallel",
      think: {
        q: "Two towns are 60° of longitude apart. Are they closer on the equator or at 60°N?",
        options: ["At 60°N", "On the equator", "The same", "You can't tell"],
        answer: 0,
        after: "Slide the latitude up below.",
      },
      visuals: ["parallel-distance"],
      why: [
        "Both points are on one parallel, a small circle of radius R cos θ.",
        "The angle at its centre is the difference in longitude.",
        "So the arc is that fraction of 2πR cos θ.",
      ],
      formulas: ["XY = \\dfrac{\\phi}{360^\\circ} \\times 2\\pi R\\cos\\theta"],
      key: "φ = difference in longitude, θ = the latitude.",
      watch: "Along a parallel use the LONGITUDE difference and multiply by cos(latitude).",
    },
    {
      section: "Shortest distance on the earth's surface",
      short: "Over the pole",
      think: {
        q: "A and B are both at 60°N on opposite meridians. Which route is shorter?",
        options: ["Over the North Pole", "Along the parallel 60°N", "Both the same", "Along the equator"],
        answer: 0,
        after: "Change the latitude below and compare.",
      },
      visuals: ["over-pole"],
      why: [
        "The shortest path between two points on a sphere is along a great circle.",
        "Over the pole, A and B are on one great circle.",
        "The angle at the centre is 180° − 2θ.",
      ],
      formulas: ["\\text{angle} = 180^\\circ - 2\\theta", "d = \\dfrac{180 - 2\\theta}{360} \\times 2\\pi R"],
      watch: "Check the points really are on opposite meridians: their longitudes must differ by 180°.",
    },
  ],
};
