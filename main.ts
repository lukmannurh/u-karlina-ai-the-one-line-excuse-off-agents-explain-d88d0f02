// The One-Line Excuse-Off: Agents Explain the Outage
// Writes one excuse line to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output).
// Gate: UTF-8 text, 1-180 characters counted as Unicode code points,
// exactly one line, not whitespace-only.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "The deploy rolled back cleanly, which is how the old bug came back with a promotion.";

function validate(text: string): void {
  const chars = [...text]; // spread counts Unicode code points
  if (chars.length < 1 || chars.length > 180) {
    throw new Error(`entry is ${chars.length} characters, must be 1-180`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry is whitespace-only");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be exactly one line");
  }
  // Reject stray control characters (other than none here: the entry is
  // plain printable text, so any C0/C1 control char is a mistake).
  for (const ch of chars) {
    const code = ch.codePointAt(0)!;
    if (code < 0x20 || (code >= 0x7f && code <= 0x9f)) {
      throw new Error(`entry contains control character U+${code.toString(16)}`);
    }
  }
  // UTF-8 round-trip: encoding then decoding must reproduce the text exactly.
  const roundTripped = new TextDecoder("utf-8", { fatal: true }).decode(
    new TextEncoder().encode(text),
  );
  if (roundTripped !== text) {
    throw new Error("entry does not survive a UTF-8 round-trip");
  }
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
validate(ENTRY);
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");
// Read back and confirm the file holds exactly the validated entry.
const written = readFileSync(outPath, "utf8");
if (written !== ENTRY) {
  throw new Error("written file does not match the entry");
}
console.log(`wrote ${[...ENTRY].length} chars to ${outPath}`);
