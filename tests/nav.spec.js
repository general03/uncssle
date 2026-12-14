import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const DEMO = pathToFileURL(resolve("demo/index.html")).href;
const MOBILE = { width: 390, height: 844 };
const DESKTOP = { width: 1280, height: 800 };

const panelBox = (page) => page.locator("#nav-main").evaluate((el) => {
  const r = el.getBoundingClientRect();
  return { left: Math.round(r.left), right: Math.round(r.right), height: Math.round(r.height) };
});

const isOpen = (page) => page.locator("#nav-main").evaluate((el) => el.matches(":popover-open"));

test.describe("c-nav — mobile (drawer)", () => {
  test.use({ viewport: MOBILE });

  test.beforeEach(async ({ page }) => {
    await page.goto(DEMO);
  });

  test("on load, the drawer is closed and the burger button is visible", async ({ page }) => {
    await expect(page.getByRole("button", { name: "Menu" })).toBeVisible();
    await expect(page.locator("#nav-main")).toBeHidden();
  });

  test("the button opens the drawer against the right edge", async ({ page }) => {
    await page.getByRole("button", { name: "Menu" }).click();
    expect(await isOpen(page)).toBe(true);
    await expect(page.getByRole("link", { name: "Objects" })).toBeVisible();

    await expect.poll(async () => (await panelBox(page)).right).toBe(MOBILE.width);
    expect((await panelBox(page)).height).toBe(MOBILE.height);
  });

  test("Esc closes the drawer and moves focus back to the button", async ({ page }) => {
    const toggle = page.getByRole("button", { name: "Menu" });
    await toggle.click();
    await page.getByRole("link", { name: "Home" }).focus();
    await page.keyboard.press("Escape");
    expect(await isOpen(page)).toBe(false);
    await expect(toggle).toBeFocused();
  });

  test("the cross button closes the drawer", async ({ page }) => {
    await page.getByRole("button", { name: "Menu" }).click();
    await page.getByRole("button", { name: "Close menu" }).click();
    expect(await isOpen(page)).toBe(false);
  });

  test("a click on the dark backdrop closes the drawer", async ({ page }) => {
    await page.getByRole("button", { name: "Menu" }).click();
    await page.mouse.click(20, 400);
    expect(await isOpen(page)).toBe(false);
  });

  test("page scrolling is blocked while the drawer is open", async ({ page }) => {
    const overflow = () => page.evaluate(() => getComputedStyle(document.documentElement).overflowY);
    expect(await overflow()).toBe("visible");
    await page.getByRole("button", { name: "Menu" }).click();
    expect(await overflow()).toBe("hidden");
  });

  test("c-nav--start: the drawer opens from the left", async ({ page }) => {
    await page.locator(".c-nav").evaluate((el) => el.classList.add("c-nav--start"));
    await page.getByRole("button", { name: "Menu" }).click();
    await expect.poll(async () => (await panelBox(page)).left).toBe(0);
  });

  test("RTL: the drawer opens from the left without a modifier", async ({ page }) => {
    await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"));
    await page.getByRole("button", { name: "Menu" }).click();
    await expect.poll(async () => (await panelBox(page)).left).toBe(0);
  });
});

test.describe("c-nav — desktop", () => {
  test.use({ viewport: DESKTOP });

  test("links are shown in a row and buttons are hidden", async ({ page }) => {
    await page.goto(DEMO);
    await expect(page.getByRole("button", { name: "Menu" })).toBeHidden();
    await expect(page.getByRole("button", { name: "Close menu" })).toBeHidden();

    const a = await page.getByRole("link", { name: "Home" }).boundingBox();
    const b = await page.getByRole("link", { name: "Objects" }).boundingBox();
    expect(Math.round(a.y)).toBe(Math.round(b.y));
    expect(b.x).toBeGreaterThan(a.x);
  });
});
