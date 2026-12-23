import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await page.getByRole("button", { name: "Start Game" }).click();
  await expect(page.getByRole("timer")).toHaveText("0:30");
});

test("the timer below the question locks in the latest guess and waits for Next", async ({ page }) => {
  const timer = page.getByRole("timer");
  const banner = page.getByRole("heading").locator("..");
  const bottom = await banner.evaluate((el) => el.getBoundingClientRect().bottom);
  expect(await timer.evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThan(bottom);
  await page.clock.fastForward(25_000);
  await expect(timer).toHaveAttribute("data-urgent", "true");
  await page.getByRole("textbox").fill("123456789");
  await page.clock.fastForward(5_000);
  const feedback = page.getByRole("status");
  await expect(feedback).toContainText("Time’s up");
  await expect(feedback).toContainText("123.457M");
  await expect(feedback).toContainText("Did you know?");
  await page.clock.fastForward(45_000);
  await expect(timer).toHaveCount(0);
  await page.getByRole("button", { name: "Next Question" }).click();
  await expect(timer).toHaveText("0:30");
  await expect(page.getByRole("textbox")).toHaveValue("0");
});

test("an expired fifth round waits for Show Results and completes the daily quiz", async ({ page }) => {
  for (let round = 1; round <= 5; round++) {
    await expect(page.getByRole("timer")).toBeVisible();
    await page.clock.fastForward(30_000);
    await expect(page.getByRole("status")).toContainText("No guess");
    if (round === 5) break;
    await page.getByRole("button", { name: "Next Question" }).click();
  }

  await page.clock.fastForward(60_000);
  await expect(page.getByRole("timer")).toHaveCount(0);
  await expect(page.getByRole("status")).toContainText("Time’s up");
  await expect(page.getByRole("status")).toContainText("Did you know?");
  await page.getByRole("button", { name: "Show Results" }).click();
  await expect(page.getByRole("heading")).toHaveText("Daily Complete!");
  await expect(page.locator("tbody tr")).toHaveCount(5);
  await expect(page.locator("tbody td:last-child")).toHaveText(["0", "0", "0", "0", "0"]);
  await expect(page.getByRole("button", { name: "Play Again" })).toHaveCount(0);
  await expect(page.getByRole("timer", { name: "Time remaining" })).toHaveCount(0);
});
