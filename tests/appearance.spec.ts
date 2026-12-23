import { test, expect, type Page } from "@playwright/test";
import { quizDay } from "../src/quiz/daily";
import { jsonQuizRepository } from "../src/quiz/server/jsonQuizRepository";
import { loadDailyQuiz } from "../src/quiz/server/loadDailyQuiz";
import { StorageKey } from "../src/quiz/storageKey";
import { Theme } from "../src/quiz/theme";

function activity(page: Page) {
  return page.locator(".world-activity").evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
}

test("light and dark modes sit after sound and fit beside the date and title", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const buttons = page.locator(".toolbar-button");
  await expect(buttons).toHaveCount(5);
  const names = await buttons.evaluateAll((items) => items.map((item) => item.ariaLabel));
  expect(names).toEqual(["Statistics", "Sound", "Light mode", "Dark mode", "How to play"]);
  for (const [width, height] of [[320, 640], [768, 1024], [568, 320], [1280, 800]]) {
    await page.setViewportSize({ width, height });
    const date = await page.locator(".toolbar time").boundingBox();
    const first = await buttons.first().boundingBox();
    const last = await buttons.last().boundingBox();
    const title = await page.getByRole("heading").boundingBox();
    if (!first || !last || !title || !date) throw new Error("Missing toolbar or title");
    expect(date.x + date.width).toBeLessThan(first.x);
    expect(last.x + last.width).toBeLessThan(width);
    expect(first.x > title.x + title.width || first.y + first.height < title.y).toBe(true);
  }
});

test("the night scene survives a reload and switching modes preserves the guess", async ({ page }) => {
  await page.goto("/");
  const dark = page.getByRole("button", { name: "Dark mode" });
  const light = page.getByRole("button", { name: "Light mode" });
  const globe = page.locator(".globe");
  const footprints = page.locator(".footprints");
  const initial = await globe.boundingBox();
  await expect(light).toHaveAttribute("aria-pressed", "true");
  await expect(footprints).toHaveCSS("mix-blend-mode", "normal");
  const day = await activity(page);
  await dark.click();
  await expect(footprints).toHaveCSS("mix-blend-mode", "multiply");
  await expect.poll(() => activity(page)).not.toBe(day);
  await expect(dark).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate((key) => localStorage.getItem(key), StorageKey.Theme)).toBe(Theme.Dark);

  await page.reload();
  await expect(dark).toHaveAttribute("aria-pressed", "true");
  await expect(light).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".stars")).toBeVisible();
  await expect(footprints).toHaveCSS("mix-blend-mode", "multiply");
  await expect(page.locator(".globe-surface")).toHaveCSS("filter", /moonlight/);
  await expect(page.locator(".outpost .night-sprite")).toHaveCSS("background-image", /outpost\.png/);
  await expect(page.locator(".surveyor .night-sprite")).toHaveCSS("background-image", /surveyor\.png/);
  await expect(page.locator(".windows")).toBeVisible();
  await expect(page.locator(".headlights")).toBeVisible();
  expect(await globe.boundingBox()).toEqual(initial);

  await page.getByRole("button", { name: "Start Game" }).click();
  await page.getByRole("textbox").fill("1864000");
  await light.click();
  await expect(page.locator(".night-light:visible")).toHaveCount(0);
  await expect(footprints).toHaveCSS("mix-blend-mode", "normal");
  await expect(page.getByRole("textbox")).toHaveValue("1,864,000");
  await expect.poll(() => activity(page)).toBe(day);
  await expect(page.locator(".globe-surface")).toHaveCSS("filter", "none");
  expect(await globe.boundingBox()).toEqual(initial);
});

test("each perfect round builds the globe and a saved day keeps its rewards", async ({ page }) => {
  const quiz = await loadDailyQuiz(quizDay(), jsonQuizRepository);
  await page.goto("/");
  await page.getByRole("button", { name: "Start Game" }).click();
  let frame = await activity(page);
  for (const [index, question] of quiz.questions.entries()) {
    if (index > 0) await page.getByRole("button", { name: "Next Question" }).click();
    await page.getByRole("textbox").fill(String(question.answer));
    expect(await activity(page)).toBe(frame);
    await page.getByRole("button", { name: "Lock In" }).click();
    await expect(page.getByRole("meter")).toHaveAttribute("aria-valuenow", String(1000 * (index + 1)));
    await expect.poll(() => activity(page)).not.toBe(frame);
    frame = await activity(page);
  }
  await page.getByRole("button", { name: "Show Results" }).click();
  await page.getByRole("button", { name: "Back to home" }).click();
  await expect.poll(() => activity(page)).toBe(frame);
  await page.reload();
  await expect(page.getByRole("button", { name: "View Results" })).toBeVisible();
  await expect.poll(() => activity(page)).toBe(frame);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(() => activity(page)).not.toBe(frame);
});
