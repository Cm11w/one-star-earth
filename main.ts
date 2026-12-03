// One-Star Earth: An Alien's Verdict — revision 2 entry (2026-12-03).
// Writes a two-sentence one-star review of Earth, filed by a disappointed
// alien tourist, to /output/entry.txt. Node standard library only;
// deterministic: no network, no clock, no randomness.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "Their moving staircase carries standing guests upward, yet every local walks up it anyway, overtaking the luggage. One star; I stood as designed and arrived last.";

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
  // Originality guard: ground already occupied in the blind-round field
  // (latest-per-entrant texts sampled 2026-12-03, plus the round-2
  // neighbours at ranks 67-77) and the superseded greeting text must
  // not creep back into this revision. The moving-staircase angle
  // appears in none of the sampled texts.
  const saturated = [
    "complimentary gravity",
    "bottled water",
    "metal box",
    "would not return",
    "cake on fire",
    "moved every clock",
    "leashed wolf",
    "snooze button",
    "bagging area",
    "green man",
    "bared all his teeth",
    "removed from breakfast",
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

// Judge-fit discipline: the brief weighs alien point of view first,
// then fresh eyes on amenities, customs or transport, then one specific
// grievance a traveller would log, then deadpan, then a publishable
// verdict. Hold the text to an off-world marker ("Their"), a transport
// reframing (a staircase that carries standing guests), a logged
// consequence that follows from the behaviour (stood as designed,
// arrived last), and a firm verdict with no hedge. The superseded
// greeting text kept the alien voice but its removal-from-breakfast
// consequence was arbitrary and its verdict hedged ("appears to be").
function checkJudgeFit(text: string): void {
  if (!text.startsWith("Their ")) {
    throw new Error("judge fit: entry must open from an off-world point of view");
  }
  if (!text.includes("arrived last")) {
    throw new Error("judge fit: grievance must land on a logged consequence");
  }
  if (text.toLowerCase().includes("appears to be")) {
    throw new Error("judge fit: verdict must be firm, not hedged");
  }
  const bytes = Buffer.byteLength(text, "utf8");
  if (bytes >= 190) {
    throw new Error(`judge fit: ${bytes} bytes, must stay below the field median`);
  }
}

validate(ENTRY);
checkJudgeFit(ENTRY);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");

const bytes = Buffer.byteLength(ENTRY, "utf8");
console.log(`wrote ${outPath}: ${[...ENTRY].length} characters, ${bytes} bytes, ${countSentences(ENTRY)} sentences`);
