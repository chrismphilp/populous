import type { Page } from "@playwright/test";
import { QuizRules } from "../src/quiz/rules";

export async function completeQuiz(page: Page) {
  await page.getByRole("button", { name: "Start Game" }).click();
  const lock = page.getByRole("button", { name: "Lock In" });
  for (let round = 1; round < QuizRules.QuestionsPerDay; round++) {
    await lock.click();
    await page.getByRole("button", { name: "Next Question" }).click();
  }
  await lock.click();
  await page.getByRole("button", { name: "Show Results" }).click();
}
