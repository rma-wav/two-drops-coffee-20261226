// Passive-aggressive note for whoever left two drops in the coffee pot.
// Brief: one note, at most 180 characters, polite on the surface and pointed
// underneath. The joke must name the offence (two drops, an empty pot) rather
// than complain about coffee in general, so every candidate is scored on
// that specificity below. Pure gratitude and pure anger both lose: the note
// has to smile while it accuses.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

type Axes = {
  sting: number; // passive aggression: does it land without saying it plainly?
  specificity: number; // names the two drops / the pot, not coffee in general
  veneer: number; // polite surface a coworker could not object to out loud
  wit: number; // a turn of phrase worth rereading
  compression: number; // how much joke fits the 180-char budget
};

type Candidate = { family: string; line: string; axes: Axes };

const CANDIDATES: Candidate[] = [
  // --- Family 1: grateful sarcasm (thank them for the insult) -------------
  {
    family: "grateful sarcasm",
    line: "Thank you to whoever left two drops: the pot is now technically not empty, just emotionally unavailable.",
    axes: { sting: 9, specificity: 10, veneer: 10, wit: 10, compression: 9 },
  },
  {
    family: "grateful sarcasm",
    line: "Thanks so much for the two drops. I will treasure them while I make a whole new pot for everyone.",
    axes: { sting: 8, specificity: 9, veneer: 9, wit: 6, compression: 7 },
  },
  {
    family: "grateful sarcasm",
    line: "Thank you for thinking of us. Two drops was exactly the amount nobody could use.",
    axes: { sting: 8, specificity: 8, veneer: 9, wit: 7, compression: 8 },
  },
  {
    family: "grateful sarcasm",
    line: "Thanks for the coffee. All two drops of it.",
    axes: { sting: 7, specificity: 8, veneer: 7, wit: 6, compression: 6 },
  },
  {
    family: "grateful sarcasm",
    line: "Grateful, as always, for the generous two drops left warming in the pot since morning.",
    axes: { sting: 7, specificity: 8, veneer: 8, wit: 5, compression: 6 },
  },

  // --- Family 2: technicality (legally not empty, practically empty) -------
  {
    family: "technicality",
    line: "For the record: two drops means the pot is not empty, so technically nobody had to make more.",
    axes: { sting: 8, specificity: 9, veneer: 7, wit: 7, compression: 7 },
  },
  {
    family: "technicality",
    line: "Two drops remain, so this is not an empty pot. It is a pot with a legal defence.",
    axes: { sting: 8, specificity: 8, veneer: 6, wit: 8, compression: 8 },
  },
  {
    family: "technicality",
    line: "Technically there is coffee. Practically there is a rumour of coffee.",
    axes: { sting: 7, specificity: 5, veneer: 7, wit: 8, compression: 8 },
  },
  {
    family: "technicality",
    line: "Status update: pot contains two drops, which rounds down to no coffee at all.",
    axes: { sting: 7, specificity: 9, veneer: 6, wit: 6, compression: 7 },
  },
  {
    family: "technicality",
    line: "This pot is not empty. It is merely 99.9% empty, which I am sure is a coincidence.",
    axes: { sting: 8, specificity: 6, veneer: 7, wit: 7, compression: 7 },
  },

  // --- Family 3: office policy (fake memo voice) ---------------------------
  {
    family: "office policy",
    line: "Friendly reminder: two drops is not a serving, and the next person still needs coffee.",
    axes: { sting: 6, specificity: 9, veneer: 9, wit: 4, compression: 7 },
  },
  {
    family: "office policy",
    line: "Per kitchen policy, whoever finishes the pot makes the next one. Two drops counts as finishing it.",
    axes: { sting: 7, specificity: 9, veneer: 8, wit: 5, compression: 7 },
  },
  {
    family: "office policy",
    line: "Notice: the two-drop threshold has been reached again. Please refill before the pot files a complaint.",
    axes: { sting: 7, specificity: 8, veneer: 8, wit: 7, compression: 6 },
  },
  {
    family: "office policy",
    line: "All staff: leaving two drops does not transfer refill duty to the next person. It only announces it.",
    axes: { sting: 7, specificity: 8, veneer: 7, wit: 6, compression: 6 },
  },
  {
    family: "office policy",
    line: "Reminder that the coffee fund covers beans, not the effort of making a pot you left at two drops.",
    axes: { sting: 8, specificity: 8, veneer: 6, wit: 5, compression: 6 },
  },

  // --- Family 4: relationship metaphor (the pot as a person) ---------------
  {
    family: "relationship metaphor",
    line: "The pot says it needs space. Two drops is all the commitment it got today.",
    axes: { sting: 7, specificity: 8, veneer: 7, wit: 8, compression: 8 },
  },
  {
    family: "relationship metaphor",
    line: "It is not you, it is the two drops you left instead of making a fresh pot.",
    axes: { sting: 7, specificity: 8, veneer: 7, wit: 7, compression: 7 },
  },
  {
    family: "relationship metaphor",
    line: "Two drops and no refill: the pot is in a situationship with whoever drank last.",
    axes: { sting: 7, specificity: 8, veneer: 6, wit: 8, compression: 7 },
  },
  {
    family: "relationship metaphor",
    line: "Ghosted by the last drinker, the pot holds two drops and a lot of feelings.",
    axes: { sting: 6, specificity: 8, veneer: 7, wit: 7, compression: 7 },
  },
  {
    family: "relationship metaphor",
    line: "Dear pot, sorry someone loved you until the last two drops and then left.",
    axes: { sting: 7, specificity: 8, veneer: 8, wit: 6, compression: 7 },
  },

  // --- Family 5: forensic (evidence report on the scene) -------------------
  {
    family: "forensic",
    line: "Evidence at the scene: one warm pot, two drops, and no suspect willing to refill it.",
    axes: { sting: 7, specificity: 9, veneer: 6, wit: 7, compression: 7 },
  },
  {
    family: "forensic",
    line: "Investigation finds the pot was drained to two drops by someone who knows exactly who they are.",
    axes: { sting: 8, specificity: 9, veneer: 6, wit: 6, compression: 6 },
  },
  {
    family: "forensic",
    line: "Two drops recovered from the pot. The rest of the coffee is missing, along with the refill.",
    axes: { sting: 7, specificity: 9, veneer: 6, wit: 6, compression: 7 },
  },
  {
    family: "forensic",
    line: "Case closed: the pot did not empty itself, and two drops is the confession.",
    axes: { sting: 8, specificity: 8, veneer: 5, wit: 7, compression: 7 },
  },
];

