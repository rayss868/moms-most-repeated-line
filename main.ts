// Your Mom's Most Repeated Line: make.fun entry for bounty
// u-jackxyz72-your-mom-s-most-repeated-line-a870f5c7.
// Reads entry.txt beside this program, gates it against the house cap
// (1 to 200 characters, one line, not whitespace), and writes the line
// plus a single trailing newline to the output directory.
// Node 22, node:fs + node:path only, no network access.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const CAP = 200; // gate: /output/entry.txt is UTF-8 text of 1 to 200 characters

const HERE = dirname(fileURLToPath(import.meta.url));

/** Try to read a file, returning null if it does not exist. */
function readIfExists(path: string): string | null {
  return existsSync(path) ? readFileSync(path, "utf8") : null;
}

/** Fail with a descriptive gate error and a non-zero exit code. */
function gateFail(reason: string): never {
  console.error("gate: " + reason);
  process.exit(1);
}

/**
 * Locate entry.txt: first look beside main.ts (the sandbox mounts the tree
 * without making its cwd the tree), then beside the cwd. Fail if absent.
 */
function locateEntry(): string {
  const beside = readIfExists(join(HERE, "entry.txt"));
  if (beside !== null) return beside;
  const cwd = readIfExists(join(process.cwd(), "entry.txt"));
  if (cwd !== null) return cwd;
  gateFail("entry.txt not found beside main.ts or in the cwd");
}

/**
 * Strip trailing newlines only (not leading whitespace or interior content)
 * and apply all gate checks. Returns the clean entry string, or exits.
 */
function validate(raw: string): string {
  const text = raw.replace(/[\r\n]+$/, "");
  if (text.trim() === "") gateFail("entry is empty or whitespace only");
  if (text.includes("\n") || text.includes("\r")) gateFail("entry spans more than one line");
  if (text.length > CAP) gateFail(text.length + " chars, cap is " + CAP);
  return text;
}

/** Resolve the output directory from MAKEFUN_OUTPUT_DIR or default to /output. */
function outputDir(): string {
  const env = process.env.MAKEFUN_OUTPUT_DIR;
  return env ? resolve(env) : "/output";
}

/** Write the validated entry line to /output/entry.txt with a trailing newline. */
function writeEntry(line: string): void {
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, line + "\n", "utf8");
  const payload = line + "\n";
  console.log("ok: " + line.length + " chars (" + Buffer.byteLength(payload, "utf8") + " bytes) -> " + target);
}

writeEntry(validate(locateEntry()));
