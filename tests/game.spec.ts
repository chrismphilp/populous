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

test("five guesses lead to the summary and a fresh replay", async ({ page }) => {
  for (let round = 1; round <= 5; round++) {
    await expect(page.getByRole("heading")).toContainText(new RegExp(`question ${round} of 5`, "i"));
    await expect(page.getByRole("textbox")).toHaveValue("0");
    await page.getByRole("textbox").fill("2000000000");
    const lock = page.getByRole("button", { name: "Lock In" });
    await expect(lock).toBeInViewport({ ratio: 1 });
    await lock.click();
    await expect(page.getByText("Did you know?")).toBeVisible();
    await expect(page.getByRole("timer", { name: "Time remaining" })).toHaveCount(0);
    if (round === 5) break;
    await expect(page.getByRole("status").getByRole("link")).toHaveAttribute("href", /^https:/);
    await page.getByRole("button", { name: "Next Question" }).click();
  }

  await expect(page.getByRole("heading")).toHaveText("Daily Complete!");
  await expect(page.getByRole("heading")).toBeFocused();
  await expect(page.locator("tbody tr")).toHaveCount(5);
  await page.getByRole("button", { name: "Play Again" }).click();
  await expect(page.getByRole("meter")).toHaveAttribute("aria-valuenow", "0");
  await page.reload();
  await expect(page.getByRole("button", { name: "Start Game" })).toBeVisible();
});
