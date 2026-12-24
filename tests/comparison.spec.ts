import { expect, test } from "@playwright/test";
import { previousDay, quizDay } from "../src/quiz/daily";
import { scoreBand } from "../src/quiz/distribution";
import { completeQuiz } from "./completeQuiz";

test("the chart sits above the answers and the player marker clears every bar", async ({ page }) => {
  await page.route("**/api/scores", (route) => route.fulfill({
    json: {
      counts: [0, 1, 2, 3, 5, 45, 1, 32, 18, 23, 26, 25, 20, 18, 11, 6, 5, 3, 2, 1],
      players: 247, rank: 162, average: 2590,
    },
  }));
  await page.goto("/");
  await completeQuiz(page);
  const chart = page.getByRole("figure");
  await expect(chart).toContainText("Rank 162 of 247");
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [280, 653], [320, 568], [390, 844], [568, 320], [667, 375],
    [768, 1024], [1024, 768], [1280, 620], [1366, 860], [1440, 900],
  ]) {
    const size = width + "x" + height;
    await page.setViewportSize({ width, height });
    await expect(chart, size).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("button", { name: "Share Results" }), size).toBeInViewport({ ratio: 1 });
    const marker = await chart.getByText("You", { exact: true }).boundingBox();
    const top = await chart.locator("li").evaluateAll((bars) =>
      Math.min(...bars.map((bar) => bar.getBoundingClientRect().top))
    );
    if (!marker) throw new Error("Missing score marker");
    expect(marker.y + marker.height, size).toBeLessThanOrEqual(top);
    const fits = await page.locator(".summary").evaluate((element) =>
      element.scrollWidth <= element.clientWidth + 1 && element.scrollHeight <= element.clientHeight + 1
    );
    expect(fits, size).toBe(true);
  }
});

test("comparison requests contain a daily key and a total, including after reload", async ({ page }) => {
  const entries: { day: string; entry: string; points: number }[] = [];
  await page.route("**/api/scores", async (route) => {
    const score = route.request().postDataJSON();
    entries.push(score);
    const counts = Array(20).fill(0);
    counts[scoreBand(score.points)]++;
    counts[19] = 2;
    await route.fulfill({ json: { counts, players: 3, rank: 3, average: 3_967 } });
  });
  await page.goto("/");
  await completeQuiz(page);
  const chart = page.getByRole("figure", { name: "Daily score distribution" });
  await expect(chart).toContainText("Rank 3 of 3");
  await expect(chart).toContainText("Average 3,967");
  expect(entries).toHaveLength(1);
  const points = await page.locator(".summary-panel > p strong").innerText();
  expect(entries[0]).toEqual({
    day: quizDay(), entry: expect.stringMatching(/^[0-9a-f-]{36}$/), points: Number(points.replaceAll(",", "")),
  });
  await expect(chart.locator("li").nth(scoreBand(entries[0].points))).toContainText("You");
  await page.reload();
  await page.getByRole("button", { name: "View Results" }).click();
  await expect(chart).toContainText("Rank 3 of 3");
  expect(entries).toEqual([entries[0], entries[0]]);
});

test("a comparison outage leaves results usable, then retries without inventing other scores", async ({ page }) => {
  await page.route("**/api/scores", async (route) => {
    const { points } = route.request().postDataJSON();
    const counts = Array(20).fill(0);
    counts[scoreBand(points)] = 1;
    await route.fulfill({ json: { counts, players: 1, rank: 1, average: points } });
  });
  await page.route("**/api/scores", (route) => route.fulfill({ status: 503 }), { times: 1 });
  await page.goto("/");
  await completeQuiz(page);
  const share = page.getByRole("button", { name: "Share Results" });
  const retry = page.getByRole("button", { name: "Retry" });
  await expect(retry).toBeVisible();
  await expect(share).toBeEnabled();
  const box = await share.boundingBox();
  await retry.click();
  await expect(page.getByRole("figure")).toContainText("First score for this quiz!");
  await expect(page.locator('.score-bars [data-empty="false"]')).toHaveCount(1);
  expect(await share.boundingBox()).toEqual(box);
});

test("invalid entries and extra data never reach the scoreboard", async ({ request }) => {
  const day = quizDay();
  const score = { day, entry: crypto.randomUUID(), points: 1000 };
  for (const data of [
    { ...score, points: -1 }, { ...score, points: 5001 }, { ...score, points: 1.5 },
    { ...score, day: previousDay(previousDay(day)) }, { ...score, day: "2099-01-01" },
    { ...score, entry: "" }, { ...score, guesses: [1, 2, 3, 4, 5] },
  ]) {
    expect((await request.post("/api/scores", { data })).status()).toBe(400);
  }
});
