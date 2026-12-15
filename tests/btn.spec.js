import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const DEMO = pathToFileURL(resolve("demo/btn.html")).href;

const style = (page, id, prop) =>
  page.locator(`#${id}`).evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop);
const box = (page, id) =>
  page.locator(`#${id}`).evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left, right: r.right, width: Math.round(r.width), height: Math.round(r.height) };
  });
const token = (page, name) =>
  page.evaluate((n) => {
    // Resolve a color token to its computed rgb() value.
    const probe = document.createElement("span");
    probe.style.color = `var(${n})`;
    document.body.append(probe);
    const value = getComputedStyle(probe).color;
    probe.remove();
    return value;
  }, name);

test.describe("c-btn", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(DEMO);
  });

  test("is 2.75rem high, a comfortable touch target", async ({ page }) => {
    expect((await box(page, "btn-default")).height).toBe(44);
  });

  test("looks the same on a button, a link and an input", async ({ page }) => {
    const heights = await Promise.all(["btn-default", "btn-link-element", "btn-input"].map((id) => box(page, id)));
    expect(new Set(heights.map((b) => b.height))).toEqual(new Set([44]));
    expect(await style(page, "btn-link-element", "text-decoration-line")).toBe("none");
  });

  test("--c-btn-size changes the height", async ({ page }) => {
    await page.locator("#btn-default").evaluate((el) => el.style.setProperty("--c-btn-size", "3rem"));
    // Chromium can show the new value only at the next frame: wait for it.
    await expect.poll(async () => (await box(page, "btn-default")).height).toBe(48);
  });

  test("the primary button is filled with the primary color", async ({ page }) => {
    expect(await style(page, "btn-primary", "background-color")).toBe(await token(page, "--color-primary"));
    expect(await style(page, "btn-primary", "color")).toBe(await token(page, "--color-primary-contrast"));
  });

  test("the primary button gets darker on hover", async ({ page }) => {
    const before = await style(page, "btn-primary", "background-color");
    await page.locator("#btn-primary").hover();
    expect(await style(page, "btn-primary", "background-color")).not.toBe(before);
  });

  test("a default button shows the primary color on its border on hover", async ({ page }) => {
    await page.locator("#btn-default").hover();
    expect(await style(page, "btn-default", "border-top-color")).toBe(await token(page, "--color-primary"));
  });

  test("the danger button uses the danger color", async ({ page }) => {
    expect(await style(page, "btn-danger", "color")).toBe(await token(page, "--color-danger"));
  });

  test("the small button is 2rem high", async ({ page }) => {
    expect((await box(page, "btn-small")).height).toBe(32);
  });

  test("the icon button is square, also when small", async ({ page }) => {
    expect(await box(page, "btn-icon")).toMatchObject({ width: 44, height: 44 });
    expect(await box(page, "btn-icon-small")).toMatchObject({ width: 32, height: 32 });
  });

  test("the link look has no border or background, and an underline", async ({ page }) => {
    expect(await style(page, "btn-as-link", "background-color")).toBe("rgba(0, 0, 0, 0)");
    expect(await style(page, "btn-as-link", "border-top-color")).toBe("rgba(0, 0, 0, 0)");
    expect(await style(page, "btn-as-link", "text-decoration-line")).toBe("underline");
    expect(await style(page, "btn-as-link", "color")).toBe(await token(page, "--color-primary"));
  });

  test("keyboard focus shows the focus ring", async ({ page }) => {
    await page.locator("#btn-primary").focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(page.locator("#btn-primary")).toBeFocused();
    expect(await style(page, "btn-primary", "outline-style")).toBe("solid");
  });

  test("a disabled button looks faded and does not react to hover", async ({ page }) => {
    expect(Number(await style(page, "btn-disabled", "opacity"))).toBeLessThan(1);
    const before = await style(page, "btn-disabled", "background-color");
    await page.locator("#btn-disabled").hover({ force: true });
    expect(await style(page, "btn-disabled", "background-color")).toBe(before);
  });

  test("a link with aria-disabled cannot be clicked", async ({ page }) => {
    expect(await style(page, "btn-link-disabled", "pointer-events")).toBe("none");
  });

  test("in right-to-left, the icon goes to the right of the text", async ({ page }) => {
    const order = await page.locator("#btn-rtl").evaluate((el) => {
      const icon = el.querySelector("svg").getBoundingClientRect();
      const text = el.querySelector("span").getBoundingClientRect();
      return icon.left > text.left;
    });
    expect(order).toBe(true);
  });
});

test.describe("c-btn — dark theme", () => {
  test.use({ colorScheme: "dark" });

  test("the primary color follows the theme", async ({ page }) => {
    await page.goto(DEMO);
    expect(await style(page, "btn-primary", "background-color")).toBe("rgb(122, 162, 255)");
  });
});
