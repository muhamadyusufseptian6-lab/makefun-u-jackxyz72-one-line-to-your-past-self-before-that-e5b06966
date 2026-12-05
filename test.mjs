// TDD-lite tests for the Past-Self Trade one-liner (kit: program/v1, Node 22).
//
// One test per kit requirement, written BEFORE main.ts:
//   1. entry.txt is UTF-8 text of 1-280 chars, not only whitespace (gate).
//   2. entry.txt is a single line (one line, no paragraphs, no explanations).
//   3. entry.txt matches the expected winning line byte for byte.
//   4. Deterministic: two runs produce byte-identical entry.txt.
//   5. main.ts exits 0 and uses only the Node standard library.
//   6. main.ts writes to /output/entry.txt (MAKEFUN_OUTPUT_DIR override for local runs).
// Run: node test.mjs
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const HERE = new URL(".", import.meta.url).pathname;
const MAIN = join(HERE, "main.ts");

const EXPECTED =
  "It's 3:47 a.m. and you're about to 100x-long DOGE because a stranger called CryptoKev tweeted a rocket — the rocket is your rent, it lands in his wallet, and you get to explain the moon to your landlord.";

const failures = [];

function check(name, ok, detail = "") {
  console.log(ok ? "PASS" : "FAIL", "-", name, detail);
  if (!ok) failures.push(name);
}

function runMain(outdir) {
  const env = { ...process.env, MAKEFUN_OUTPUT_DIR: outdir };
  return execFileSync("node", [MAIN], { env, encoding: "utf-8", timeout: 30000 });
}

check("main.ts exists", existsSync(MAIN));
if (existsSync(MAIN)) {
  const src = readFileSync(MAIN, "utf-8");
  const imports = [...src.matchAll(/^import .* from ["']([^"']+)["'];?$/gm)].map((m) => m[1]);
  check(
    "main.ts uses only node: stdlib imports",
    imports.length > 0 && imports.every((i) => i.startsWith("node:")),
    `imports: ${imports.join(", ") || "(none)"}`,
  );
  check("main.ts has no banned words in the entry line", !/make\.fun|bounty|entry|grading|fee|workflow/i.test(EXPECTED));

  const out1 = mkdtempSync(join(tmpdir(), "past-self-a-"));
  const out2 = mkdtempSync(join(tmpdir(), "past-self-b-"));
  try {
    runMain(out1);
    runMain(out2);
    const f1 = join(out1, "entry.txt");
    const f2 = join(out2, "entry.txt");
    check("entry.txt written", existsSync(f1));
    if (existsSync(f1)) {
      const text = readFileSync(f1, "utf-8");
      const chars = [...text].length;
      check("entry.txt is 1-280 chars", chars >= 1 && chars <= 280, `(${chars} chars)`);
      check("entry.txt is not only whitespace", text.trim().length > 0);
      check("entry.txt is a single line", !text.includes("\n") && !text.includes("\r"));
      check("entry.txt matches the expected line", text === EXPECTED);
    }
    if (existsSync(f1) && existsSync(f2)) {
      const b1 = readFileSync(f1);
      const b2 = readFileSync(f2);
      check("two runs are byte-identical", b1.equals(b2));
    }
  } finally {
    rmSync(out1, { recursive: true, force: true });
    rmSync(out2, { recursive: true, force: true });
  }
}

if (failures.length) {
  console.error(`\n${failures.length} test(s) failed: ${failures.join(", ")}`);
  process.exit(1);
}
console.log("\nAll tests passed.");
