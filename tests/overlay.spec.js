import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const DEMO = pathToFileURL(resolve("demo/overlay.html")).href;
const MOBILE = { width: 390, height: 844 };
const DESKTOP = { width: 1280, height: 800 };

const overlay = (page) => page.locator("#overlay-demo");
const isOpen = (page) => overlay(page).evaluate((el) => el.matches(":popover-open"));
const overlayBox = (page) => overlay(page).evaluate((el) => {
  const r = el.getBoundingClientRect();
  return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width };
});
const openButton = (page) => page.getByRole("button", { name: "Open the overlay" });

test.describe("c-overlay", () => {
  test.use({ viewport: DESKTOP });

  test.beforeEach(async ({ page }) => {
    await page.goto(DEMO);
  });

  test("on load, the overlay is closed", async ({ page }) => {
    await expect(overlay(page)).toBeHidden();
  });

  test("the button opens the overlay, centered on the screen", async ({ page }) => {
    await openButton(page).click();
    expect(await isOpen(page)).toBe(true);
    await expect(page.getByRole("dialog", { name: "About this overlay" })).toBeVisible();

    await expect.poll(async () => (await overlayBox(page)).width).toBe(512);
    const box = await overlayBox(page);
    expect(Math.round(box.left)).toBe(Math.round(DESKTOP.width - box.right));
    expect(Math.abs(box.top - (DESKTOP.height - box.bottom))).toBeLessThanOrEqual(1);
  });

  test("the default width is 32rem", async ({ page }) => {
    await openButton(page).click();
    await expect.poll(async () => (await overlayBox(page)).width).toBe(512);
  });

  test("--c-overlay-size changes the width", async ({ page }) => {
    await overlay(page).evaluate((el) => el.style.setProperty("--c-overlay-size", "20rem"));
    await openButton(page).click();
    await expect.poll(async () => (await overlayBox(page)).width).toBe(320);
  });

  test("Esc closes the overlay and moves focus back to the button", async ({ page }) => {
    await openButton(page).click();
    await page.getByRole("link", { name: "A link inside the overlay" }).focus();
    await page.keyboard.press("Escape");
    expect(await isOpen(page)).toBe(false);
    await expect(openButton(page)).toBeFocused();
  });

  test("the cross button closes the overlay", async ({ page }) => {
    await openButton(page).click();
    await page.getByRole("button", { name: "Close" }).click();
    expect(await isOpen(page)).toBe(false);
  });

  test("a click on the dark backdrop closes the overlay", async ({ page }) => {
    await openButton(page).click();
    await page.mouse.click(20, 20);
    expect(await isOpen(page)).toBe(false);
  });

  test("page scrolling is blocked while the overlay is open", async ({ page }) => {
    const overflow = () => page.evaluate(() => getComputedStyle(document.documentElement).overflowY);
    expect(await overflow()).toBe("visible");
    await openButton(page).click();
    expect(await overflow()).toBe("hidden");
  });
});

for (const [scheme, veil] of [["light", "rgba(10, 12, 16, 0.55)"], ["dark", "rgba(120, 126, 140, 0.4)"]]) {
  test.describe(`c-overlay — ${scheme} theme`, () => {
    test.use({ viewport: DESKTOP, colorScheme: scheme });

    test("the backdrop shows a visible veil", async ({ page }) => {
      await page.goto(DEMO);
      await openButton(page).click();
      const backdrop = () => overlay(page).evaluate((el) => getComputedStyle(el, "::backdrop").backgroundColor);
      await expect.poll(backdrop).toBe(veil);
    });
  });
}

test.describe("c-overlay — mobile", () => {
  test.use({ viewport: MOBILE });

  test("the overlay keeps a margin on small screens", async ({ page }) => {
    await page.goto(DEMO);
    await openButton(page).click();
    await expect.poll(async () => (await overlayBox(page)).left).toBe(16);
    const box = await overlayBox(page);
    expect(box.right).toBe(MOBILE.width - 16);
  });
});
