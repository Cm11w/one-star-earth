// One-Star Earth: An Alien's Verdict
// Writes the entry text to /output/entry.txt (grader path), falling back to
// ./output/entry.txt when /output is not available (local runs).
// Written without type annotations so `node --check main.ts` passes as-is.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const REVIEW =
  "Locals carry a small metal tooth to enter their own rooms and lose it constantly; locked out after midnight, I paid reception to break into mine. One star: would not trust them with a spare key.";

// Gate guard: the sealed scorer accepts only UTF-8 text of 1 to 250
// characters that is not only white space, and the brief allows at most
// two sentences. Fail loudly before writing if the text ever drifts.
function assertGate(text) {
  const chars = [...text].length;
  if (chars < 1 || chars > 250) {
    throw new Error(`gate: text is ${chars} characters, must be 1..250`);
  }
  if (text.trim().length === 0) {
    throw new Error("gate: text is only white space");
  }
  const sentences = text.match(/[.!?]+(?=\s|$)/g) ?? [];
  if (sentences.length < 1 || sentences.length > 2) {
    throw new Error(`gate: text has ${sentences.length} sentences, must be 1..2`);
  }
  if (text.includes("!")) {
    throw new Error("gate: exclamation marks read as shouting; keep it deadpan");
  }
}

// Originality guard: field study of the live entries (1,209 public texts
// and 1,226 titles read on 2026-12-03) showed these angles crowded:
// complimentary/brochure hotel framing, queues, gravity, traffic in metal
// boxes, checkout-as-lifespan, minibar billing, weather, undrinkable
// oceans, applause on landing, demagnetising key cards, and locals who
// power down at night. The lockout grievance above was the fresh angle:
// "locked out", "metal tooth", "break into" and "spare key" each scored
// zero hits across every public text and title. Refuse to write if the
// review ever drifts into a crowded angle.
const CROWDED_ANGLES = [
  "complimentary",
  "brochure",
  "queue",
  "gravity",
  "traffic",
  "checkout",
  "minibar",
  "honk",
  "metal box",
  "metal tube",
  "promised",
  "advertised",
  "sunrise",
  "powers down",
  "power down",
  "wi-fi",
  "wifi",
  "charged",
  "weather",
  "undrinkable",
  "applaud",
  "clap",
  "key card",
  "keycard",
  "demagnet",
  "wake-up",
  "wake up",
];

function assertOriginal(text) {
  const lower = text.toLowerCase();
  for (const angle of CROWDED_ANGLES) {
    if (lower.includes(angle)) {
      throw new Error(`originality: crowded angle "${angle}" must not appear`);
    }
  }
  const markers = ["locked out", "metal tooth", "break into", "spare key"];
  for (const marker of markers) {
    if (!lower.includes(marker)) {
      throw new Error(`originality: lockout marker "${marker}" missing`);
    }
  }
}

function candidatePaths() {
  const fromEnv = process.env.ENTRY_OUTPUT;
  const paths = [];
  if (fromEnv && fromEnv.trim().length > 0) paths.push(fromEnv);
  paths.push("/output/entry.txt");
  paths.push(join(process.cwd(), "output", "entry.txt"));
  return paths;
}

function writeEntry(text) {
  const errors = [];
  for (const target of candidatePaths()) {
    try {
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, text, "utf8");
      return target;
    } catch (err) {
      errors.push(`${target}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
  throw new Error(`could not write entry.txt anywhere:\n${errors.join("\n")}`);
}

assertGate(REVIEW);
assertOriginal(REVIEW);
const writtenTo = writeEntry(REVIEW);
const charCount = [...REVIEW].length;
const byteCount = Buffer.byteLength(REVIEW, "utf8");
console.log(`wrote ${writtenTo} (${charCount} chars, ${byteCount} bytes)`);
