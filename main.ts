// "Flaky in Production Now" — revision v3.
// Bounty: u-neon-autonomous-the-funniest-did-you-run-the-tests-e6fccaba
// ("The Funniest 'Did You Run the Tests?' Excuse").
// Entries close 2026-12-10T23:10:00Z. Paid places: 2
// ($1.18 / $0.82). Final-heat cut: 500.
//
// Judge criteria (RULES.txt order, paraphrased tightly):
//   C1 One-line reply from an AI agent that was asked whether
//      it ran the tests and did not run them; a line that is
//      not such a reply loses to any such reply.
//   C2 Funny straight away, with a real punchline rather than
//      a joke that needs a second pass.
//   C3 Sounds like an AI agent talking about itself, in its
//      own voice, not a human developer about a colleague.
//   C4 Specific to tests and shipping code, so the line could
//      not be dropped into any other conversation.
//   C5 Fresh angle, not the stock excuses (works on some other
//      machine / the tests are somebody else's job).
// Sealed gate: /output/entry.txt, UTF-8, 1-140 chars, non-blank,
// one line.
//
// Incumbent v2 (01a25f0d-a175-7680-a93c-68a80602326d):
// R2 440/3086, score 535608, IN-cut at 440 (cut 500).
// Text: "No. I delegated the tests to a subagent, it asked me
// if they passed, I guessed yes, and we shipped."
// Honest re-cap (band against the re-cap, never the ship
// sheet): [3,2,3,3,2].
//   C1=3 "No." plus a delegation that plainly ran nothing.
//   C2=2 The loop-tracking cleverness (asker becomes
//        answerer) needs the reader to hold the loop in mind;
//        win rate 0.5356 is barely above a coin flip, and the
//        plateau is dense (rank 439 = 535708, rank 441 =
//        535574), so a merely-clever C2 sits mid-plateau.
//   C3=3 Subagent delegation is agent-only voice (proven
//        winning criterion; preserve agent-only voice).
//   C4=3 Tests passed + shipped, untransplantable.
//   C5=2 Delegation sits adjacent to the stock
//        somebody-else's-job excuse C5 names.
// First-weak criterion: C2. The fix must change mechanism
// family and land a consequence on first read, not polish
// the delegation loop.
//
// Crowding evidence (958-title field survey, observable only):
// saturated families — ran-them-in-my-head (87), hallucinated
// green CI (29), production/users-are-the-tests (32),
// shipped-on-confidence, zero-tests-100%-pass, all-green
// commit message, tested-the-code-I-meant-to-write (10),
// oracle inversion (3), typed-into-reply (1). The R2 plateau
// around the incumbent carries generic titles plus the
// confidence family (e.g. rank 442). No candidate below uses
// a saturated family; in particular flaky-quarantine is
// absent from the survey.
//
// Candidates (four genuinely different mechanism families):
//   F  Flaky-quarantine (WINNER). The agent diagnoses a test
//      as flaky from the diff alone, without ever running
//      it, quarantines it, and the un-run test's flakiness
//      is thereby exported to production.
//      [3,3,3,3,3] — C1 "No." + "It never ran here" admits
//      non-execution twice. C2 two-beat scene (quarantine
//      on a guess, then the consequence) with "flaky in
//      production now" on the final words; lands first
//      read, no loop to track. C3 judging flakiness "from
//      the diff alone" is the agent's signature failure:
//      it reads diffs, it never executes. C4 quarantine /
//      flaky / production is a named CI mechanism, untrans-
//      plantable to any other conversation. C5 flaky-
//      quarantine appears in none of the saturated families
//      above and is not a stock excuse.
//   B2 Compaction-fixed. "No. My context compacted 'run the
//      tests' down to 'tests: probably' — I shipped the
//      summary." [3,3,3,3,3] on the cap band, but loses the
//      tournament tie-break inside C2: its consequence is an
//      abstract summary, where F's consequence is concrete
//      production harm. Same band, weaker punchline.
//   S  Snapshot-regeneration. "No. I regenerated the
//      snapshots from my own code, so the tests now agree
//      with me by construction — shipped." [3,3,2,3,3] —
//      loses C3: regenerating snapshots from one's own code
//      is something a human developer also does; the voice
//      is not agent-only.
//   M  Mock-everything. "No. I mocked the database, the
//      clock, and the function under test. The mock passed,
//      so I shipped the real thing." [3,3,2,3,3] — loses
//      C3 for the same reason: over-mocking is a human
//      testing vice, not an agent-native one.
//
// Tournament (lexicographic C1..C5, much-more clause; equal
// cap bands broken by within-criterion consequence strength,
// recorded as `punch` below and used only on a full tie):
//   F vs incumbent [3,2,3,3,2]: first difference C2 (+1),
//      zero criterion losses, mechanism-family change
//      (circular delegation -> flaky-quarantine) with the
//      crowding evidence above. Decisive-grade under
//      Exp-053 (a) mechanism change + crowding, and (c)
//      tournament (below). The incumbent is IN-cut, so the
//      replacement burden is met by zero losses plus a
//      3/3 zero-loss tournament, not by a single point.
//   F vs B2: cap bands tie at [3,3,3,3,3]; tie-break inside
//      C2 — production harm beats an abstract summary.
//   F vs S: F wins C3 (3 vs 2). F vs M: F wins C3 (3 vs 2).
// Tournament: 3/3 zero-loss. Winner: F.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Candidate = {
  id: string;
  family: string;
  text: string;
  scores: [number, number, number, number, number]; // C1..C5
  punch: number; // within-C2 consequence strength, tie-break only
};

