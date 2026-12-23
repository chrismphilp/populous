import { test, expect } from "@playwright/test";
import { PopulationScale } from "../src/quiz/rules";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Start Game" }).click();
});

test("dragging the thumb updates the estimate and reaches both ends", async ({ page }) => {
  const slider = page.getByRole("slider");
  const entry = page.getByRole("textbox");
  await expect(entry).toHaveValue("0");
  const box = await slider.boundingBox();
  if (!box) throw new Error("Population slider is missing");

  const y = box.y + 24;
  await page.mouse.move(box.x + 17, y);
  await page.mouse.down();
  // WebKit truncates fractional pointer coordinates, so aim at the nearest pixel.
  const center = Math.round(box.x + box.width / 2);
  await page.mouse.move(center, y, { steps: 5 });
  // At phone widths, a single CSS pixel spans several 10-million steps.
  const halfway = Number((await entry.inputValue()).replaceAll(",", ""));
  const peoplePerPixel = PopulationScale.Maximum / (box.width - 34);
  expect(Math.abs(halfway - PopulationScale.Maximum / 2)).toBeLessThanOrEqual(peoplePerPixel);
  await page.mouse.move(box.x + box.width, y);
  await expect(entry).toHaveValue("8,300,000,000");
  await page.mouse.move(box.x, y);
  await page.mouse.up();
  await expect(entry).toHaveValue("0");
  await slider.press("ArrowRight");
  await expect(entry).toHaveValue("10,000,000");
});

test("manual entries respect the limit and survive help and sound toggles", async ({ page }) => {
  const entry = page.getByRole("textbox");
  await entry.fill("8,300,000,001");
  await expect(page.getByRole("button", { name: "Lock In" })).toBeDisabled();
  await entry.fill("1,234,567,890");
  await page.getByRole("button", { name: "Sound" }).click();
  await expect(page.getByRole("button", { name: "Sound" })).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "How to play" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("dialog").getByRole("listitem")).toHaveText([
    "Estimate the number asked for in each question.",
    "Drag in steps of 10 million, or tap the number to enter an exact count. The closer you get, the more you earn, up to 1,000 points.",
    "You have 30 seconds. When time runs out, your current guess locks in. Skipped guesses earn zero.",
  ]);
  await expect(page.getByRole("dialog")).not.toContainText("Plays are not saved");
  await expect(page.getByRole("dialog")).toContainText("8.3 billion");
  await expect(page.getByRole("dialog").getByRole("link")).toHaveAttribute("href", /^https:\/\/population\.un\.org\//);
  await page.getByRole("button", { name: "Close instructions" }).click();
  await expect(entry).toHaveValue("1,234,567,890");
  await entry.click();
  await entry.pressSequentially("43210");
  await entry.press("Enter");
  await expect(page.getByRole("status")).toContainText("43.21K");
});

test("billion labels jump to exact values independent of screen resolution", async ({ page }) => {
  for (const guess of ["1,000,000,000", "7,000,000,000", "8,000,000,000", "8,300,000,000"]) {
    await page.getByRole("button", { name: `Set guess to ${guess}` }).click();
    await expect(page.getByRole("textbox")).toHaveValue(guess);
  }
});

