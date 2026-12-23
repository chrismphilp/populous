import { test, expect } from "@playwright/test";
import { quizDay } from "../src/quiz/daily";
import { maximumScore } from "../src/quiz/rules";
import { jsonQuizRepository } from "../src/quiz/server/jsonQuizRepository";
import { loadDailyQuiz } from "../src/quiz/server/loadDailyQuiz";
import { StorageKey } from "../src/quiz/storageKey";
import { Theme } from "../src/quiz/theme";

test("the home screen explains how to play", async ({ page }) => {
  await page.goto("/");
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
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("one theme toggle follows sound and fits beside the date and title", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const buttons = page.locator(".toolbar-button");
  await expect(buttons).toHaveCount(4);
  const names = await buttons.evaluateAll((items) => items.map((item) => item.ariaLabel));
  expect(names).toEqual(["Statistics", "Sound", "Dark mode", "How to play"]);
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
  const toggle = page.getByRole("button", { name: "Dark mode" });
  const globe = page.locator(".globe");
  const footprints = page.locator(".footprints");
  const initial = await globe.boundingBox();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(toggle).toHaveAttribute("title", "Switch to dark mode");
  await expect(footprints).toHaveCSS("filter", "none");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(toggle).toHaveAttribute("title", "Switch to light mode");
  expect(await page.evaluate((key) => localStorage.getItem(key), StorageKey.Theme)).toBe(Theme.Dark);

  await page.reload();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".stars")).toBeVisible();
  await expect(footprints).toHaveCSS("filter", /twilight/);
  await expect(page.locator(".globe-surface")).toHaveCSS("filter", /moonlight/);
  await expect(page.locator(".outpost .night-sprite")).toHaveCSS("background-image", /outpost\.png/);
  await expect(page.locator(".surveyor .night-sprite")).toHaveCSS("background-image", /surveyor\.png/);
  await expect(page.locator(".windows")).toBeVisible();
  await expect(page.locator(".headlights")).toBeVisible();
  await expect(page.locator(".howling-wolf")).toBeVisible();
  expect(await globe.boundingBox()).toEqual(initial);

  await page.getByRole("button", { name: "Start Game" }).click();
  await page.getByRole("textbox").fill("1864000");
  await toggle.press("Space");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".night-light:visible")).toHaveCount(0);
  await expect(footprints).toHaveCSS("filter", "none");
  await expect(page.getByRole("textbox")).toHaveValue("1,864,000");
  await expect(page.locator(".globe-surface")).toHaveCSS("filter", "none");
  expect(await globe.boundingBox()).toEqual(initial);
});

test("night footprints use three-pixel marks from the first frame", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Dark mode" });
  const trail = page.locator(".footprints");
  await expect(toggle).toBeEnabled();
  const firstFrame = await toggle.evaluate(async (button: HTMLButtonElement) => {
    button.click();
    await new Promise(requestAnimationFrame);
    return document.querySelector<HTMLCanvasElement>(".footprints")!.toDataURL();
  });
  const robot = page.locator(".surveyor .night-sprite");
  await expect(trail).toHaveCSS("filter", await robot.evaluate((el) => getComputedStyle(el).filter));
  await expect.poll(() => trail.evaluate((canvas: HTMLCanvasElement) => {
    const { width, height } = canvas;
    const context = canvas.getContext("2d")!;
    const pixels = context.getImageData(0, 0, width, height).data;
    const lengths = new Set<number>();
    for (let row = 0; row < height; row++) {
      let length = 0;
      for (let x = 0; x < width; x++) {
        if (pixels[4 * (row * width + x) + 3]) length++;
        else if (length) {
          lengths.add(length);
          length = 0;
        }
      }
      if (length) lengths.add(length);
    }
    return [...lengths];
  })).toEqual([3]);
  expect(await trail.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL())).toBe(firstFrame);
  await toggle.click();
  await expect(trail).toHaveCSS("opacity", "0.3");
});

test("help stays on the home screen and scores only change the meter", async ({ page }) => {
  const quiz = await loadDailyQuiz(quizDay(), jsonQuizRepository);
  await page.goto("/");
  const help = page.getByRole("button", { name: "How to play" });
  const canvas = page.locator(".scene canvas");
  const lights = page.locator(".city-lights path");
  await expect(help).toBeVisible();
  await page.getByRole("button", { name: "Dark mode" }).click();
  await expect(lights).toBeVisible();
  const initialLights = await lights.getAttribute("d");
  await expect(canvas).toHaveCount(1);
  await page.getByRole("button", { name: "Start Game" }).click();
  for (const [index, question] of quiz.questions.entries()) {
    if (index > 0) await page.getByRole("button", { name: "Next Question" }).click();
    await page.getByRole("textbox").fill(String(question.answer));
    await expect(help).toHaveCount(0);
    await expect(page.locator(".toolbar-button")).toHaveCount(2);
    await page.getByRole("button", { name: "Lock In" }).click();
    await expect(page.getByRole("meter")).toHaveAttribute("aria-valuenow", String(maximumScore(index + 1)));
    expect(await lights.getAttribute("d")).toBe(initialLights);
    await expect(canvas).toHaveCount(1);
    await expect(help).toHaveCount(0);
  }
  await page.getByRole("button", { name: "Show Results" }).click();
  await expect(help).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Statistics" })).toBeVisible();
  await page.getByRole("button", { name: "Back to home" }).click();
  await expect(help).toBeVisible();
  await expect(canvas).toHaveCount(1);
  await page.reload();
  await expect(page.getByRole("button", { name: "View Results" })).toBeVisible();
  await expect(canvas).toHaveCount(1);
});
