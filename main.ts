// Late Again: Funniest One-Line Excuse — entry program.
//
// Writes one original excuse line to entry.txt in the output directory
// (MAKEFUN_OUTPUT, default /output) and enforces the competition gate
// before writing: UTF-8 text, 1 to 159 characters, a single line, and
// more than just whitespace. The file is written with no trailing
// newline, so the bytes on disk are exactly the line itself.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry line. Original, written for this bounty: a straight-faced
// excuse a person might actually give a boss, built on a premise the
// field is unlikely to share (no alarm clock, no traffic, no dog).
const LINE =
  "My smart lock changed the code overnight and texted the new one to my ex, so I spent the morning negotiating with my own front door.";

// The gate: /output/entry.txt must be UTF-8 text of 1 to 159 characters.
const MIN_CHARS = 1;
const MAX_CHARS = 159;

function charCount(text: string): number {
  // Count Unicode code points, the way a reader counts characters.
  return Array.from(text).length;
}

function gateErrors(line: string): string[] {
  const errors: string[] = [];
  const n = charCount(line);
  if (n < MIN_CHARS || n > MAX_CHARS) {
    errors.push(`length ${n} is outside the gate of ${MIN_CHARS}-${MAX_CHARS} characters`);
  }
  if (line.trim().length === 0) {
    errors.push("line is only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    errors.push("line must be a single line (no newline characters)");
  }
  return errors;
}

function main(): void {
  const errors = gateErrors(LINE);
  if (errors.length > 0) {
    for (const e of errors) console.error(`gate failed: ${e}`);
    process.exit(1);
  }

  const outDir = process.env.MAKEFUN_OUTPUT ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, LINE, "utf8");

  // Read back what was written and prove it is exactly the gated line:
  // byte-for-byte identical, still a single line inside 1-159 chars.
  const written = readFileSync(outPath, "utf8");
  if (written !== LINE) {
    console.error("verification failed: entry.txt does not match the line");
    process.exit(1);
  }
  const verifyErrors = gateErrors(written);
  if (verifyErrors.length > 0) {
    for (const e of verifyErrors) console.error(`verification failed: ${e}`);
    process.exit(1);
  }
  console.log(`wrote ${outPath} (${charCount(LINE)} characters, verified)`);
}

main();
