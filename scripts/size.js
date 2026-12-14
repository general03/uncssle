// Size budget: fails if the minified + gzipped CSS is bigger than the limit.
// With --badge <file>, also writes the size as a shields.io endpoint badge (JSON).
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { pathToFileURL } from "node:url";

const FILE = "dist/uncssle.min.css";
export const BUDGET_KB = 10;
const WARNING_RATIO = 0.8;

const kb = (bytes) => (bytes / 1024).toFixed(2);

/**
 * Builds a shields.io endpoint badge for a gzip size.
 * Green below 80% of the budget, orange up to the budget, red above it.
 */
export function sizeBadge(gzipBytes) {
  const budget = BUDGET_KB * 1024;
  let color = "brightgreen";
  if (gzipBytes > budget) color = "red";
  else if (gzipBytes > budget * WARNING_RATIO) color = "orange";
  return { schemaVersion: 1, label: "gzip size", message: `${kb(gzipBytes)} KB`, color };
}

function main(args) {
  const raw = readFileSync(FILE);
  const gz = gzipSync(raw, { level: 9 });

  console.log(`${FILE}: ${kb(raw.length)} KB minified, ${kb(gz.length)} KB gzip (budget ${BUDGET_KB} KB)`);

  const badgeIndex = args.indexOf("--badge");
  if (badgeIndex !== -1) {
    writeFileSync(args[badgeIndex + 1], `${JSON.stringify(sizeBadge(gz.length))}\n`);
  }

  if (gz.length > BUDGET_KB * 1024) {
    console.error("Size budget exceeded.");
    process.exit(1);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2));
}
