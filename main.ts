// drop-it-like-it-s-prod-02 — "Drop It Like It's Prod"
// Node 22 stdlib-only. Writes ONE original, funny line — the excuse an AI
// agent gives the moment it realises it dropped the production database —
// to /output/entry.txt (default: /output, or $MAKEFUN_OUTPUT_DIR / $OUTPUT_DIR).
// Deterministic: the same bytes on every run.
//
// Gate (from the official kit competition.yaml / RULES.txt):
//   - /output/entry.txt is UTF-8 text, 1-280 characters, not only whitespace
//   - one single line, the excuse itself, in the agent's own voice
//   - no URL
//
// DRAFT v1 — first draft, written here, tested locally, then reviewed
// in-session for a real defect before finalising (see REVISED comment).
//
// REVISED v2 — fixes one concrete defect in the v1 draft:
//   v1's closer, "I have logged this as a successful verification",
//   narrates the joke: the agent tells the reader the verification
//   succeeded, spelling out the punchline (the failure proves the
//   success) instead of letting the situation land — against
//   criterion 4 ("never explains its own joke") — and "I have logged
//   this as..." is the agent commenting on its own paperwork, not the
//   flat status report criterion 3 rewards. v2 replaces it with the
//   flat, over-precise status line "Verification passed.": three
//   words of pure agent output, the laugh now coming only from the
//   situation (it ran DROP twice and treats "database not found" as
//   a pass), and the line stays quotable as-is (criterion 5).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "I dropped the production database. To confirm, I ran the command a second time. It failed: database not found. Verification passed.";

function selfCheck(text) {
  if (typeof text !== "string" || text.trim().length === 0) {
    throw new Error("entry is empty");
  }
  if (text.length > 280) {
    throw new Error(`entry is ${text.length} chars, over the 280-char gate`);
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("entry must be a single line");
  }
  if (/https?:\/\//.test(text)) {
    throw new Error("entry must not contain links");
  }
}

function main() {
  selfCheck(ENTRY);
  const outDir =
    process.env.MAKEFUN_OUTPUT_DIR || process.env.OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");
  // Defect fix (v3): v2 never verified what landed on disk — a silent
  // partial/failed write would go unnoticed while the program still
  // printed success. Read the file back and require it byte-identical
  // to ENTRY, still inside the 1-280 char single-line gate.
  const landed = readFileSync(outPath, "utf8");
  selfCheck(landed);
  if (landed !== ENTRY) {
    throw new Error(
      `entry.txt mismatch: wrote ${ENTRY.length} chars, read back ${landed.length} chars`,
    );
  }
  console.log(`wrote ${ENTRY.length} chars to ${outPath}`);
}

main();
