import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const DEMO = pathToFileURL(resolve("demo/select.html")).href;

const select = (page, id = "select-color") => page.locator(`#${id}`);
const style = (page, id, prop) =>
  select(page, id).evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop);
const isOpen = (page, id = "select-color") => select(page, id).evaluate((el) => el.matches(":open"));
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

test.describe("c-select", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(DEMO);
  });

  test("is 2.75rem high, like c-btn", async ({ page }) => {
    const height = await select(page).evaluate((el) => Math.round(el.getBoundingClientRect().height));
    expect(height).toBe(44);
  });

  test("--c-select-size changes the height", async ({ page }) => {
    await select(page).evaluate((el) => el.style.setProperty("--c-select-size", "3rem"));
    // Chromium can show the new value only at the next frame: wait for it.
    await expect
      .poll(() => select(page).evaluate((el) => Math.round(el.getBoundingClientRect().height)))
      .toBe(48);
  });

  test("the text is centered vertically, with or without the button", async ({ page }) => {
    const offset = await select(page).evaluate((el) => {
      const box = el.getBoundingClientRect();
      const text = el.querySelector("selectedcontent").getBoundingClientRect();
      return Math.abs(text.top + text.height / 2 - (box.top + box.height / 2));
    });
    expect(offset).toBeLessThanOrEqual(1);
    expect(await style(page, "select-plain", "align-items")).toBe("center");
  });

  test("shows the chosen option with its dot", async ({ page }) => {
    const shown = page.locator("#select-color selectedcontent");
    await expect(shown).toHaveText("Purple");
    await expect(shown.locator(".c-select__dot")).toBeVisible();
  });

  test("a click opens the styled list, a click on an option chooses it", async ({ page }) => {
    await select(page).click();
    expect(await isOpen(page)).toBe(true);
    const picker = await select(page).evaluate((el) => getComputedStyle(el, "::picker(select)").borderTopStyle);
    expect(picker).toBe("solid");

    await page.getByRole("option", { name: "Orange" }).click();
    expect(await isOpen(page)).toBe(false);
    await expect(select(page)).toHaveValue("orange");
    await expect(page.locator("#select-color selectedcontent")).toHaveText("Orange");
  });

  test("works with the keyboard only", async ({ page }) => {
    await select(page).focus();
    await page.keyboard.press("Enter");
    expect(await isOpen(page)).toBe(true);
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("Enter");
    await expect(select(page)).toHaveValue("teal");
    await page.keyboard.press("Enter");
    await page.keyboard.press("Escape");
    expect(await isOpen(page)).toBe(false);
    await expect(select(page)).toHaveValue("teal");
  });

  test("the chosen option is in the primary color, with the check mark after the text", async ({ page }) => {
    await select(page).click();
    const option = page.getByRole("option", { name: "Purple" });
    expect(await option.evaluate((el) => getComputedStyle(el).color)).toBe(await token(page, "--color-primary"));
    expect(await option.evaluate((el) => getComputedStyle(el, "::checkmark").order)).toBe("1");
  });

  test("each dot takes its own color", async ({ page }) => {
    const color = await page
      .locator("#select-color option[value=teal] .c-select__dot")
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(color).toBe("rgb(15, 138, 126)");
  });

  test("the border shows the primary color on hover", async ({ page }) => {
    await select(page).hover();
    const primary = await token(page, "--color-primary");
    await expect.poll(() => style(page, "select-color", "border-top-color")).toBe(primary);
  });

  test("a required select left empty by the user shows the danger color", async ({ page }) => {
    expect(await style(page, "select-required", "border-top-color")).not.toBe(await token(page, "--color-danger"));
    // :user-invalid needs a real user action: choose "Small", then go back to the empty choice.
    await select(page, "select-required").focus();
    for (const key of ["Enter", "ArrowDown", "Enter", "Enter", "ArrowUp", "Enter", "Tab"]) {
      await page.keyboard.press(key);
    }
    await expect(select(page, "select-required")).toHaveValue("");
    // Chromium can show the new value only at the next frame: wait for it.
    const danger = await token(page, "--color-danger");
    await expect.poll(() => style(page, "select-required", "border-top-color")).toBe(danger);
  });

  test("a disabled select looks faded and cannot open", async ({ page }) => {
    expect(Number(await style(page, "select-disabled", "opacity"))).toBeLessThan(1);
    await expect(select(page, "select-disabled")).toBeDisabled();
  });

  test("the arrow sits at the end side, also in right-to-left", async ({ page }) => {
    const ltr = await style(page, "select-plain", "background-position");
    const rtl = await style(page, "select-rtl", "background-position");
    expect(ltr).toMatch(/^calc\(100% - /);
    expect(rtl).not.toContain("100%");
    expect(await style(page, "select-rtl", "padding-left")).not.toBe(await style(page, "select-rtl", "padding-right"));
    expect(parseFloat(await style(page, "select-rtl", "padding-left"))).toBeGreaterThan(
      parseFloat(await style(page, "select-rtl", "padding-right")),
    );
  });

  test("the value is sent with the form", async ({ page }) => {
    await select(page).selectOption("teal");
    const data = await page.locator("#form-demo").evaluate((form) => Object.fromEntries(new FormData(form)));
    expect(data).toEqual({ color: "teal" });
  });
});

test.describe("c-select — dark theme", () => {
  test.use({ colorScheme: "dark" });

  test("the closed select and the list use the dark surface", async ({ page }) => {
    await page.goto(DEMO);
    const surface = await token(page, "--color-surface");
    expect(await style(page, "select-color", "background-color")).toBe(surface);
    await select(page).click();
    const picker = await select(page).evaluate((el) => getComputedStyle(el, "::picker(select)").backgroundColor);
    expect(picker).toBe(surface);
  });
});