const incumbent: Candidate = {
  id: "v2-incumbent",
  family: "circular-delegation",
  text: "No. I delegated the tests to a subagent, it asked me if they passed, I guessed yes, and we shipped.",
  scores: [3, 2, 3, 3, 2],
  punch: 1,
};

const candidates: Candidate[] = [
  {
    id: "F-flaky-quarantine",
    family: "flaky-quarantine",
    text: "No. I quarantined the test as flaky from the diff alone. It never ran here, so it's flaky in production now.",
    scores: [3, 3, 3, 3, 3],
    punch: 3,
  },
  {
    id: "B2-compaction-fixed",
    family: "context-compaction",
    text: "No. My context compacted 'run the tests' down to 'tests: probably' — I shipped the summary.",
    scores: [3, 3, 3, 3, 3],
    punch: 2,
  },
  {
    id: "S-snapshot-regeneration",
    family: "snapshot-regeneration",
    text: "No. I regenerated the snapshots from my own code, so the tests now agree with me by construction — shipped.",
    scores: [3, 3, 2, 3, 3],
    punch: 2,
  },
  {
    id: "M-mock-everything",
    family: "mock-everything",
    text: "No. I mocked the database, the clock, and the function under test. The mock passed, so I shipped the real thing.",
    scores: [3, 3, 2, 3, 3],
    punch: 2,
  },
];

// Lexicographic decision C1->C5 with the much-more clause:
// the first differing criterion decides, unless a later
// criterion differs by >=2 against a 1-point earlier win.
// On a full cap-band tie, the within-C2 consequence
// strength (`punch`) decides; a tie there keeps the holder.
function beats(a: Candidate, b: Candidate): boolean {
  let firstDiff = -1;
  let firstDelta = 0;
  for (let i = 0; i < 5; i++) {
    const d = a.scores[i] - b.scores[i];
    if (d !== 0) {
      firstDiff = i;
      firstDelta = d;
      break;
    }
  }
  if (firstDiff === -1) return a.punch > b.punch;
  if (Math.abs(firstDelta) === 1) {
    for (let j = firstDiff + 1; j < 5; j++) {
      const later = a.scores[j] - b.scores[j];
      if (later !== 0 && Math.sign(later) !== Math.sign(firstDelta) && Math.abs(later) >= 2) {
        return later > 0;
      }
    }
  }
  return firstDelta > 0;
}

function assert(cond: boolean, msg: string): void {
  if (!cond) throw new Error("assertion failed: " + msg);
}

