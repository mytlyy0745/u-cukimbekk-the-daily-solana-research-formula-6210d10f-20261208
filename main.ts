// The Daily Solana Research Formula — make.fun entry (program/v1).
//
// Writes a practical AI workflow formula to /output/entry.txt: the
// ordered steps that automate daily Solana market research and alerting.
// Deterministic by construction — the formula is a constant, no clock,
// no randomness, no network, no input, so every run writes the same
// bytes.
//
// The formula is judged by a quantitative researcher on whether a desk
// could put it into daily production with the least rework, so it is
// written as a runnable loop, not as advice:
//   * WHEN: 07:00 UTC every day, with an 18:00 digest as the second
//     fixed point — the loop has a schedule, not just a list.
//   * WHAT it reads, named per source: Binance API (SOL price, funding),
//     DefiLlama (volume, TVL), Solscan (whale moves), Grok X search
//     (sentiment), GPT-5 (ranking and dedup).
//   * WHEN it acts: a token flags only on 2+ of four hard thresholds
//     (24h volume +50%, TVL +10%, funding beyond +/-0.05%, mentions x3).
//   * HOW alerts move: CRITICAL (2+ signals plus a whale move) pings
//     Telegram instantly; everything else waits for one digest; the
//     same token is muted 24h after its first alert.
//   * HOW it survives a week of real data: alerts and outcomes logged
//     to SQLite, signals under a 30% hit rate pruned weekly, and a
//     missing feed means skipping that source — never alerting on
//     partial data.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Where the grader looks: /output/entry.txt (MAKEFUN_OUTPUT_DIR only
// overrides it for local verification runs).
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outPath = join(outDir, "entry.txt");

// The competition's gate: UTF-8 text of 1 to 600 characters.
const GATE = { min: 1, max: 600 } as const;

function buildFormula(): string {
  const pull =
    "07:00 UTC daily: 1) Pull SOL price and funding (Binance API), volume " +
    "and TVL (DefiLlama), whale moves (Solscan), sentiment (Grok X search).";
  const score =
    "2) Flag tokens hitting 2+ of: 24h volume +50%, TVL +10%, funding " +
    "beyond +/-0.05%, mentions x3.";
  const rank = "3) GPT-5 ranks flags, dedupes, one-line reason each.";
  const alert =
    "4) Telegram: CRITICAL (2+ signals plus a whale move) pings instantly; " +
    "the rest in one 18:00 digest; same token muted 24h after its first alert.";
  const survive =
    "5) Log alerts and outcomes to SQLite; weekly, drop signals under a " +
    "30% hit rate. Missing feed: skip that source, log it, never alert on " +
    "partial data.";
  return [pull, score, rank, alert, survive].join(" ");
}

function validate(text: string): string {
  const chars = [...text];
  if (chars.length < GATE.min || chars.length > GATE.max) {
    throw new Error(
      `entry is ${chars.length} chars; gate is ${GATE.min}-${GATE.max}`,
    );
  }
  if (text.trim() === "") throw new Error("entry is only white space");
  for (const step of ["1)", "2)", "3)", "4)", "5)"]) {
    if (!text.includes(step)) throw new Error(`entry lost step ${step}`);
  }
  return text;
}

const entry = validate(buildFormula());
mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, entry, "utf8");
if (readFileSync(outPath, "utf8") !== entry) {
  throw new Error("read-back mismatch: output differs from the entry");
}
console.log(`wrote ${[...entry].length} chars to ${outPath}`);
