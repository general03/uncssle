import { test, expect } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { readFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sizeBadge, BUDGET_KB } from "../scripts/size.js";

const BUDGET = BUDGET_KB * 1024;

test.describe("size badge", () => {
  test("shows the gzip size in KB, with 2 decimals", () => {
    expect(sizeBadge(2796)).toEqual({ schemaVersion: 1, label: "gzip size", message: "2.73 KB", color: "brightgreen" });
  });

  test("is green up to 80% of the budget", () => {
    expect(sizeBadge(BUDGET * 0.8).color).toBe("brightgreen");
  });

  test("is orange above 80% of the budget, up to the budget", () => {
    expect(sizeBadge(BUDGET * 0.8 + 1).color).toBe("orange");
    expect(sizeBadge(BUDGET).color).toBe("orange");
  });

  test("is red above the budget", () => {
    expect(sizeBadge(BUDGET + 1).color).toBe("red");
  });

  test("--badge writes the badge file for the built CSS", () => {
    const file = join(mkdtempSync(join(tmpdir(), "uncssle-")), "size.json");
    execFileSync("node", ["scripts/size.js", "--badge", file]);
    const badge = JSON.parse(readFileSync(file, "utf8"));
    expect(badge.label).toBe("gzip size");
    expect(badge.message).toMatch(/^\d+\.\d{2} KB$/);
  });
});
