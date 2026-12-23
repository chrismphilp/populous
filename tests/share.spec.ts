import { expect, test } from "@playwright/test";
import { QuizRules } from "../src/quiz/rules";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Start Game" }).click();
  for (let round = 1; round <= QuizRules.QuestionsPerDay; round++) {
    await page.getByRole("button", { name: "Lock In" }).click();
    if (round < QuizRules.QuestionsPerDay) {
      await page.getByRole("button", { name: "Next Question" }).click();
    }
  }
  await expect(page.getByRole("heading")).toHaveText("Daily Complete!");
});

test("Share Results copies the displayed date and score with one square per guess", async ({ page }) => {
  await page.evaluate(() => {
    let clipboard = "";
    Object.defineProperty(navigator, "clipboard", {
      value: {
        async writeText(text: string) { clipboard = text; },
        async readText() { return clipboard; },
      },
    });
  });
  const share = page.getByRole("button", { name: "Share Results" });
  await expect(share).toBeInViewport({ ratio: 1 });
  const actions = page.locator(".summary-actions");
  const bounds = await actions.boundingBox();
  await share.click();
  const copied = page.getByRole("button", { name: "Copied!" });
  await expect(copied).toBeVisible();
  expect(await actions.boundingBox()).toEqual(bounds);
  const text = await page.evaluate(() => navigator.clipboard.readText());
  const day = await page.locator("time").textContent();
  const points = await page.locator(".summary-panel > p").textContent();
  expect(text.split("\n")).toEqual([
    `🌍 Populous · ${day}`,
    expect.stringMatching(/^[🟩🟨🟧🟥]{5}$/u),
    points,
  ]);
});

test("blocked clipboard access offers selected text and keeps results intact", async ({ page }) => {
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async () => { throw new DOMException("Permission denied"); } },
    });
  });
  await page.getByRole("button", { name: "Share Results" }).click();
  const dialog = page.getByRole("dialog", { name: "Copy results" });
  const text = dialog.getByRole("textbox");
  await expect(text).toBeFocused();
  await expect(text).toHaveValue(/🌍 Populous .*\n.+\n.+ \/ 5,000 points/);
  expect(await text.evaluate((field: HTMLTextAreaElement) =>
    field.selectionStart === 0 && field.selectionEnd === field.value.length
  )).toBe(true);
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator("tbody tr")).toHaveCount(5);
  await expect(page.getByRole("button", { name: "Share Results" })).toBeFocused();
});
