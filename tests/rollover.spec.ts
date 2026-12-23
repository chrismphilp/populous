import { expect, test } from "@playwright/test";
import { nextQuizAt, quizDay } from "../src/quiz/daily";
import { QuizRules } from "../src/quiz/rules";

test.use({ timezoneId: "America/Los_Angeles" });

test.beforeEach(async ({ page }) => {
  const midnight = nextQuizAt(quizDay());
  await page.clock.install({ time: new Date(midnight - 60_000) });
  await page.goto("/");
});

test("an idle home screen updates at London midnight for players abroad", async ({ page }) => {
  const day = quizDay();
  const midnight = nextQuizAt(day);
  const calendar = page.locator("time");
  await page.getByRole("button", { name: "How to play" }).click();
  await expect(page.getByRole("dialog")).toContainText("midnight London time");
  await page.clock.pauseAt(new Date(midnight - 1));
  await expect(calendar).toHaveAttribute("datetime", day);
  await page.clock.fastForward(1);
  await expect(calendar).toHaveAttribute("datetime", quizDay(new Date(midnight)));
});

test("midnight leaves the current question and its 30-second timer alone", async ({ page }) => {
  const day = quizDay();
  await page.clock.pauseAt(new Date(nextQuizAt(day) - 5000));
  await page.getByRole("button", { name: "Start Game" }).click();
  const timer = page.getByRole("timer", { name: "Time remaining" });
  await expect(timer).toHaveText("0:30");
  const heading = page.getByRole("heading");
  const question = await heading.innerText();
  await page.clock.fastForward(5000);
  await expect(timer).toHaveText("0:25");
  await expect(heading).toHaveText(question, { useInnerText: true });
  await expect(page.locator("time")).toHaveAttribute("datetime", day);
});

test("results count down to London midnight and keep the completed quiz date", async ({ page }) => {
  const day = quizDay();
  const midnight = nextQuizAt(day);
  await page.getByRole("button", { name: "Start Game" }).click();
  for (let round = 1; round <= QuizRules.QuestionsPerDay; round++) {
    await page.getByRole("button", { name: "Lock In" }).click();
    if (round === QuizRules.QuestionsPerDay) break;
    await page.getByRole("button", { name: "Next Question" }).click();
  }

  const countdown = page.getByRole("timer", { name: "Time until next quiz" });
  await expect(countdown).toBeInViewport({ ratio: 1 });
  await page.clock.pauseAt(new Date(midnight - 2000));
  await expect(countdown).toHaveText("00:00:02");
  await page.clock.fastForward(1000);
  await expect(countdown).toHaveText("00:00:01");
  await page.clock.fastForward(1000);
  await expect(page.getByText("A new quiz is ready!")).toBeVisible();
  await expect(page.locator("time")).toHaveAttribute("datetime", day);
  await expect(page.locator("tbody tr")).toHaveCount(QuizRules.QuestionsPerDay);
  await page.getByRole("button", { name: "Back to home" }).click();
  await expect(page.locator("time")).toHaveAttribute("datetime", quizDay(new Date(midnight)));
});
