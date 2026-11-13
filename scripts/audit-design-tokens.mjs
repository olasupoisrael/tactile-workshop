import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC_DIR = path.resolve(__dirname, "../src");
const ALLOWED_HEX_FILE = path.normalize(
  path.resolve(SRC_DIR, "config/design-harness.config.ts"),
);

const BANNED_PALETTE_REGEX =
  /\b(?:bg|text|border|ring|fill|stroke|outline|divide|shadow|from|via|to|accent|caret|decoration|placeholder)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white)(?:-\d{2,3})?(?:\/\d{1,3})?\b/g;

const ROUNDED_TOKEN_REGEX = /\brounded(?:-[a-zA-Z0-9]+|-\[[^\]]+\])*\b/g;

const ALLOWED_ROUNDED = new Set([
  "rounded-panel",
  "rounded-control",
  "rounded-none",
]);

const BANNED_ARBITRARY_COLOR_REGEX =
  /\b(?:bg|text|border|ring|fill|stroke|outline)-\[#[0-9a-fA-F]{3,8}\]/g;

const BANNED_TRANSITION_REGEX =
  /\b(?:transition-(?:all|colors|opacity|shadow|transform)|duration-\d+|ease-(?:linear|in|out|in-out))\b/g;

const HEX_LITERAL_REGEX = /#[0-9a-fA-F]{3,8}\b/g;

function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (match) =>
      match.replace(/[^\r\n]/g, " "),
    )
    .replace(/\/\/.*$/gm, "");
}

function walkFiles(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(fullPath, acc);
    } else if (/\.(ts|tsx|css)$/.test(entry.name)) {
      acc.push(fullPath);
    }
  }
  return acc;
}

const files = walkFiles(SRC_DIR);
const violations = [];

for (const file of files) {
  const normalized = path.normalize(file);
  const rel = path.relative(path.resolve(__dirname, ".."), normalized);
  const rawContent = fs.readFileSync(normalized, "utf8");
  const cleanContent = stripComments(rawContent);
  const lines = cleanContent.split(/\r?\n/);

  lines.forEach((line, idx) => {
    const lineNo = idx + 1;

    for (const match of line.matchAll(BANNED_PALETTE_REGEX)) {
      violations.push(
        `${rel}:${lineNo} — Banned Tailwind palette class "${match[0]}"`,
      );
    }

    for (const match of line.matchAll(ROUNDED_TOKEN_REGEX)) {
      const token = match[0];
      if (!ALLOWED_ROUNDED.has(token)) {
        violations.push(
          `${rel}:${lineNo} — Banned border-radius utility "${token}" (use rounded-panel or rounded-control)`,
        );
      }
    }

    for (const match of line.matchAll(BANNED_ARBITRARY_COLOR_REGEX)) {
      violations.push(
        `${rel}:${lineNo} — Banned arbitrary hex class "${match[0]}"`,
      );
    }

    for (const match of line.matchAll(BANNED_TRANSITION_REGEX)) {
      violations.push(
        `${rel}:${lineNo} — Banned linear CSS transition class "${match[0]}" (use MECHANICAL_SPRINGS)`,
      );
    }

    if (normalized !== ALLOWED_HEX_FILE) {
      for (const match of line.matchAll(HEX_LITERAL_REGEX)) {
        violations.push(
          `${rel}:${lineNo} — Raw hex literal "${match[0]}" outside design-harness.config.ts`,
        );
      }
    }
  });
}

if (violations.length > 0) {
  console.error(
    `\n[Tactile Workshop Token Audit] FAILED with ${violations.length} violation(s):`,
  );
  for (const v of violations) {
    console.error(`  - ${v}`);
  }
  process.exit(1);
} else {
  console.log(
    `[Tactile Workshop Token Audit] PASSED (${files.length} files scanned, 0 banned classes, 0 stray hex literals).`,
  );
}
