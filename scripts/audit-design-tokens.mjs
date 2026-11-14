import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Design token audit for Cast v0 (.agents/rules/design-system.md, rules 7, 8, 10).
 * Runs before ESLint via `npm run lint`.
 */

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SRC_DIR = path.resolve(ROOT, "src");
const rel = (p) => path.relative(ROOT, p).split(path.sep).join("/");

/**
 * The only files allowed to hold hex colours: the palette itself, and the test
 * that pins it to CAST.md section 2.
 */
const HEX_ALLOWED = new Set(["src/config/palette.ts", "src/config/palette.test.ts"]);
const PALETTE_FILE = "src/config/palette.ts";

/**
 * Retired Tactile Workshop code. Skipped until the approved retire step deletes it
 * (it is preserved in git on branch legacy/tactile-workshop). Remove this list then.
 */
const LEGACY_PREFIXES = [
  "src/config/design-harness.config.ts",
  "src/components/tokens/WorkshopTokenStyle.tsx",
  "src/components/shell/",
  "src/components/instruments/",
  "src/components/modules/mathematics/market-quadratics/",
  "src/app/deconstructor/",
];
const LEGACY_CSS_MARKER = "/* ---- LEGACY (Tactile Workshop, retired).";

/** Character art lives here; stricter rules apply (CAST.md section 3). */
const AVATAR_PREFIX = "src/components/avatar/";

const DEFAULT_TW_COLORS =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white";

const RULES = [
  {
    re: new RegExp(
      `\\b(?:bg|text|border|ring|fill|stroke|outline|divide|shadow|from|via|to|accent|caret|decoration|placeholder)-(?:${DEFAULT_TW_COLORS})(?:-\\d{2,3})?(?:\\/\\d{1,3})?\\b`,
      "g",
    ),
    msg: (m) => `Default Tailwind colour "${m}" (use palette tokens)`,
  },
  {
    re: /\b(?:bg|text|border|ring|fill|stroke|outline)-\[#[0-9a-fA-F]{3,8}\]/g,
    msg: (m) => `Arbitrary hex class "${m}"`,
  },
  {
    re: /\brounded(?:-[a-zA-Z0-9]+|-\[[^\]]+\])*\b/g,
    allow: new Set(["rounded-none"]),
    msg: (m) => `Radius utility "${m}" (no UI radii defined in CAST.md yet; ask)`,
  },
  {
    re: /\b(?:bg-gradient-to-\w+|bg-linear-\w+|bg-radial\b|bg-conic\b|backdrop-blur(?:-\w+)?|backdrop-filter)\b/g,
    msg: (m) => `Banned style "${m}" (no gradients or glassmorphism)`,
  },
  {
    re: /\b(?:transition-(?:all|colors|opacity|shadow|transform)|duration-\d+|ease-(?:linear|in|out|in-out))\b/g,
    msg: (m) => `Linear CSS transition "${m}" (use SPRINGS from config/motion.ts)`,
  },
];

const AVATAR_RULES = [
  {
    re: /<(?:linearGradient|radialGradient|filter|feGaussianBlur|pattern|image|img)\b/g,
    msg: (m) => `"${m}" in character art (flat fills only, no gradients, filters, textures or images)`,
  },
  {
    re: /\b(?:blur|drop-shadow|filter)\s*[:(]/g,
    msg: (m) => `"${m}" in character art (no blur, glow or filters)`,
  },
];

const HEX = /#[0-9a-fA-F]{3,8}\b/g;

function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\r\n]/g, " "))
    .replace(/(^|[^:])\/\/.*$/gm, "$1");
}

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else if (/\.(ts|tsx|css)$/.test(entry.name)) acc.push(full);
  }
  return acc;
}

const violations = [];
let scanned = 0;

for (const file of walk(SRC_DIR)) {
  const r = rel(file);
  if (LEGACY_PREFIXES.some((p) => r.startsWith(p))) continue;
  scanned++;

  let source = fs.readFileSync(file, "utf8");
  if (r.endsWith(".css")) {
    const cut = source.indexOf(LEGACY_CSS_MARKER);
    if (cut !== -1) source = source.slice(0, cut);
  }
  const lines = stripComments(source).split(/\r?\n/);
  const rules = r.startsWith(AVATAR_PREFIX) ? [...RULES, ...AVATAR_RULES] : RULES;

  lines.forEach((line, i) => {
    for (const rule of rules) {
      for (const m of line.matchAll(rule.re)) {
        if (rule.allow?.has(m[0])) continue;
        violations.push(`${r}:${i + 1} - ${rule.msg(m[0])}`);
      }
    }
    if (!HEX_ALLOWED.has(r)) {
      for (const m of line.matchAll(HEX)) {
        violations.push(`${r}:${i + 1} - Raw hex "${m[0]}" outside ${PALETTE_FILE}`);
      }
    }
  });
}

if (violations.length > 0) {
  console.error(`\n[Cast token audit] FAILED with ${violations.length} violation(s):`);
  for (const v of violations) console.error(`  - ${v}`);
  process.exit(1);
} else {
  console.log(
    `[Cast token audit] PASSED (${scanned} files scanned, ${LEGACY_PREFIXES.length} legacy paths skipped).`,
  );
}