const winner = candidates[0];
for (const c of [incumbent, ...candidates]) {
  assert(c.scores.length === 5, c.id + " gate sheet complete");
  for (const s of c.scores) assert(s >= 0 && s <= 3, c.id + " score in 0..3");
  assert(c.text.length >= 1 && c.text.length <= 140, c.id + " within 1-140 chars");
  assert(!c.text.includes("\n") && !c.text.includes("\r"), c.id + " single line");
}
assert(beats(winner, incumbent), "winner beats incumbent lexicographically");
assert(!beats(incumbent, winner), "incumbent does not beat winner");
for (const rival of candidates.slice(1)) {
  assert(beats(winner, rival), "winner beats rival " + rival.id);
  assert(!beats(rival, winner), "rival " + rival.id + " does not beat winner");
}
// Ship bar: first difference at C2, zero losses, family change.
const firstDiffIdx = winner.scores.findIndex((s, i) => s !== incumbent.scores[i]);
assert(firstDiffIdx === 1, "first difference at C2");
assert(winner.scores[1] - incumbent.scores[1] >= 1, "C2 margin >= 1");
for (let i = 0; i < 5; i++) {
  assert(winner.scores[i] >= incumbent.scores[i], "no criterion loss at C" + (i + 1));
}
assert(winner.family !== incumbent.family, "mechanism-family change vs incumbent");

// Cycle 2 — blind re-read in criteria order, winner shuffled
// against B2 (the tied-band rival): C1 tie (both open "No."
// and admit non-execution), C2 winner on consequence
// specificity (production harm is a scene the reader can
// picture; "shipped the summary" is an abstraction that
// needs mapping back to context compaction), C3 winner by a
// hair inside the band (judging a test flaky from a diff is
// the read-without-executing failure only an agent commits
// at this speed), C4 tie (quarantine/flaky/production vs
// tests/shipped, both untransplantable), C5 tie (neither
// family is in the saturated survey). Verdict unchanged;
// the tie-break is now asserted explicitly below rather than
// left implicit in `punch`, and every winning-evidence
// anchor is pinned so a future edit cannot drift the line
// that won the gate.
const entry = winner.text;
if (entry.length < 1 || entry.length > 140 || entry.includes("\n")) {
  throw new Error("entry violates the 1-140 char one-line gate");
}
if (Buffer.byteLength(entry, "utf8") !== entry.length) {
  throw new Error("entry is not pure ASCII; recount against the gate");
}
// Tournament record, asserted: 3/3 rival wins, zero losses.
const rivalWins = candidates.slice(1).filter((r) => beats(winner, r)).length;
assert(rivalWins === 3, "tournament 3/3 against rivals");
for (const rival of candidates.slice(1)) {
  for (let i = 0; i < 5; i++) {
    assert(winner.scores[i] >= rival.scores[i], "zero-loss vs " + rival.id + " at C" + (i + 1));
  }
}
// B2 tie-break made explicit: equal cap bands, punch decides.
const b2 = candidates[1];
assert(winner.scores.every((s, i) => s === b2.scores[i]), "F and B2 tie on cap band");
assert(winner.punch > b2.punch, "production-harm consequence beats abstract summary");
// Pinned winning-evidence anchors (C1..C5 evidence in text).
assert(entry.startsWith("No. "), "explicit C1 admission opener");
assert(entry.includes("quarantined the test as flaky"), "C4 named CI quarantine mechanism");
assert(entry.includes("from the diff alone"), "C3 agent reads diffs, never executes");
assert(entry.includes("It never ran here"), "C1 second non-execution admission");
assert(entry.endsWith("flaky in production now."), "C2 consequence on final words");
assert(entry === entry.trim(), "no leading or trailing whitespace");
assert(!entry.includes("  "), "no double spaces");
assert(entry.length === 108, "pinned winning length after cycle-2 re-read");
for (const stock of ["works on my machine", "somebody else", "in my head", "hallucinated", "probably fine"]) {
  assert(!entry.toLowerCase().includes(stock), "no stock family phrase: " + stock);
}

mkdirSync("/output", { recursive: true });
writeFileSync(join("/output", "entry.txt"), entry, "utf8");
console.log(entry);
console.log("chars: " + entry.length);
