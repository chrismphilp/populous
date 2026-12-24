import { expect, test } from "@playwright/test";
import { quizDay } from "../src/quiz/daily";
import { formatDay } from "../src/quiz/format";
import { StorageKey } from "../src/quiz/storageKey";
import { completeQuiz } from "./completeQuiz";

const key = StorageKey.Play + quizDay();

test("the calendar returns home without restarting a question or skipping its answer", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  const calendar = page.getByRole("button", { name: /^Home,/ });
  const resume = page.getByRole("button", { name: "Resume Game" });
  await page.getByRole("button", { name: "Start Game" }).click();
  await page.getByRole("textbox").fill("123456789");
  await calendar.locator("svg").click();
  await expect(resume).toBeFocused();
  await page.clock.fastForward(10_000);
  await resume.click();
  await expect(page.getByRole("textbox")).toHaveValue("123,456,789");
  await expect(page.getByRole("timer")).toHaveText(/0:(20|19|18)/);
  await calendar.press("Enter");
  await page.clock.fastForward(30_000);
  await resume.click();
  const status = page.getByRole("status");
  await expect(status).toContainText("Time’s up");
  await expect(status).toContainText("123.457M");
  const answer = await status.innerText();
  await calendar.click();
  await resume.click();
  expect(await status.innerText()).toBe(answer);
  await page.getByRole("button", { name: "Next Question" }).click();
  await expect(page.getByRole("heading")).toContainText("Question 2");
});

test("a refresh resumes the original guess and deadline, even after timeout", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await page.getByRole("button", { name: "Start Game" }).click();
  await page.getByRole("textbox").fill("123456789");
  await page.clock.fastForward(10_000);
  await page.reload();
  const resume = page.getByRole("button", { name: "Resume Game" });
  await resume.click();
  await expect(page.getByRole("textbox")).toHaveValue("123,456,789");
  await expect(page.getByRole("timer")).toHaveText(/0:(20|19|18)/);
  await page.reload();
  await expect(resume).toBeVisible();
  await page.clock.fastForward(30_000);
  await resume.click();
  await expect(page.getByRole("status")).toContainText("Time’s up");
  await expect(page.getByRole("status")).toContainText("123.457M");
  await page.getByRole("button", { name: "Next Question" }).click();
  await expect(page.getByRole("heading")).toContainText("Question 2");
  await expect(page.getByRole("timer")).toHaveText("0:30");
});

test("the fifth reveal persists before viewing results and the day is only counted once", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Start Game" }).click();
  for (let i = 1; i <= 5; i++) {
    await page.getByRole("textbox").fill(String(i * 1_000_000_000));
    await page.getByRole("button", { name: "Lock In" }).click();
    if (i < 5) await page.getByRole("button", { name: "Next Question" }).click();
  }

  const show = page.getByRole("button", { name: "Show Results" });
  await expect(show).toBeVisible();
  const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), key);
  expect(saved.results).toHaveLength(5);
  await page.reload();
  await page.getByRole("button", { name: "Resume Game" }).click();
  await expect(page.getByRole("status")).toContainText("5B");
  await show.click();
  const points = await page.locator(".summary-panel > p strong").innerText();
  await page.getByRole("button", { name: /^Home,/ }).click();
  await expect(page.getByRole("button", { name: "View Results" })).toBeFocused();
  await expect(page.getByRole("button", { name: "Start Game" })).toHaveCount(0);
  await page.reload();
  await page.getByRole("button", { name: "View Results" }).click();
  await expect(page.locator(".summary-panel > p strong")).toHaveText(points);
  await page.getByRole("button", { name: "Statistics" }).click();
  const stats = page.getByRole("dialog", { name: "Statistics" });
  await expect(stats).not.toContainText("Scores are saved in this browser");
  await expect(stats.locator("dt")).toHaveText(["Average score", "Current streak", "Best streak"]);
  await expect(stats.locator("dd")).toHaveText([points, "1", "1"]);
  await expect(stats.getByRole("listitem")).toHaveCount(1);
  await expect(stats).toContainText(formatDay(quizDay()));
  await expect(stats.getByRole("listitem")).toContainText(points);
});

test("another tab cannot start a second copy or replace a completed score", async ({ page, context }) => {
  const other = await context.newPage();
  await other.goto("/");
  await page.goto("/");
  await page.getByRole("button", { name: "Start Game" }).click();
  await page.getByRole("textbox").fill("4321");
  await other.getByRole("button", { name: "Resume Game" }).click();
  await expect(other.getByRole("textbox")).toHaveValue("4,321");
  for (let i = 1; i <= 5; i++) {
    await page.getByRole("button", { name: "Lock In" }).click();
    if (i < 5) await page.getByRole("button", { name: "Next Question" }).click();
  }
  await page.getByRole("button", { name: "Show Results" }).click();
  await expect(other.getByRole("heading")).toHaveText("Daily Complete!");
  await other.getByRole("button", { name: "Back to home" }).click();
  await expect(other.getByRole("button", { name: "View Results" })).toBeVisible();
  await expect(other.getByRole("button", { name: "Start Game" })).toHaveCount(0);
});

test("corrupt storage is replaced and past scores survive London midnight", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await page.evaluate((key) => localStorage.setItem(key, "{broken"), key);
  await page.reload();
  await completeQuiz(page);
  const points = await page.locator(".summary-panel > p strong").innerText();
  await page.getByRole("button", { name: "Back to home" }).click();
  await page.clock.fastForward(86_400_000);
  await expect(page.getByRole("button", { name: "Start Game" })).toBeVisible();
  await page.getByRole("button", { name: "Statistics" }).click();
  await expect(page.getByRole("dialog").locator("dd")).toHaveText([points, "1", "1"]);
  await expect(page.getByRole("dialog")).toContainText(formatDay(quizDay()));
});

test("play still works when local storage is blocked", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() { throw new DOMException("Disabled", "SecurityError"); },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Start Game" }).click();
  await page.getByRole("textbox").fill("123");
  await page.getByRole("button", { name: /^Home,/ }).click();
  await page.getByRole("button", { name: "Resume Game" }).click();
  await expect(page.getByRole("textbox")).toHaveValue("123");
  await page.reload();
  await completeQuiz(page);
  await page.getByRole("button", { name: "Statistics" }).click();
  await expect(page.getByRole("dialog")).toContainText("Browser storage is unavailable");
  await page.getByRole("button", { name: "Close statistics" }).click();
  await page.getByRole("button", { name: "Back to home" }).click();
  await expect(page.getByRole("button", { name: "View Results" })).toBeVisible();
});
