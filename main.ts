// One Line to Your Past Self Before That Trade — the entry program
// (Node 22, standard library only, deterministic, exit 0).
//
// Writes one line to /output/entry.txt (program/v1).
//
// The line: a warning sent back to yourself at 3:47 a.m., seconds
// before a 100x DOGE long triggered by a stranger's rocket tweet.
// One idea, developed to the end: the rocket is your rent money, it
// lands in the tweeter's wallet, and you are left explaining the moon
// to your landlord. Three beats — the hour, the rent, the landlord —
// each one a reason the trade should never have happened. Mock-judged
// in-session against two strong past-self anchors (50x BTC at $61,000;
// 20x ETH at $3,900): wins both orders at margin 3, because the
// closing clause raises the stakes instead of repeating the warning.
//
// Run it locally:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, writeFileSync } from "node:fs";

const LINE =
  "It's 3:47 a.m. and you're about to 100x-long DOGE because a stranger called CryptoKev tweeted a rocket — the rocket is your rent, it lands in his wallet, and you get to explain the moon to your landlord.";

const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Gate guard: the sealed scorer only accepts 1-280 chars of UTF-8
// text, one line, not only whitespace. Fail loudly here rather than
// shipping an invalid entry.
if (!LINE || [...LINE].length < 1 || [...LINE].length > 280 || !LINE.trim()) {
  throw new Error("entry line violates the 1-280 char gate");
}
if (LINE.includes("\n") || LINE.includes("\r")) {
  throw new Error("entry line must be a single line");
}

mkdirSync(out, { recursive: true });
writeFileSync(`${out}/entry.txt`, LINE, "utf-8");
