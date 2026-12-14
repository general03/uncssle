import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const DEMO = pathToFileURL(resolve("demo/cookie-banner.html")).href;
const MOBILE = { width: 390, height: 844 };
const DESKTOP = { width: 1280, height: 800 };

const banner = (page) => page.getByRole("dialog", { name: "Cookies" });
const bannerBox = (page) => page.locator(".c-cookie-banner").evaluate((el) => {
  const r = el.getBoundingClientRect();
  return { left: r.left, right: r.right, bottom: r.bottom, width: r.width };
});

test.describe("c-cookie-banner — desktop", () => {
  test.use({ viewport: DESKTOP });

  test.beforeEach(async ({ page }) => {
    await page.goto(DEMO);
  });

  test("on load, the banner is visible at the bottom, centered", async ({ page }) => {
    await expect(banner(page)).toBeVisible();
    const box = await bannerBox(page);
    expect(box.bottom).toBe(DESKTOP.height - 16);
    expect(box.width).toBe(960);
    expect(Math.round(box.left)).toBe(Math.round(DESKTOP.width - box.right));
  });

  test("the banner is not modal: the page behind stays usable", async ({ page }) => {
    const isModal = await page.locator(".c-cookie-banner").evaluate((el) => el.matches(":modal"));
    expect(isModal).toBe(false);
  });

  for (const [name, value] of [["Accept all", "accept"], ["Reject all", "reject"]]) {
    test(`"${name}" closes the banner and gives the choice "${value}"`, async ({ page }) => {
      await page.getByRole("button", { name }).click();
      await expect(banner(page)).toBeHidden();
      const returnValue = await page.locator(".c-cookie-banner").evaluate((el) => el.returnValue);
      expect(returnValue).toBe(value);
    });
  }

  test("accept and reject buttons look the same", async ({ page }) => {
    const style = (name) => page.getByRole("button", { name }).evaluate((el) => {
      const s = getComputedStyle(el);
      return [s.backgroundColor, s.color, s.borderColor, s.fontWeight, el.getBoundingClientRect().height];
    });
    expect(await style("Accept all")).toEqual(await style("Reject all"));
  });

  test("--c-cookie-banner-size changes the max width", async ({ page }) => {
    await page.locator(".c-cookie-banner").evaluate((el) => el.style.setProperty("--c-cookie-banner-size", "40rem"));
    await expect.poll(async () => (await bannerBox(page)).width).toBe(640);
  });
});

test.describe("c-cookie-banner--overlay", () => {
  test.use({ viewport: DESKTOP });

  const OVERLAY_DEMO = pathToFileURL(resolve("demo/cookie-banner-overlay.html")).href;
  const pageLink = (page) => page.getByRole("link", { name: "A link on the page" });
  const clickPageLink = async (page) => {
    const box = await pageLink(page).boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  };
  const overflow = (page) => page.evaluate(() => getComputedStyle(document.documentElement).overflowY);

  test.beforeEach(async ({ page }) => {
    await page.goto(OVERLAY_DEMO);
  });

  test("a grey veil covers the page", async ({ page }) => {
    const shadow = await page.locator(".c-cookie-banner").evaluate((el) => getComputedStyle(el).boxShadow);
    expect(shadow).toContain("rgba(10, 12, 16, 0.55)");
  });

  test("the page cannot be clicked or scrolled while the banner is open", async ({ page }) => {
    await clickPageLink(page);
    expect(await page.evaluate(() => location.hash)).toBe("");
    expect(await overflow(page)).toBe("hidden");
  });

  test("the banner buttons still work", async ({ page }) => {
    await page.getByRole("button", { name: "Reject all" }).click();
    await expect(banner(page)).toBeHidden();
  });

  test("after a choice, the page can be clicked and scrolled again", async ({ page }) => {
    await page.getByRole("button", { name: "Accept all" }).click();
    expect(await overflow(page)).toBe("visible");
    await clickPageLink(page);
    expect(await page.evaluate(() => location.hash)).toBe("#page-link-clicked");
  });

  test("without the modifier, the page stays clickable", async ({ page }) => {
    await page.goto(DEMO);
    await page.evaluate(() => {
      document.querySelector("main").insertAdjacentHTML("beforeend", '<a href="#page-link-clicked">A link on the page</a>');
    });
    await clickPageLink(page);
    expect(await page.evaluate(() => location.hash)).toBe("#page-link-clicked");
  });
});

test.describe("c-cookie-banner — mobile", () => {
  test.use({ viewport: MOBILE });

  test("the banner fills the width, with a margin", async ({ page }) => {
    await page.goto(DEMO);
    const box = await bannerBox(page);
    expect(box.left).toBe(16);
    expect(box.right).toBe(MOBILE.width - 16);
    expect(box.bottom).toBe(MOBILE.height - 16);
  });
});
