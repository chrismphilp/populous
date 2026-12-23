import assert from "node:assert/strict";
import test from "node:test";
import { jsonQuizRepository } from "../src/quiz/server/jsonQuizRepository";
import { loadDailyQuiz } from "../src/quiz/server/loadDailyQuiz";
import { formatShareText } from "../src/quiz/share";

test("sharing keeps the quiz date and round order without exposing guesses or answers", async () => {
  const { day, questions } = await loadDailyQuiz("2026-12-23", jsonQuizRepository);
  const points = [900, 399, 700, 400, 0];
  const guesses = [123_456_789, 0, 1_000, 1_000_000, null];
  const results = questions.map((question, index) => ({
    question,
    points: points[index],
    guess: guesses[index],
    timedOut: guesses[index] === null,
  }));
  assert.equal(
    formatShareText(day, results),
    "🌍 Populous · Dec 23, 2026\n🟩🟥🟨🟧⬜\n2,399 / 5,000 points\nhttps://populous.fun",
  );
});
