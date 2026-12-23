import { expect, test } from "@playwright/test";
import { completeQuiz } from "./completeQuiz";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await completeQuiz(page);
  await expect(page.getByRole("heading")).toHaveText("Daily Complete!");
});

test("source links remain easy to tap on short results screens", async ({ page }) => {
  const links = page.locator("tbody").getByRole("link");
  await expect(links).toHaveCount(5);
  for (const [width, height] of [[756, 469], [568, 320], [320, 568]]) {
    await page.setViewportSize({ width, height });
    const heights = await links.evaluateAll((items) =>
      items.map((link) => link.getBoundingClientRect().height)
    );
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(24);
    await expect(page.getByRole("button", { name: "Share Results" })).toBeInViewport({ ratio: 1 });
  }
});

test("Share Results copies the date, squares, score and public game link", async ({ page }) => {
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
    "https://populous.fun",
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
  await expect(text).toHaveValue(/🌍 Populous .*\n.+\n.+ \/ 5,000 points\nhttps:\/\/populous\.fun$/);
  expect(await text.evaluate((field) => field.scrollHeight <= field.clientHeight)).toBe(true);
  expect(await text.evaluate((field: HTMLTextAreaElement) =>
    field.selectionStart === 0 && field.selectionEnd === field.value.length
  )).toBe(true);
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator("tbody tr")).toHaveCount(5);
  await expect(page.getByRole("button", { name: "Share Results" })).toBeFocused();
});
