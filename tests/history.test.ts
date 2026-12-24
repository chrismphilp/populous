import assert from "node:assert/strict";
import test from "node:test";
import type { QuizDay } from "../src/quiz/daily";
import { completedScore, scoreHistory } from "../src/quiz/history";
import { ActionType, GamePhase, type GameState } from "../src/quiz/model";
import { parsePlay, resumePlay, savePlay } from "../src/quiz/savedPlay";
import { jsonQuizRepository } from "../src/quiz/server/jsonQuizRepository";
import { loadDailyQuiz } from "../src/quiz/server/loadDailyQuiz";
import { gameReducer, newGame } from "../src/quiz/state";

const day = "2026-12-23";
const quiz = await loadDailyQuiz(day, jsonQuizRepository);
const initial = gameReducer(newGame(day), { type: ActionType.Start, quiz, now: 1000 });
assert.equal(initial.phase, GamePhase.Guess);

function score(day: QuizDay) {
  return { day, points: 0 };
}

test("the average rounds completed scores, includes zero and ignores future games", () => {
  assert.equal(scoreHistory([], day).average, null);
  assert.equal(scoreHistory([score(day)], day).average, 0);
  const scores = [
    score(day),
    { day: "2026-12-24", points: 4_001 },
    { day: "2026-12-25", points: 5_000 },
  ] as const;
  assert.equal(scoreHistory(scores, "2026-12-24").average, 2_001);
});

test("a streak lasts through the next London day and breaks when a whole day is missed", () => {
  const scores = [score("2027-01-01"), score("2026-12-30"), score("2026-12-31")];
  assert.equal(scoreHistory([], day).current, 0);
  assert.equal(scoreHistory(scores, "2027-01-01").current, 3);
  assert.equal(scoreHistory(scores, "2027-01-02").current, 3);
  assert.equal(scoreHistory(scores, "2027-01-03").current, 0);
  const history = scoreHistory([...scores, score("2027-01-03")], "2027-01-03");
  assert.equal(history.current, 1);
  assert.equal(history.longest, 3);
  assert.deepEqual(history.days.map((entry) => entry.day), ["2027-01-03", "2027-01-01", "2026-12-31", "2026-12-30"]);
});

test("short and long London days each contribute exactly once", () => {
  for (const dates of [
    ["2027-03-27", "2027-03-28", "2027-03-29"],
    ["2027-10-30", "2027-10-31", "2027-11-01"],
  ] as const) {
    const history = scoreHistory(dates.map(score), dates[2]);
    assert.equal(history.current, 3);
    assert.equal(history.longest, 3);
  }
});

test("resuming an active round keeps the deadline and scores an expired guess once", () => {
  const guessing = gameReducer(initial, { type: ActionType.Edit, value: "2,123,456,789" });
  assert.equal(guessing.phase, GamePhase.Guess);
  const saved = savePlay(guessing);
  assert.equal(completedScore(saved), undefined);
  const restored = parsePlay(day, JSON.stringify(saved));
  assert.ok(restored);
  assert.deepEqual(resumePlay(quiz, restored, 30_999), guessing);
  const expired = resumePlay(quiz, restored, 31_000);
  assert.equal(expired.phase, GamePhase.Reveal);
  assert.equal(expired.results[0].guess, 2_123_456_789);
  assert.equal(expired.results[0].timedOut, true);
  assert.deepEqual(resumePlay(quiz, savePlay(expired), 50_000), expired);
});

test("the last answer counts even before visiting results and a zero score is a completed day", () => {
  let game: GameState = initial;
  for (let i = 0; i < quiz.questions.length; i++) {
    game = gameReducer(game, { type: ActionType.Timeout });
    assert.equal(game.phase, GamePhase.Reveal);
    const saved = savePlay(game);
    assert.equal(JSON.stringify(saved).includes("question"), false);
    if (i === 4) assert.deepEqual(completedScore(saved), score(day));
    else assert.equal(completedScore(saved), undefined);
    game = gameReducer(game, { type: ActionType.Next, now: 1000 });
  }
  assert.equal(game.phase, GamePhase.Summary);
  const saved = savePlay(game);
  assert.deepEqual(completedScore(saved), score(day));
  assert.deepEqual(resumePlay(quiz, saved, 100_000), game);
});

test("malformed, out-of-range and wrong-day saves are ignored", () => {
  const valid = savePlay(initial);
  for (const value of [
    null, "{", "null", "[]", JSON.stringify({ ...valid, phase: "summary" }),
    JSON.stringify({ ...valid, entry: "invalid" }),
    JSON.stringify({ ...valid, deadline: null }),
    JSON.stringify({ ...valid, day: "2026-12-24" }),
    JSON.stringify({ ...valid, results: [{ guess: -1, points: 100, timedOut: false }] }),
    JSON.stringify({ ...valid, results: [{ guess: 0, points: 1001, timedOut: false }] }),
  ]) {
    assert.equal(parsePlay(day, value), undefined);
  }
});
