import assert from "node:assert/strict";
import test from "node:test";
import { ActionType, GamePhase } from "../src/quiz/model";
import { PopulationScale, Scoring } from "../src/quiz/rules";
import { gameReducer, newGame, totalPoints, validEntry } from "../src/quiz/state";

const day = "2026-12-23";
const initial = newGame(day);
const started = gameReducer(initial, { type: ActionType.Start, day });

test("a new game after midnight loads the next daily questions", () => {
  const tomorrow = gameReducer(initial, { type: ActionType.Start, day: "2026-12-24" });
  assert.notDeepEqual(started.questions, tomorrow.questions);
  assert.equal(tomorrow.day, "2026-12-24");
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
  assert.equal(gameReducer(revealed, { type: ActionType.Edit, value: "0" }), revealed);
});

test("five perfect rounds score 5,000 and replay clears the session", () => {
  let state = started;
  for (const [index, question] of state.questions.entries()) {
    assert.equal(state.phase, GamePhase.Guess);
    assert.equal(state.index, index);
    assert.equal(state.entry, String(PopulationScale.Minimum));
    state = gameReducer(state, { type: ActionType.Edit, value: String(question.answer) });
    state = gameReducer(state, { type: ActionType.Submit });
    assert.equal(state.phase, GamePhase.Reveal);
    assert.equal(totalPoints(state.results), Scoring.PointsPerQuestion * (index + 1));
    state = gameReducer(state, { type: ActionType.Next });
  }

  assert.equal(state.phase, GamePhase.Summary);
  assert.equal(totalPoints(state.results), 5000);
  assert.deepEqual(gameReducer(state, { type: ActionType.Start, day }), started);
  assert.deepEqual(gameReducer(state, { type: ActionType.Home, day }), initial);
});
