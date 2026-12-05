// src/lib/class-practice/syllabus/ss2-statistics.ts
// SSS 2 Chapters 14–18 (New Concept Mathematics SS 2): histograms of grouped
// data, central tendency and dispersion (discrete and grouped), cumulative
// frequency, and probability.
import type { Rng } from "@/lib/curriculum/types";
import type { BoardRow } from "@/lib/past-questions/types";
import { fixed, frac, num, options } from "./helpers";
import type { SyllabusChapter } from "./types";

/** A list of n integers whose mean is a whole number. */
function niceList(rng: Rng, n: number, lo = 1, hi = 20): number[] {
  for (;;) {
    const xs = Array.from({ length: n }, () => rng.int(lo, hi));
    if (xs.reduce((a, b) => a + b, 0) % n === 0) return xs;
  }
}

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const median = (xs: readonly number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length / 2;
  return s.length % 2 ? s[Math.floor(m)] : (s[m - 1] + s[m]) / 2;
};

/** Grouped table: classes of width w from start, with frequencies. */
function groupedTable(rng: Rng, k = 5) {
  const w = rng.pick([5, 10]);
  const start = rng.pick([0, 10, 20, 30, 40]) + (w === 5 ? 1 : 1);
  const classes = Array.from({ length: k }, (_, i) => {
    const lo = start + i * w;
    return { lo, hi: lo + w - 1, mid: lo + (w - 1) / 2, f: rng.int(2, 12) };
  });
  return { w, classes, n: sum(classes.map((c) => c.f)) };
}

const classText = (c: { lo: number; hi: number }) => `${c.lo}–${c.hi}`;

export const SS2_HISTOGRAMS: SyllabusChapter = {
  n: 14,
  title: "Histograms of grouped data",
  term: 3,
  world: "clinic",
  sections: [
    {
      title: "Grouping of data: class intervals, boundaries and marks",
      makers: [
        (rng) => {
          const w = rng.pick([5, 10]);
          const lo = rng.int(1, 9) * w + 1;
          const hi = lo + w - 1;
          return {
            prompt: `For the class ${lo}–${hi} (whole-number data), find the class boundaries.`,
            options: options(
              `${lo - 0.5} and ${hi + 0.5}`,
              [`${lo} and ${hi}`, `${lo - 1} and ${hi + 1}`, `${lo + 0.5} and ${hi - 0.5}`],
              (k) => `${lo - 0.5 + k} and ${hi + 0.5 + k}`,
            ),
            steps: [
              "For whole-number data, boundaries are half a unit outside the class limits.",
              `${lo} − 0.5 = ${lo - 0.5} and ${hi} + 0.5 = ${hi + 0.5}.`,
            ],
            tip: "Histograms are drawn on class BOUNDARIES, not class limits.",
          };
        },
        (rng) => {
          const w = rng.pick([5, 10, 20]);
          const lo = rng.int(1, 9) * w + 1;
          const hi = lo + w - 1;
          return {
            prompt: `Find the class mark (mid-value) and the class width of the class ${lo}–${hi}.`,
            options: options(
              `mark ${num((lo + hi) / 2)}, width ${w}`,
              [
                `mark ${num((lo + hi) / 2)}, width ${w - 1}`,
                `mark ${lo + hi}, width ${w}`,
                `mark ${num((hi - lo) / 2)}, width ${w}`,
              ],
              (k) => `mark ${num((lo + hi) / 2 + k)}, width ${w}`,
            ),
            steps: [
              `Class mark = (${lo} + ${hi}) ÷ 2 = ${num((lo + hi) / 2)}.`,
              `Class width = upper boundary − lower boundary = ${hi + 0.5} − ${lo - 0.5} = ${w}.`,
            ],
            tip: "Width is boundary minus boundary, not limit minus limit.",
          };
        },
      ],
    },
    {
      title: "Histogram",
      makers: [
        (rng) => {
          const f = rng.int(6, 40);
          const w = rng.pick([2, 4, 5, 10, 20]);
          return {
            prompt: `In a histogram with unequal class widths, a class of width ${w} has frequency ${f}. What height should its bar have?`,
            options: options(num(f / w, 2), [String(f), String(f * w), num(w / f, 2)], (k) => num(f / w + k, 2)),
            steps: [
              "With unequal widths, the bar height is the frequency density.",
              `Frequency density = frequency ÷ class width = ${f} ÷ ${w} = ${num(f / w, 2)}.`,
            ],
            tip: "In a histogram the AREA of each bar shows the frequency.",
          };
        },
        () => ({
          prompt: "What is the main difference between a histogram and a bar chart?",
          options: [
            "Histogram bars touch and their area shows frequency",
            "Histogram bars are always thinner",
            "A bar chart has no axes",
            "A histogram cannot show grouped data",
          ],
          steps: [
            "A histogram shows continuous (grouped) data, so its bars touch at the class boundaries.",
            "Its bar areas are proportional to the frequencies.",
          ],
        }),
      ],
    },
  ],
};

