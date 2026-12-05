// src/lib/past-questions/examiner-insights.ts
// What WAEC Chief Examiners' reports (WASSCE May/June and Nov/Dec, 2007–2023)
// repeatedly say about candidates, summarised in our own words. The reports
// themselves are © WAEC and are linked, not copied.

export type ExaminerInsight = {
  track: "core" | "further";
  topic: string;
  /** The weakness, paraphrased. */
  weakness: string;
  /** What to do about it. */
  tip: string;
};

export const WAEC_REPORT_LINKS = {
  core: "https://waeconline.org.ng/e-Learning/Mathematics/mathsmain.html",
  further: "https://waeconline.org.ng/e-Learning/Further/furthmain.html",
} as const;

export const WAEC_EXAMINER_INSIGHTS: readonly ExaminerInsight[] = [
  { track: "core", topic: "Graphs", weakness: "Tables of values are completed wrongly, the given scale is ignored, and few can read answers off the graph.",
    tip: "Square negatives carefully, use the scale given, and practise reading roots and intersections." },
  { track: "core", topic: "Word problems", weakness: "Candidates cannot turn the story into equations (ages, tickets, 'remainder' fractions).",
    tip: "Name the unknown, then turn each sentence into one equation." },
  { track: "core", topic: "Circle geometry", weakness: "One of the most avoided questions; theorems are poorly known.",
    tip: "Learn the six core theorems and name the one you use at every step." },
  { track: "core", topic: "Statistics", weakness: "Bar charts drawn instead of histograms; class limits used instead of boundaries; Σfx divided by the wrong number; ogives not read.",
    tip: "Use class boundaries, divide by Σf, and plot cumulative frequency at upper boundaries." },
  { track: "core", topic: "Sets", weakness: "The region outside the circles is forgotten and 'exactly two' is misread.",
    tip: "Fill the Venn diagram from the centre out and check all regions add up to the total." },
  { track: "core", topic: "Trigonometry and bearings", weakness: "Wrong ratio chosen, observer's height forgotten, elevation and depression mixed up, bearing diagrams wrong.",
    tip: "Always draw the diagram first, with the north line and the horizontal marked." },
  { track: "core", topic: "Inequalities", weakness: "The sign is not reversed when dividing by a negative; ≤ is changed to =.",
    tip: "Multiply every term when clearing fractions and keep the inequality sign to the end." },
  { track: "core", topic: "Sequences", weakness: "The nth-term formula is used when the question wants a sum; the second equation is missed.",
    tip: "'Total' or 'altogether' means Sₙ. Each fact in the question gives one equation." },
  { track: "core", topic: "Mensuration", weakness: "Faces of prisms miscounted; similar figures not used for frustums; volumes not equated when liquid is poured.",
    tip: "Sketch the net, use similar shapes for cut-off cones, and remember poured volume stays the same." },
  { track: "core", topic: "Latitude and longitude", weakness: "Longitudes subtracted across Greenwich; the R cos θ radius forgotten.",
    tip: "Add longitudes on opposite sides of Greenwich and use R cos θ along a parallel." },
  { track: "further", topic: "Mechanics", weakness: "Forces are not resolved, wrong motion formulas are used, and opposite directions are ignored.",
    tip: "Resolve every force into x and y parts and list u, v, a, s, t before choosing a formula." },
  { track: "further", topic: "Statistics", weakness: "Assumed mean ignored, unequal class widths drawn without frequency density, mean deviation left unfinished.",
    tip: "Follow the rubric's method, use frequency density for unequal widths, and finish every part." },
  { track: "further", topic: "Probability", weakness: "'At least' and 'exactly once' are misread; probabilities multiplied where they should be added.",
    tip: "List the cases. Multiply along one case and add different cases. At least one = 1 − P(none)." },
  { track: "further", topic: "Calculus", weakness: "Limits not taken in first principles; quotient rule misapplied; gradient functions treated like straight lines.",
    tip: "Learn the product and quotient rules by heart and integrate dy/dx (then find c) to get a curve." },
  { track: "further", topic: "Quadratics and inequalities", weakness: "Equations that reduce to quadratics are missed; ranges of values are not worked out; ± roots are lost.",
    tip: "Look for a hidden square, test each region of a quadratic inequality, and keep both signs of a square root." },
  { track: "further", topic: "Vectors and coordinate geometry", weakness: "Dot product misapplied; perpendicular condition unknown; the wrong vector used for a unit vector.",
    tip: "a · b is a number; perpendicular means a · b = 0 or m₁m₂ = −1." },
];

/** Topics where reports say candidates did well. */
export const WAEC_EXAMINER_STRENGTHS: readonly string[] = [
  "Simplifying quadratic expressions by factorising",
  "Indices and simultaneous equations from indices",
  "Variation (finding the constant)",
  "Partial fractions and determinants (Further Maths)",
  "Constructions with ruler and compasses, for those who attempt them",
];
