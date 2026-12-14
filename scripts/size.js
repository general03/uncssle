// Size budget: fails if the minified + gzipped CSS is bigger than the limit.
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const FILE = "dist/uncssle.min.css";
const BUDGET_KB = 10;

const raw = readFileSync(FILE);
const gz = gzipSync(raw, { level: 9 });
const kb = (n) => (n / 1024).toFixed(2);

console.log(`${FILE}: ${kb(raw.length)} KB minified, ${kb(gz.length)} KB gzip (budget ${BUDGET_KB} KB)`);

if (gz.length > BUDGET_KB * 1024) {
  console.error("Size budget exceeded.");
  process.exit(1);
}
