// Authored by Xuye Cho for the make.fun bus-excuse bounty.
//
// The prompt asks for a one-sentence excuse spoken by the bus itself
// for driving past your stop while you waved. The joke only works if
// the bus sounds guilty and defensive, not like a rider complaining.
//
// How the sentence is built:
// - "In my defense" opens like a courtroom plea, so the bus admits
//   fault while immediately trying to wriggle out of it.
// - "I saw you waving in my right mirror" is the confession: the bus
//   cannot claim it missed you, which makes every excuse after it
//   funnier and more cowardly.
// - "nobody pulled the cord since Maple" gives the bus a specific,
//   everyday alibi borrowed from passenger routine, plus a named
//   street so the route feels real instead of generic.
// - "the 8:14 was honking at my bumper" adds schedule pressure with
//   a concrete departure time, the way buses actually bunch up.
// - "for one beautiful express second" is the bus's little fantasy:
//   skipping your stop briefly felt like a promotion.
// - "I decided you were just stretching" lands the punchline last:
//   the wave gets reinterpreted as exercise, so nothing may follow.
//
// Length check: 199 characters, exactly one sentence. Long enough to
// stack three excuses, short enough to read in one breath.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const excuse =
  "In my defense, I saw you waving in my right mirror, but nobody pulled the cord since Maple, the 8:14 was honking at my bumper, and for one beautiful express second I decided you were just stretching.";

// Guard rails: fail loudly instead of writing a broken entry if the
// sentence is ever edited into something longer or multi-sentence.
function validateExcuse(text: string): void {
  if (text.length < 1 || text.length > 280) {
    throw new Error(`excuse must be 1-280 chars, got ${text.length}`);
  }
  if (text.length !== 199) {
    throw new Error(`excuse must stay 199 chars, got ${text.length}`);
  }
  // Exactly one sentence: a single terminal period at the very end,
  // and no other sentence-ending punctuation anywhere before it.
  const terminalMarks = text.match(/[.!?]/g) ?? [];
  if (terminalMarks.length !== 1 || !text.endsWith(".")) {
    throw new Error(
      `excuse must be exactly one sentence, found ${terminalMarks.length} terminal marks`,
    );
  }
  if (!text.endsWith("just stretching.")) {
    throw new Error("punchline must stay the final two words");
  }
  if (!text.startsWith("In my defense,")) {
    throw new Error("the bus must open with its own defense");
  }
  // Bus-specificity guard (revision pass 2): the excuse must stay
  // unmistakably spoken by a bus, not a generic driver. Require the
  // concrete transit details that carry the joke — the right mirror
  // (confession it saw the wave), the stop cord nobody pulled, the
  // named street Maple, the 8:14 schedule pressure at its bumper,
  // and the "express" fantasy. Dropping any one of these would let
  // the sentence collapse into a vague apology, so fail loudly.
  const requiredBusDetails = [
    "right mirror",
    "pulled the cord",
    "since Maple",
    "8:14",
    "my bumper",
    "express second",
  ] as const;
  for (const detail of requiredBusDetails) {
    if (!text.includes(detail)) {
      throw new Error(`excuse lost required bus detail: ${detail}`);
    }
  }
  // Ordering guard: confession must come before the punchline, and
  // the punchline reinterpretation ("just stretching") must be the
  // last idea — nothing may dilute it after it lands. The mirror
  // confession appearing early is what makes the final excuse a
  // knowing lie rather than an honest mistake.
  const confessionAt = text.indexOf("right mirror");
  const punchlineAt = text.indexOf("just stretching.");
  if (confessionAt === -1 || punchlineAt === -1 || confessionAt > punchlineAt) {
    throw new Error("confession must precede the stretching punchline");
  }
  // Voice guard: first-person bus throughout ("my defense", "my
  // right mirror", "my bumper", "I decided"). Reject a rewrite into
  // third person, which would break the spoken-by-the-bus premise.
  for (const voiceMarker of ["my defense", "my right mirror", "I decided"]) {
    if (!text.includes(voiceMarker)) {
      throw new Error(`excuse lost first-person bus voice: ${voiceMarker}`);
    }
  }
}

validateExcuse(excuse);

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
try {
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, "entry.txt"), excuse, "utf8");
} catch (primaryError) {
  // Fallback: if the primary output directory is unavailable (for
  // example a local run without permission to create /output), write
  // to ./output instead of crashing, but surface the failure if the
  // fallback also fails.
  const fallbackDir = join(process.cwd(), "output");
  try {
    mkdirSync(fallbackDir, { recursive: true });
    writeFileSync(join(fallbackDir, "entry.txt"), excuse, "utf8");
  } catch {
    throw primaryError;
  }
}