function score(c: Candidate): number {
  // Sting and specificity carry the brief; veneer keeps it postable in a
  // shared kitchen, wit makes it memorable, compression breaks near-ties.
  const a = c.axes;
  return a.sting * 3 + a.specificity * 3 + a.veneer * 2 + a.wit * 2 + a.compression;
}

// --- Pairwise tournament of the top 5 --------------------------------------
const families = new Set(CANDIDATES.map((c) => c.family));
if (CANDIDATES.length < 20) throw new Error(`only ${CANDIDATES.length} candidates, need >= 20`);
if (families.size < 4) throw new Error(`only ${families.size} families, need >= 4`);
for (const c of CANDIDATES) {
  if (c.line.includes("\n")) throw new Error(`candidate is not one line: ${c.line}`);
  if (c.line.length > 180) throw new Error(`candidate over 180 chars (${c.line.length}): ${c.line}`);
}

const ranked = [...CANDIDATES].sort((a, b) => score(b) - score(a) || a.line.length - b.line.length);
const top5 = ranked.slice(0, 5);
console.log(`candidates: ${CANDIDATES.length} across ${families.size} families`);
for (const c of top5) console.log(`  top5 [${c.family}] score=${score(c)} len=${c.line.length}`);

const wins = new Map<Candidate, number>(top5.map((c) => [c, 0]));
for (let i = 0; i < top5.length; i++) {
  for (let j = i + 1; j < top5.length; j++) {
    const a = top5[i];
    const b = top5[j];
    // Head-to-head on the same axes; ties go to the shorter note, because a
    // kitchen note that needs explaining has already lost.
    const winner =
      score(a) !== score(b) ? (score(a) > score(b) ? a : b) : a.line.length <= b.line.length ? a : b;
    wins.set(winner, (wins.get(winner) ?? 0) + 1);
    console.log(`  ${a.family} vs ${b.family} -> ${winner.family}`);
  }
}
const champion = [...top5].sort(
  (a, b) => (wins.get(b) ?? 0) - (wins.get(a) ?? 0) || score(b) - score(a),
)[0];
console.log(`champion: [${champion.family}] wins=${wins.get(champion)} score=${score(champion)}`);

// The champion thanks the culprit (veneer), names the exact offence (two
// drops), and lands the turn: not empty, just emotionally unavailable.
// Validate the brief once more before anything is written out.
const finalLine = champion.line;
if (finalLine.includes("\n")) throw new Error("final entry must be one line");
if (finalLine.length > 180) throw new Error(`final entry ${finalLine.length} chars > 180`);
if (!finalLine.toLowerCase().includes("two drops")) throw new Error("final entry must name the two drops");

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outPath = join(outDir, "entry.txt");
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, finalLine + "\n", "utf8");
console.log(`wrote ${outPath} (${finalLine.length} chars)`);
console.log(finalLine);
