import assert from "node:assert/strict";
import test from "node:test";
import { ActionType, GamePhase, type GameState } from "../src/quiz/model";
import { PopulationScale, Scoring } from "../src/quiz/rules";
import { jsonQuizRepository } from "../src/quiz/server/jsonQuizRepository";
import { loadDailyQuiz } from "../src/quiz/server/loadDailyQuiz";
import { gameReducer, globePopulation, newGame, totalPoints, validEntry } from "../src/quiz/state";

const day = "2026-12-23";
const quiz = await loadDailyQuiz(day, jsonQuizRepository);
const initial = newGame(day);
const started = gameReducer(initial, { type: ActionType.Start, now: 0, quiz });
assert.equal(started.phase, GamePhase.Guess);

test("the globe shows the full world, the current guess, then the answer", () => {
  assert.equal(globePopulation(initial), PopulationScale.Maximum);
  assert.equal(globePopulation(started), PopulationScale.Minimum);
  const edited = gameReducer(started, { type: ActionType.Edit, value: "2,000,000" });
  assert.equal(edited.phase, GamePhase.Guess);
  assert.equal(globePopulation(edited), 2_000_000);
  const result = gameReducer(edited, { type: ActionType.Timeout });
  assert.equal(result.phase, GamePhase.Reveal);
  assert.equal(globePopulation(result), quiz.questions[0].answer);
});

test("a new game after midnight loads the next daily questions", async () => {
  const nextQuiz = await loadDailyQuiz("2026-12-24", jsonQuizRepository);
  const tomorrow = gameReducer(initial, { type: ActionType.Start, now: 0, quiz: nextQuiz });
  assert.equal(tomorrow.phase, GamePhase.Guess);
  assert.notDeepEqual(started.questions, tomorrow.questions);
  assert.equal(tomorrow.day, "2026-12-24");
});

test("going home keeps the pending guess and its original deadline", () => {
  const edited = gameReducer(started, { type: ActionType.Edit, value: "32000" });
  const home = gameReducer(edited, { type: ActionType.Home, day });
  assert.equal(home.phase, GamePhase.Landing);
  assert.equal(gameReducer(home, { type: ActionType.Start, now: 5_000, quiz }), home);
  assert.equal(gameReducer(home, { type: ActionType.Resume, now: started.deadline - 1 }), edited);
  const expired = gameReducer(home, { type: ActionType.Resume, now: started.deadline });
  assert.equal(expired.phase, GamePhase.Reveal);
  assert.equal(expired.results[0].timedOut, true);
  assert.equal(expired.results[0].guess, 32000);
});

test("accepts either endpoint and rejects empty, negative or out-of-range entries", () => {
  assert.ok(validEntry("0"));
  assert.ok(validEntry(String(PopulationScale.Maximum)));
  for (const value of ["", "-1", "1.2", String(PopulationScale.Maximum + 1), "NaN"]) {
    assert.ok(!validEntry(value));
  }
  const invalid = gameReducer(started, { type: ActionType.Edit, value: "8,300,000,001" });
  assert.deepEqual(gameReducer(invalid, { type: ActionType.Submit }), invalid);
});

test("manual input keeps single-person precision and locks only once", () => {
  const edited = gameReducer(started, { type: ActionType.Edit, value: "3,210,987,654" });
  const revealed = gameReducer(edited, { type: ActionType.Submit });
  assert.equal(revealed.phase, GamePhase.Reveal);
  assert.equal(revealed.results[0].guess, 3_210_987_654);
  assert.equal(gameReducer(revealed, { type: ActionType.Submit }), revealed);
  assert.equal(gameReducer(revealed, { type: ActionType.Timeout }), revealed);
  assert.equal(gameReducer(revealed, { type: ActionType.Edit, value: "0" }), revealed);
});

test("a timeout scores the latest entry once, including a deliberate zero", () => {
  const answer = String(quiz.questions[0].answer);
  for (const value of ["0", answer]) {
    const edited = gameReducer(started, { type: ActionType.Edit, value });
    const revealed = gameReducer(edited, { type: ActionType.Timeout });
    assert.equal(revealed.phase, GamePhase.Reveal);
    const result = revealed.results[0];
    assert.equal(result.guess, Number(value));
    assert.equal(result.timedOut, true);
    assert.ok(result.points > 0);
    assert.equal(gameReducer(revealed, { type: ActionType.Submit }), revealed);
  }
});

test("untouched, cleared and out-of-range guesses expire without earning points", () => {
  for (const round of [
    started,
    gameReducer(started, { type: ActionType.Edit, value: "" }),
    gameReducer(started, { type: ActionType.Edit, value: "8,300,000,001" }),
  ]) {
    const revealed = gameReducer(round, { type: ActionType.Timeout });
    assert.equal(revealed.phase, GamePhase.Reveal);
    assert.equal(revealed.results[0].guess, null);
    assert.equal(revealed.results[0].points, 0);
    assert.equal(gameReducer(revealed, { type: ActionType.Next, now: 0 }).phase, GamePhase.Guess);
  }
});

test("all five answers are revealed before advancing, including the last perfect score", () => {
  let state: GameState = started;
  for (const [index, question] of state.questions.entries()) {
    assert.equal(state.phase, GamePhase.Guess);
    assert.equal(state.index, index);
    assert.equal(state.entry, String(PopulationScale.Minimum));
    state = gameReducer(state, { type: ActionType.Edit, value: String(question.answer) });
    state = gameReducer(state, { type: ActionType.Submit });
    assert.equal(state.phase, GamePhase.Reveal);
    assert.equal(globePopulation(state), question.answer);
    assert.equal(totalPoints(state.results), Scoring.PointsPerQuestion * (index + 1));
    assert.equal(gameReducer(state, { type: ActionType.Timeout }), state);
    state = gameReducer(state, { type: ActionType.Next, now: 0 });
  }

  assert.equal(state.phase, GamePhase.Summary);
  assert.equal(totalPoints(state.results), 5000);
  assert.equal(gameReducer(state, { type: ActionType.Next, now: 0 }), state);
  assert.equal(gameReducer(state, { type: ActionType.Start, now: 0, quiz }), state);
  const home = gameReducer(state, { type: ActionType.Home, day });
  assert.equal(home.phase, GamePhase.Landing);
  assert.equal(gameReducer(home, { type: ActionType.Start, now: 0, quiz }), home);
  assert.equal(gameReducer(home, { type: ActionType.Resume, now: 0 }), state);
  const tomorrow = gameReducer(home, { type: ActionType.Home, day: "2026-12-24" });
  assert.deepEqual(tomorrow, newGame("2026-12-24"));
});
