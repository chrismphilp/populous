import assert from "node:assert/strict";
import test from "node:test";
import { dailyQuestions, utcDay } from "../src/quiz/daily";
import { Topic, questionBank } from "../src/quiz/questions";
import { PopulationScale } from "../src/quiz/rules";
import { Publisher } from "../src/quiz/sources";

test("five reproducible questions per day, with no repeats over a week", () => {
  const seen = new Set<string>();

  for (let offset = 0; offset < 7; offset++) {
    const date = utcDay(new Date(Date.UTC(2026, 11, 29 + offset)));
    const questions = dailyQuestions(date);
    assert.equal(questions.length, 5);
    assert.deepEqual(dailyQuestions(date), questions);

    for (const topic of Object.values(Topic)) {
      assert.equal(questions.filter((question) => questionBank[topic].includes(question)).length, 1);
    }

    for (const { prompt, answer, source } of questions) {
      assert.ok(!seen.has(prompt), prompt);
      seen.add(prompt);
      assert.ok(answer > PopulationScale.Minimum && answer <= PopulationScale.Maximum);
      assert.ok(Object.values(Publisher).includes(source.publisher));
      assert.equal(new URL(source.url).protocol, "https:");
    }
  }
});
