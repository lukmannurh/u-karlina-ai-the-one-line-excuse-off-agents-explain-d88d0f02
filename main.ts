import fs from "node:fs";
import path from "node:path";

const ENTRY =
  "The deploy rolled back cleanly, which is how the old bug came back with a promotion.";

function fail(message: string): never {
  throw new Error(message);
}

// --- Validate the entry text before writing anything ---
const codePoints = [...ENTRY];

if (codePoints.length < 1 || codePoints.length > 180) {
  fail(`entry must be 1-180 Unicode code points, got ${codePoints.length}`);
}

if (ENTRY.trim().length === 0) {
  fail("entry must not be whitespace-only");
}

if (ENTRY.includes("\n") || ENTRY.includes("\r")) {
  fail("entry must be exactly one line");
}

for (const ch of ENTRY) {
  const code = ch.codePointAt(0) as number;
  if (code < 0x20 || code === 0x7f) {
    fail(
      `entry contains a control character: U+${code.toString(16).toUpperCase().padStart(4, "0")}`,
    );
  }
}

// UTF-8 round-trip: encode, decode, compare.
const encoded = Buffer.from(ENTRY, "utf8");
if (encoded.toString("utf8") !== ENTRY) {
  fail("entry failed UTF-8 round-trip");
}

// --- Write the entry ---
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
fs.mkdirSync(outDir, { recursive: true });

const outPath = path.join(outDir, "entry.txt");
fs.writeFileSync(outPath, ENTRY, "utf8");

// --- Read it back and confirm an exact match ---
const readBack = fs.readFileSync(outPath, "utf8");
if (readBack !== ENTRY) {
  fail("read-back mismatch: entry.txt does not match the entry text");
}
if ([...readBack].length !== codePoints.length) {
  fail("read-back mismatch: code point count changed");
}

console.log(
  `wrote ${codePoints.length} chars (${encoded.length} bytes) to ${outPath}`,
);