export const SS2_DISCRETE_STATS: SyllabusChapter = {
  n: 15,
  title: "Measures of central tendency and dispersion (discrete data)",
  term: 3,
  world: "clinic",
  sections: [
    {
      title: "The arithmetic mean",
      makers: [
        (rng) => {
          const xs = niceList(rng, rng.int(5, 8));
          const m = sum(xs) / xs.length;
          return {
            prompt: `Find the mean of ${xs.join(", ")}.`,
            options: options(String(m), [String(median(xs)), num(sum(xs) / (xs.length - 1), 2), String(sum(xs))], (k) =>
              String(m + k),
            ),
            steps: [`Sum = ${sum(xs)}, number of values = ${xs.length}.`, `Mean = ${sum(xs)} ÷ ${xs.length} = ${m}.`],
          };
        },
        (rng) => {
          const xs = niceList(rng, 4);
          const m = sum(xs) / 4 + rng.int(0, 3);
          const x = m * 5 - sum(xs);
          if (x < 0)
            return {
              prompt: `The mean of 4, 6, x and 10 is 7. Find x.`,
              options: ["8", "7", "28", "6"],
              steps: ["Total = 4 × 7 = 28.", "4 + 6 + x + 10 = 28, so x = 8."],
            };
          return {
            prompt: `The mean of ${xs.join(", ")} and x is ${m}. Find x.`,
            options: options(String(x), [String(m), String(m * 5), String(m * 4 - sum(xs))], (k) => String(x + k)),
            steps: [`Total of all 5 values = 5 × ${m} = ${5 * m}.`, `x = ${5 * m} − ${sum(xs)} = ${x}.`],
            tip: "Total = mean × number of values. Work with totals, not means.",
          };
        },
        (rng) => {
          const xs = [1, 2, 3, 4, 5].map((v) => v + rng.int(0, 2) * 5);
          const fs = xs.map(() => rng.int(1, 8));
          const n = sum(fs);
          const fx = sum(xs.map((x, i) => x * fs[i]));
          return {
            prompt: `Find the mean, to 2 decimal places: scores ${xs.join(", ")} with frequencies ${fs.join(", ")}.`,
            options: options(
              fixed(fx / n, 2),
              [fixed(sum(xs) / xs.length, 2), fixed(fx / xs.length, 2), fixed(n / xs.length, 2)],
              (k) => fixed(fx / n + k / 2, 2),
            ),
            steps: [
              `Σfx = ${xs.map((x, i) => `${x}×${fs[i]}`).join(" + ")} = ${fx}; Σf = ${n}.`,
              `Mean = Σfx ÷ Σf = ${fx} ÷ ${n} ≈ ${fixed(fx / n, 2)}.`,
            ],
            tip: "Divide by the total frequency Σf, not by the number of different scores.",
          };
        },
      ],
    },
    {
      title: "The median",
      makers: [
        (rng) => {
          const xs = Array.from({ length: rng.int(6, 9) }, () => rng.int(1, 30));
          const s = [...xs].sort((a, b) => a - b);
          const med = median(xs);
          return {
            prompt: `Find the median of ${xs.join(", ")}.`,
            options: options(
              num(med),
              [
                num(median(xs.slice(0, xs.length))) === num(med)
                  ? String(xs[Math.floor(xs.length / 2)])
                  : num(median(xs)),
                num(sum(xs) / xs.length, 1),
                String(s[s.length - 1] - s[0]),
              ],
              (k) => num(med + k),
            ),
            steps: [
              `In order: ${s.join(", ")}.`,
              s.length % 2
                ? `The middle (${(s.length + 1) / 2}th) value is ${med}.`
                : `Even count: average the two middle values, ${s[s.length / 2 - 1]} and ${s[s.length / 2]}: ${num(med)}.`,
            ],
            tip: "Sort first! The median of unsorted data is a common slip.",
          };
        },
      ],
    },
    {
      title: "The mode",
      makers: [
        (rng) => {
          let mode = rng.int(2, 15);
          if (mode === 3) mode = 4;
          const others = rng.shuffle(Array.from({ length: 20 }, (_, i) => i + 1).filter((v) => v !== mode)).slice(0, 5);
          const xs = rng.shuffle([...others, mode, mode, mode]);
          return {
            prompt: `Find the mode of ${xs.join(", ")}.`,
            options: options(String(mode), [num(median(xs)), num(sum(xs) / xs.length, 1), "3"], (k) =>
              String(mode + k),
            ),
            steps: [
              `${mode} appears 3 times, more than any other value.`,
              `Mode = ${mode}. (3 is how often it appears, not the mode.)`,
            ],
          };
        },
      ],
    },
    {
      title: "Mixtures and average rate",
      makers: [
        (rng) => {
          const d1 = rng.int(20, 120);
          const s1 = rng.pick([20, 30, 40, 60]);
          const d2 = rng.int(20, 120);
          const s2 = rng.pick([40, 50, 60, 80]);
          const t = d1 / s1 + d2 / s2;
          const avg = (d1 + d2) / t;
          return {
            prompt: `A bus travels ${d1} km at ${s1} km/h and then ${d2} km at ${s2} km/h. Find its average speed for the whole journey, to 1 decimal place.`,
            options: options(
              `${fixed(avg, 1)} km/h`,
              [`${fixed((s1 + s2) / 2, 1)} km/h`, `${fixed((d1 + d2) / 2, 1)} km/h`, `${fixed(avg + 5, 1)} km/h`],
              (k) => `${fixed(avg + k, 1)} km/h`,
            ),
            steps: [
              `Time = ${d1}/${s1} + ${d2}/${s2} = ${fixed(t, 3)} h.`,
              `Average speed = total distance ÷ total time = ${d1 + d2} ÷ ${fixed(t, 3)} ≈ ${fixed(avg, 1)} km/h.`,
            ],
            tip: "Average speed is NOT the average of the speeds: use total distance ÷ total time.",
          };
        },
        (rng) => {
          const a = rng.int(2, 10);
          const p = rng.pick([400, 500, 600, 800]);
          const b = rng.int(2, 10);
          const q = rng.pick([900, 1000, 1200, 1500]);
          const avg = (a * p + b * q) / (a + b);
          return {
            prompt: `A trader mixes ${a} kg of rice at ₦${p} per kg with ${b} kg at ₦${q} per kg. Find the cost per kg of the mixture, to the nearest naira.`,
            options: options(
              `₦${Math.round(avg)}`,
              [`₦${Math.round((p + q) / 2)}`, `₦${a * p + b * q}`, `₦${Math.round((a * q + b * p) / (a + b))}`],
              (k) => `₦${Math.round(avg) + 10 * k}`,
            ),
            steps: [
              `Total cost = ${a} × ${p} + ${b} × ${q} = ₦${a * p + b * q}.`,
              `Cost per kg = ${a * p + b * q} ÷ ${a + b} ≈ ₦${Math.round(avg)}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Measures of dispersion: range, variance and standard deviation",
      makers: [
        (rng) => {
          const xs = niceList(rng, rng.int(4, 6), 1, 15);
          const m = sum(xs) / xs.length;
          const sq = xs.map((x) => (x - m) ** 2);
          const v = sum(sq) / xs.length;
          const ask = rng.pick(["range", "variance", "standard deviation"] as const);
          const ans =
            ask === "range"
              ? String(Math.max(...xs) - Math.min(...xs))
              : ask === "variance"
                ? num(v, 2)
                : fixed(Math.sqrt(v), 2);
          return {
            prompt: `Find the ${ask} of ${xs.join(", ")}${ask === "standard deviation" ? ", to 2 decimal places" : ""}.`,
            options: options(
              ans,
              ask === "range"
                ? [String(Math.max(...xs)), String(m), num(v, 2)]
                : ask === "variance"
                  ? [fixed(Math.sqrt(v), 2), num(sum(sq) / (xs.length - 1), 2), num(sum(sq), 2)]
                  : [num(v, 2), fixed(Math.sqrt(sum(sq) / (xs.length - 1)), 2), fixed(Math.sqrt(v) + 1, 2)],
              (k) => (ask === "range" ? String(Number(ans) + k) : fixed(Number(ans) + k / 2, 2)),
            ),
            steps:
              ask === "range"
                ? [
                    `Largest = ${Math.max(...xs)}, smallest = ${Math.min(...xs)}.`,
                    `Range = ${Math.max(...xs) - Math.min(...xs)}.`,
                  ]
                : [
                    `Mean = ${sum(xs)} ÷ ${xs.length} = ${m}. Squared deviations: ${sq.join(", ")}; sum = ${sum(sq)}.`,
                    `Variance = ${sum(sq)} ÷ ${xs.length} = ${num(v, 2)}.`,
                    ...(ask === "standard deviation"
                      ? [`Standard deviation = √${num(v, 2)} ≈ ${fixed(Math.sqrt(v), 2)}.`]
                      : []),
                  ],
            tip: "Standard deviation = √variance. Square the deviations before averaging them.",
          };
        },
      ],
    },
  ],
};

function tableRows(
  classes: readonly { lo: number; hi: number; f: number }[],
  extra?: (i: number) => string,
): BoardRow[] {
  return classes.map((c, i) => ({ c: [classText(c), String(c.f), extra ? extra(i) : ""] }));
}

export const SS2_GROUPED_STATS: SyllabusChapter = {
  n: 16,
  title: "Measures of central tendency and dispersion (grouped data)",
  term: 3,
  world: "clinic",
  sections: [
    {
      title: "Mean of grouped data",
      makers: [
        (rng) => {
          const t = groupedTable(rng, 4);
          const fx = sum(t.classes.map((c) => c.f * c.mid));
          const mean = fx / t.n;
          return {
            prompt: `Find the mean, to 1 decimal place: ${t.classes.map((c) => `${classText(c)} (f = ${c.f})`).join(", ")}.`,
            options: options(
              fixed(mean, 1),
              [
                fixed(sum(t.classes.map((c) => c.f * c.lo)) / t.n, 1),
                fixed(fx / t.classes.length, 1),
                fixed(sum(t.classes.map((c) => c.mid)) / t.classes.length, 1),
              ],
              (k) => fixed(mean + k, 1),
            ),
            steps: [
              `Use class marks x: ${t.classes.map((c) => num(c.mid)).join(", ")}.`,
              `Σfx = ${num(fx)} and Σf = ${t.n}.`,
              `Mean = ${num(fx)} ÷ ${t.n} ≈ ${fixed(mean, 1)}.`,
            ],
            tip: "Use the class mark (middle) of each class as x, not the lower limit.",
            board: {
              kind: "table",
              headers: ["Class", "f", "x · fx"],
              rows: [
                ...tableRows(t.classes, (i) => `${num(t.classes[i].mid)} · ${num(t.classes[i].mid * t.classes[i].f)}`),
                { c: ["Σ", String(t.n), `Σfx = ${num(fx)}`], line: true, answer: true },
              ],
            },
          };
        },
      ],
    },
    {
      title: "Median of grouped data",
      makers: [
        (rng) => {
          const t = groupedTable(rng, 5);
          const half = t.n / 2;
          let cf = 0;
          let idx = 0;
          for (; idx < t.classes.length; idx++) {
            if (cf + t.classes[idx].f >= half) break;
            cf += t.classes[idx].f;
          }
          const c = t.classes[idx];
          const L = c.lo - 0.5;
          const med = L + ((half - cf) / c.f) * t.w;
          return {
            prompt: `Estimate the median, to 1 decimal place: ${t.classes.map((k) => `${classText(k)} (f = ${k.f})`).join(", ")}.`,
            options: options(
              fixed(med, 1),
              [
                fixed(c.mid, 1),
                fixed(c.lo + ((half - cf) / c.f) * t.w, 1) === fixed(med, 1)
                  ? fixed(med + 0.5, 1)
                  : fixed(c.lo + ((half - cf) / c.f) * t.w, 1),
                fixed(L + (half / c.f) * t.w, 1),
              ],
              (k) => fixed(med + k, 1),
            ),
            steps: [
              `N = ${t.n}, so the median is the ${num(half)}th value. It lies in ${classText(c)}.`,
              `Median = L + [(N/2 − cf) ÷ f] × c = ${L} + [(${num(half)} − ${cf}) ÷ ${c.f}] × ${t.w}.`,
              `≈ ${fixed(med, 1)}.`,
            ],
            tip: "L is the lower class BOUNDARY of the median class; cf is the cumulative frequency BEFORE it.",
          };
        },
      ],
    },
    {
      title: "Mode of grouped data",
      makers: [
        (rng) => {
          const t = groupedTable(rng, 5);
          const fs = t.classes.map((c) => c.f);
          const top = Math.max(...fs);
          const i = fs.indexOf(top);
          const before = i > 0 ? fs[i - 1] : 0;
          const after = i < fs.length - 1 ? fs[i + 1] : 0;
          const d1 = top - before;
          const d2 = top - after;
          const L = t.classes[i].lo - 0.5;
          const mode = L + (d1 / (d1 + d2 || 1)) * t.w;
          return {
            prompt: `Estimate the mode, to 1 decimal place: ${t.classes.map((k) => `${classText(k)} (f = ${k.f})`).join(", ")}.`,
            options: options(
              fixed(mode, 1),
              [fixed(t.classes[i].mid, 1), fixed(L + (d2 / (d1 + d2 || 1)) * t.w, 1), String(top)],
              (k) => fixed(mode + k, 1),
            ),
            steps: [
              `The modal class is ${classText(t.classes[i])} (highest frequency, ${top}).`,
              `d₁ = ${top} − ${before} = ${d1}, d₂ = ${top} − ${after} = ${d2}.`,
              `Mode = L + [d₁ ÷ (d₁ + d₂)] × c = ${L} + (${d1} ÷ ${d1 + d2}) × ${t.w} ≈ ${fixed(mode, 1)}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Variance and standard deviation of grouped data",
      makers: [
        (rng) => {
          const t = groupedTable(rng, 4);
          const mean = sum(t.classes.map((c) => c.f * c.mid)) / t.n;
          const v = sum(t.classes.map((c) => c.f * (c.mid - mean) ** 2)) / t.n;
          return {
            prompt: `Find the standard deviation, to 1 decimal place: ${t.classes.map((k) => `${classText(k)} (f = ${k.f})`).join(", ")}.`,
            options: options(
              fixed(Math.sqrt(v), 1),
              [
                fixed(v, 1),
                fixed(Math.sqrt((v * t.n) / (t.n - 1)), 1) === fixed(Math.sqrt(v), 1)
                  ? fixed(Math.sqrt(v) + 1, 1)
                  : fixed(Math.sqrt((v * t.n) / (t.n - 1)), 1),
                fixed(Math.sqrt(v) / 2, 1),
              ],
              (k) => fixed(Math.sqrt(v) + k, 1),
            ),
            steps: [
              `Mean x̄ = Σfx ÷ Σf ≈ ${fixed(mean, 2)} (using class marks).`,
              `Σf(x − x̄)² ÷ Σf ≈ ${fixed(v, 2)} = variance.`,
              `Standard deviation = √${fixed(v, 2)} ≈ ${fixed(Math.sqrt(v), 1)}.`,
            ],
            tip: "Multiply each squared deviation by its frequency before adding.",
          };
        },
      ],
    },
  ],
};

export const SS2_CUMULATIVE: SyllabusChapter = {
  n: 17,
  title: "Cumulative frequency graph",
  term: 3,
  world: "clinic",
  sections: [
    {
      title: "Cumulative frequency",
      makers: [
        (rng) => {
          const t = groupedTable(rng, 5);
          const k = rng.int(2, 4);
          const cf = sum(t.classes.slice(0, k + 1).map((c) => c.f));
          return {
            prompt: `Frequencies for ${t.classes.map(classText).join(", ")} are ${t.classes.map((c) => c.f).join(", ")}. Find the cumulative frequency of the class ${classText(t.classes[k])}.`,
            options: options(String(cf), [String(t.classes[k].f), String(cf - t.classes[k].f), String(t.n)], (j) =>
              String(cf + j),
            ),
            steps: [
              "Cumulative frequency is the running total of frequencies.",
              `${t.classes
                .slice(0, k + 1)
                .map((c) => c.f)
                .join(" + ")} = ${cf}.`,
            ],
            tip: "An ogive is plotted at each class's UPPER boundary against its cumulative frequency.",
          };
        },
      ],
    },
    {
      title: "Quartiles and percentiles",
      makers: [
        (rng) => {
          const n = rng.pick([40, 60, 80, 100, 120, 200]);
          const which = rng.pick([
            { name: "lower quartile", pos: n / 4 },
            { name: "upper quartile", pos: (3 * n) / 4 },
            { name: "median", pos: n / 2 },
            { name: "90th percentile", pos: (90 * n) / 100 },
          ]);
          return {
            prompt: `An ogive shows the marks of ${n} students. At which cumulative frequency do you read the ${which.name}?`,
            options: options(
              num(which.pos),
              [
                num(n / 2 === which.pos ? n / 4 : n / 2),
                num(which.pos + 1),
                num(n - which.pos === which.pos ? n : n - which.pos),
              ],
              (k) => num(which.pos + 2 + k),
            ),
            steps: [
              `For ${n} values, Q₁ is at N/4, the median at N/2, Q₃ at 3N/4 and the kth percentile at kN/100.`,
              `The ${which.name} is read at ${num(which.pos)}.`,
            ],
          };
        },
        (rng) => {
          const q1 = rng.int(20, 45);
          const q3 = q1 + rng.int(10, 30);
          return {
            prompt: `From an ogive, Q₁ = ${q1} and Q₃ = ${q3}. Find the semi-interquartile range.`,
            options: options(num((q3 - q1) / 2), [String(q3 - q1), num((q3 + q1) / 2), String(q3 + q1)], (k) =>
              num((q3 - q1) / 2 + k),
            ),
            steps: [
              `Interquartile range = Q₃ − Q₁ = ${q3 - q1}.`,
              `Semi-interquartile range = ${q3 - q1} ÷ 2 = ${num((q3 - q1) / 2)}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Cumulative percentage curve",
      makers: [
        (rng) => {
          const t = groupedTable(rng, 5);
          const k = rng.int(1, 3);
          const cf = sum(t.classes.slice(0, k + 1).map((c) => c.f));
          const pct = (cf / t.n) * 100;
          return {
            prompt: `Frequencies for ${t.classes.map(classText).join(", ")} are ${t.classes.map((c) => c.f).join(", ")}. What percentage scored ${t.classes[k].hi} or less, to 1 decimal place?`,
            options: options(
              `${fixed(pct, 1)}%`,
              [`${fixed((t.classes[k].f / t.n) * 100, 1)}%`, `${fixed(100 - pct, 1)}%`, `${cf}%`],
              (j) => `${fixed(pct + j, 1)}%`,
            ),
            steps: [
              `Cumulative frequency up to ${classText(t.classes[k])}: ${cf} out of ${t.n}.`,
              `(${cf} ÷ ${t.n}) × 100% ≈ ${fixed(pct, 1)}%.`,
            ],
          };
        },
      ],
    },
  ],
};

const COLOURS = ["red", "blue", "green", "yellow", "white"] as const;

export const SS2_PROBABILITY: SyllabusChapter = {
  n: 18,
  title: "Probability",
  term: 3,
  world: "clinic",
  sections: [
    {
      title: "Experimental and theoretical probability",
      makers: [
        (rng) => {
          const n = rng.pick([50, 80, 100, 120, 200]);
          const h = rng.int(Math.floor(n * 0.35), Math.floor(n * 0.65));
          return {
            prompt: `A coin was tossed ${n} times and showed heads ${h} times. Find the experimental probability of a head.`,
            options: options(
              frac(h, n),
              [frac(1, 2) === frac(h, n) ? frac(h + 1, n) : frac(1, 2), frac(n - h, n), frac(h, n - h)],
              (k) => frac(h + k, n),
            ),
            steps: [
              "Experimental probability = number of times the event happened ÷ number of trials.",
              `${h} ÷ ${n} = ${frac(h, n)}.`,
            ],
          };
        },
        (rng) => {
          const n = rng.pick([60, 120, 180, 300, 600]);
          const face = rng.int(1, 6);
          return {
            prompt: `A fair die is thrown ${n} times. How many times would you expect to get a ${face}?`,
            options: options(String(n / 6), [String(n / face), String(n / 2), String(face)], (k) =>
              String(n / 6 + k * 5),
            ),
            steps: [`P(${face}) = 1/6.`, `Expected number = 1/6 × ${n} = ${n / 6}.`],
            tip: "Expected number = probability × number of trials.",
          };
        },
      ],
    },
    {
      title: "Equally likely events",
      makers: [
        (rng) => {
          const counts = COLOURS.slice(0, 3).map(() => rng.int(2, 9));
          const i = rng.int(0, 2);
          const n = sum(counts);
          return {
            prompt: `A bag has ${counts.map((c, k) => `${c} ${COLOURS[k]}`).join(", ")} balls. One ball is picked at random. Find P(${COLOURS[i]}).`,
            options: options(
              frac(counts[i], n),
              [frac(1, 3), frac(counts[i], n - counts[i]), frac(n - counts[i], n)],
              (k) => frac(counts[i] + k, n),
            ),
            steps: [
              `Total balls = ${n}; ${COLOURS[i]} balls = ${counts[i]}.`,
              `P = ${counts[i]}/${n}${frac(counts[i], n) !== `${counts[i]}/${n}` ? ` = ${frac(counts[i], n)}` : ""}.`,
            ],
          };
        },
        (rng) => {
          const evs = [
            { d: "a prime number", n: 3 },
            { d: "an even number", n: 3 },
            { d: "a number greater than 4", n: 2 },
            { d: "a multiple of 3", n: 2 },
            { d: "a number less than 3", n: 2 },
            { d: "a factor of 6", n: 4 },
          ];
          const e = rng.pick(evs);
          return {
            prompt: `A fair die is thrown once. Find the probability of getting ${e.d}.`,
            options: options(frac(e.n, 6), [frac(e.n + 1, 6), frac(1, 6), frac(6 - e.n, 6)], (k) => frac(e.n, 6 + k)),
            steps: [`There are ${e.n} favourable outcomes out of 6.`, `P = ${e.n}/6 = ${frac(e.n, 6)}.`],
          };
        },
      ],
    },
    {
      title: "Mutually exclusive events (addition law)",
      makers: [
        (rng) => {
          const counts = COLOURS.slice(0, 3).map(() => rng.int(2, 9));
          const n = sum(counts);
          return {
            prompt: `A bag has ${counts.map((c, k) => `${c} ${COLOURS[k]}`).join(", ")} beads. One is picked at random. Find P(${COLOURS[0]} or ${COLOURS[1]}).`,
            options: options(
              frac(counts[0] + counts[1], n),
              [frac(counts[0] * counts[1], n * n), frac(counts[2], n), frac(counts[0] + counts[1], 2 * n)],
              (k) => frac(counts[0] + counts[1] + k, n),
            ),
            steps: [
              "The events cannot happen together, so add the probabilities.",
              `${counts[0]}/${n} + ${counts[1]}/${n} = ${frac(counts[0] + counts[1], n)}.`,
            ],
            tip: "“Or” with mutually exclusive events → ADD.",
          };
        },
      ],
    },
    {
      title: "Independent events (multiplication law)",
      makers: [
        (rng) => {
          const p = rng.pick([
            [1, 2],
            [1, 3],
            [2, 3],
            [3, 4],
            [2, 5],
            [3, 5],
          ] as const);
          const q = rng.pick([
            [1, 2],
            [1, 4],
            [3, 4],
            [2, 5],
            [4, 5],
          ] as const);
          return {
            prompt: `The probability that Ada passes is ${p[0]}/${p[1]} and that Bisi passes is ${q[0]}/${q[1]}, independently. Find the probability that both pass.`,
            options: options(
              frac(p[0] * q[0], p[1] * q[1]),
              [
                frac(p[0] * q[1] + q[0] * p[1], p[1] * q[1]),
                frac(p[0] + q[0], p[1] + q[1]),
                frac((p[1] - p[0]) * (q[1] - q[0]), p[1] * q[1]),
              ],
              (k) => frac(p[0] * q[0] + k, p[1] * q[1]),
            ),
            steps: [
              "Independent events: multiply the probabilities.",
              `${p[0]}/${p[1]} × ${q[0]}/${q[1]} = ${frac(p[0] * q[0], p[1] * q[1])}.`,
            ],
            tip: "“And” with independent events → MULTIPLY.",
          };
        },
        (rng) => {
          const t = rng.int(5, 9);
          const pairs: [number, number][] = [];
          for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === t) pairs.push([a, b]);
          return {
            prompt: `Two fair dice are thrown. Find the probability that the total is ${t}.`,
            options: options(
              frac(pairs.length, 36),
              [frac(1, 6) === frac(pairs.length, 36) ? frac(1, 12) : frac(1, 6), frac(pairs.length, 12), frac(t, 36)],
              (k) => frac(pairs.length + k, 36),
            ),
            steps: [
              `There are 36 equally likely outcomes. Totals of ${t}: ${pairs.map((p) => `(${p[0]}, ${p[1]})`).join(", ")}.`,
              `P = ${pairs.length}/36 = ${frac(pairs.length, 36)}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Probability with and without replacement",
      makers: [
        (rng) => {
          const r = rng.int(2, 7);
          const b = rng.int(2, 7);
          const n = r + b;
          const repl = rng.next() < 0.5;
          const ans = repl ? frac(r * r, n * n) : frac(r * (r - 1), n * (n - 1));
          return {
            prompt: `A box has ${r} red and ${b} black pens. Two are picked one after the other ${repl ? "WITH" : "WITHOUT"} replacement. Find P(both red).`,
            options: options(
              ans,
              [repl ? frac(r * (r - 1), n * (n - 1)) : frac(r * r, n * n), frac(2 * r, n), frac(r, n)],
              (k) => frac(r * r + k, n * n),
            ),
            steps: repl
              ? [`Each pick: P(red) = ${r}/${n}.`, `${r}/${n} × ${r}/${n} = ${ans}.`]
              : [
                  `First red: ${r}/${n}. Then ${r - 1} red are left out of ${n - 1}.`,
                  `${r}/${n} × ${r - 1}/${n - 1} = ${ans}.`,
                ],
            tip: "Without replacement, the second fraction has one fewer on top AND bottom.",
          };
        },
      ],
    },
    {
      title: "Probability tree and complementary events",
      makers: [
        (rng) => {
          const p = rng.pick([
            [1, 3],
            [1, 4],
            [2, 5],
            [1, 5],
            [3, 10],
          ] as const);
          const n = rng.pick([2, 3]);
          const none = (p[1] - p[0]) ** n;
          const total = p[1] ** n;
          return {
            prompt: `The probability that a seed germinates is ${p[0]}/${p[1]}. ${n} seeds are planted. Find the probability that at least one germinates.`,
            options: options(
              frac(total - none, total),
              [frac(none, total), frac(p[0] ** n, total), frac(n * p[0], p[1])],
              (k) => frac(total - none + k, total),
            ),
            steps: [
              `P(none germinates) = (${p[1] - p[0]}/${p[1]})${n === 2 ? "²" : "³"} = ${frac(none, total)}.`,
              `P(at least one) = 1 − ${frac(none, total)} = ${frac(total - none, total)}.`,
            ],
            tip: "“At least one” = 1 − P(none). It is much quicker than adding every branch.",
          };
        },
      ],
    },
  ],
};
