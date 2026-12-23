import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
import test from "node:test";
import { utcDay } from "../src/quiz/daily";
import { dailyQuizSchema } from "../src/quiz/questions";
import { PopulationScale, QuizRules } from "../src/quiz/rules";
import { jsonQuizRepository } from "../src/quiz/server/jsonQuizRepository";
import { loadDailyQuiz } from "../src/quiz/server/loadDailyQuiz";

const date = "2026-12-23";
const example = await jsonQuizRepository.findByDate(date);
assert.ok(example);

test("each JSON file matches its UTC date and includes five distinct questions", async () => {
  const files = await readdir("data/quizzes");
  for (const name of files.filter((file) => file.endsWith(".json"))) {
    const day = utcDay(new Date(name.slice(0, -5)));
    assert.equal(name, day + ".json");
    const record = await jsonQuizRepository.findByDate(day);
    assert.ok(record);
    assert.deepEqual((await loadDailyQuiz(day, jsonQuizRepository)).questions, record.questions);
    assert.equal(record.questions.length, 5);
    assert.equal(new Set(record.questions.map((q) => q.question)).size, 5);
  }
});

test("the first quiz is on 23 December and earlier dates cannot borrow future answers", async () => {
  for (const day of ["2026-12-20", "2026-12-21", "2026-12-22"] as const) {
    assert.equal(await jsonQuizRepository.findByDate(day), null);
    await assert.rejects(loadDailyQuiz(day, jsonQuizRepository), /No quiz/);
  }
  assert.deepEqual((await loadDailyQuiz(date, jsonQuizRepository)).questions, example.questions);
});

test("the first seven quizzes repeat on their weekdays across the year boundary", async () => {
  const seen = new Set<string>();
  for (let offset = 0; offset < 7; offset++) {
    const originalDay = utcDay(new Date(Date.UTC(2026, 11, 23 + offset)));
    const original = await jsonQuizRepository.findByDate(originalDay);
    assert.ok(original, originalDay);
    const day = utcDay(new Date(Date.UTC(2026, 11, 30 + offset)));
    const quiz = await loadDailyQuiz(day, jsonQuizRepository);
    assert.equal(quiz.day, day);
    assert.deepEqual(quiz.questions, [
      ...original.questions.slice(2),
      ...original.questions.slice(0, 2),
    ]);
    assert.equal(new Set(quiz.questions.map((q) => q.topic)).size, QuizRules.QuestionsPerDay);
    for (const { key, question } of quiz.questions) {
      assert.match(question, /\b202[56]\b/, key);
      assert.ok(!seen.has(key), key);
      seen.add(key);
    }
  }
  assert.equal(seen.size, 35);
});

test("a dated quiz takes precedence over the weekly schedule for any repository", async () => {
  const day = "2026-12-30";
  const override = { date: day, questions: example.questions.toReversed() };
  const quiz = await loadDailyQuiz(day, {
    async findByDate(requested) {
      assert.equal(requested, day);
      return override;
    },
  });
  assert.deepEqual(quiz.questions, override.questions);
  const weekly = await loadDailyQuiz(day, jsonQuizRepository);
  assert.equal(weekly.questions[0].key, example.questions[2].key);
});

test("invalid and missing records do not silently start a different quiz", async () => {
  await assert.rejects(
    loadDailyQuiz(date, {
      async findByDate() {
        return null;
      },
    }),
    /No quiz/,
  );
  const { questions } = example;
  for (const change of [
    { key: "" },
    { question: undefined },
    { answer: undefined },
    { answer: "12" },
    { fact: undefined },
    { fact: "  " },
    { key: questions[1].key },
    { topic: questions[1].topic },
    { topic: "Unknown" },
    { answer: -1 },
    { answer: 2.5 },
    { answer: PopulationScale.Maximum + 1 },
    { source: { publisher: "UN", url: "invalid" } },
  ]) {
    const first = { ...questions[0], ...change };
    const record = { date, questions: [first, ...questions.slice(1)] };
    assert.equal(dailyQuizSchema.safeParse(record).success, false);
  }
  assert.equal(dailyQuizSchema.safeParse({ date, questions: questions.slice(1) }).success, false);
});