test("one Tab stop covers all shortcuts between the slider and manual entry", async ({ page }) => {
  const shortcuts = page.getByRole("toolbar", { name: "Population shortcuts" }).getByRole("button");
  const entry = page.getByRole("textbox");
  await expect(page.getByRole("heading")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("slider")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(shortcuts.first()).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(entry).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Lock In" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("ArrowLeft");
  await expect(shortcuts.last()).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(shortcuts.first()).toBeFocused();
  await page.keyboard.press("End");
  await expect(shortcuts.last()).toBeFocused();
  await expect(entry).toHaveValue("0");
  await page.keyboard.press("Enter");
  await expect(entry).toHaveValue("8,300,000,000");
  await page.keyboard.press("Tab");
  await expect(entry).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(shortcuts.last()).toBeFocused();
  await page.keyboard.press("Home");
  await expect(shortcuts.first()).toBeFocused();
});

test("slider shortcuts include their visible names and keep separate touch targets", async ({ page }) => {
  const buttons = page.getByRole("toolbar", { name: "Population shortcuts" }).getByRole("button");
  await expect(buttons).toHaveCount(10);
  for (const button of await buttons.all()) {
    const label = await button.innerText();
    expect((await button.getAttribute("aria-label"))?.split(" ")[0]).toBe(label);
  }

  for (const width of [320, 375, 412, 1350]) {
    await page.setViewportSize({ width, height: 823 });
    const boxes = await buttons.evaluateAll((nodes) =>
      nodes.map((node) => node.getBoundingClientRect().toJSON())
    );
    let right = 0;
    for (const box of boxes) {
      expect(box.width).toBeGreaterThanOrEqual(24);
      expect(box.height).toBeGreaterThanOrEqual(24);
      expect(box.left).toBeGreaterThanOrEqual(right);
      expect(box.right).toBeLessThanOrEqual(width);
      right = box.right;
    }
  }
});

test("the field below the slider groups digits while typing and preserves edits", async ({ page }) => {
  const entry = page.getByRole("textbox");
  const slider = page.getByRole("slider");
  const bottom = await slider.evaluate((el) => el.getBoundingClientRect().bottom);
  expect(await entry.evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThan(bottom);
  await entry.click();
  await entry.pressSequentially("1234");
  await expect(entry).toHaveValue("1,234");
  await entry.pressSequentially("567890");
  await expect(entry).toHaveValue("1,234,567,890");
  await expect(entry).toBeFocused();
  await entry.press("Backspace");
  await expect(entry).toHaveValue("123,456,789");
  await entry.evaluate((input: HTMLInputElement) => input.setSelectionRange(5, 6));
  await entry.pressSequentially("10");
  await expect(entry).toHaveValue("1,234,106,789");
  await entry.press("Backspace");
  await expect(entry).toHaveValue("123,416,789");
  await entry.clear();
  await expect(entry).toHaveValue("");
  await entry.fill("8000000");
  await expect(entry).toHaveValue("8,000,000");
  await entry.fill("12345");
  await entry.evaluate((input: HTMLInputElement) => input.setSelectionRange(3, 3));
  await entry.press("Backspace");
  await expect(entry).toHaveValue("1,345");
  await entry.evaluate((input: HTMLInputElement) => input.setSelectionRange(1, 1));
  await entry.press("Delete");
  await expect(entry).toHaveValue("145");
});

test("the fifth answer stays visible until Show Results opens the summary", async ({ page }) => {
  const feedback = page.getByRole("status");
  for (let round = 1; round <= 5; round++) {
    await expect(page.getByRole("heading")).toContainText(new RegExp(`question ${round} of 5`, "i"));
    await expect(page.getByRole("textbox")).toHaveValue("0");
    await page.getByRole("textbox").fill("2000000000");
    const lock = page.getByRole("button", { name: "Lock In" });
    await expect(lock).toBeInViewport({ ratio: 1 });
    await lock.click();
    await expect(feedback).toContainText("Did you know?");
    await expect(feedback.getByRole("link")).toHaveAttribute("href", /^https:/);
    await expect(page.getByRole("timer", { name: "Time remaining" })).toHaveCount(0);
    if (round === 5) break;
    await page.getByRole("button", { name: "Next Question" }).click();
  }

  await expect(feedback).toContainText("Your guess");
  await expect(feedback).toContainText("Answer");
  await expect(feedback).toContainText("Points");
  await expect(page.getByRole("table")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Next Question" })).toHaveCount(0);
  const showResults = page.getByRole("button", { name: "Show Results" });
  await expect(showResults).toBeInViewport({ ratio: 1 });
  await showResults.click();
  await expect(page.getByRole("heading")).toHaveText("Daily Complete!");
  await expect(page.getByRole("heading")).toBeFocused();
  await expect(page.locator("tbody tr")).toHaveCount(5);
  await expect(page.getByText("Did you know?")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Play Again" })).toHaveCount(0);
  const rows = await page.locator("tbody tr").allTextContents();
  await page.getByRole("button", { name: "Back to home" }).click();
  await expect(page.getByRole("button", { name: "Start Game" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "View Results" })).toBeFocused();
  await page.getByRole("button", { name: "View Results" }).click();
  await expect(page.locator("tbody tr")).toHaveText(rows);
  await expect(page.getByRole("button", { name: "Share Results" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "View Results" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Start Game" })).toHaveCount(0);
  await page.getByRole("button", { name: "View Results" }).click();
  await expect(page.locator("tbody tr")).toHaveText(rows);
});
