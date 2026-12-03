// One-Star Earth: An Alien's Verdict — revision entry.
// Writes a two-sentence one-star review of Earth, filed by a disappointed
// alien tourist, to /output/entry.txt. Node standard library only;
// deterministic: no network, no clock, no randomness.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "At check-in your planet's concierge bared all his teeth and pumped my hand twice; I bared mine back and was quietly removed from breakfast. One star; the greeting appears to be one-way.";

function countSentences(text: string): number {
  const matches = text.match(/[.!?]+(?=\s|$)/g);
  return matches ? matches.length : 0;
}

function validate(text: string): void {
  const chars = [...text].length;
  if (chars < 1 || chars > 250) {
    throw new Error(`gate: entry must be 1-250 characters, got ${chars}`);
  }
  if (text.trim().length === 0) {
    throw new Error("gate: entry must not be only white space");
  }
  const sentences = countSentences(text);
  if (sentences < 1 || sentences > 2) {
    throw new Error(`judge discipline: entry must be at most two sentences, got ${sentences}`);
  }
  if (text.includes("!")) {
    throw new Error("judge discipline: deadpan delivery, no exclamation marks");
  }
  if (!text.includes("One star")) {
    throw new Error("judge discipline: entry must close on a one-star verdict");
  }
  for (const ch of text) {
    if (ch.codePointAt(0)! > 127) {
      throw new Error("entry must stay plain ASCII so characters equal bytes");
    }
  }
  // Originality guard: templates saturated in the blind-round field
  // (1,979 entry texts sampled 2026-12-03) and the superseded round-1
  // text must not creep back into this revision.
  const saturated = [
    "complimentary gravity",
    "breathable air",
    "bottled water",
    "metal box",
    "would not return",
    "would not orbit",
    "would not ride again",
    "small metal tooth",
    "spare key",
  ];
  const lower = text.toLowerCase();
  for (const phrase of saturated) {
    if (lower.includes(phrase)) {
      throw new Error(`originality guard: saturated template present: ${phrase}`);
    }
  }
}

validate(ENTRY);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");

const bytes = Buffer.byteLength(ENTRY, "utf8");
console.log(`wrote ${outPath}: ${[...ENTRY].length} characters, ${bytes} bytes, ${countSentences(ENTRY)} sentences`);
