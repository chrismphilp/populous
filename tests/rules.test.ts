import assert from "node:assert/strict";
import test from "node:test";
import {
  maximumScore,
  populationMarks,
  populationPercent,
  PopulationScale,
  scoreGuess,
  Scoring,
} from "../src/quiz/rules";

test("the globe spans the 2026 UN projection rounded to a slider step", () => {
  const projection = 8_300_678_396;
  const step = PopulationScale.Step;
  assert.equal(PopulationScale.Maximum, Math.round(projection / step) * step);
  assert.equal(populationPercent(PopulationScale.Minimum), 0);
  assert.equal(populationPercent(4_150_000_000), 50);
  assert.equal(populationPercent(PopulationScale.Maximum), 100);
});

test("the slider has whole-billion jumps and a final 8.3 billion mark", () => {
  assert.deepEqual(populationMarks(), [
    0, 1_000_000_000, 2_000_000_000, 3_000_000_000,
    4_000_000_000, 5_000_000_000, 6_000_000_000, 7_000_000_000,
    8_000_000_000, 8_300_000_000,
  ]);
  assert.equal(PopulationScale.Step, 10_000_000);
});

test("equal high and low misses earn the same credit", () => {
  const answer = 3_000_000_000;
  assert.equal(scoreGuess(answer, answer), Scoring.PointsPerQuestion);
  assert.equal(maximumScore(5), 5_000);
  assert.equal(scoreGuess(0, PopulationScale.Maximum), 0);
  assert.equal(scoreGuess(answer + 100, answer), scoreGuess(answer - 100, answer));
  assert.equal(scoreGuess(2_000_000_000, answer), scoreGuess(4_000_000_000, answer));
});

test("a larger error never earns more points", () => {
  let last: number = Scoring.PointsPerQuestion;
  for (let guess = 0; guess <= PopulationScale.Maximum; guess += PopulationScale.Step) {
    const points = scoreGuess(guess, 0);
    assert.ok(Number.isInteger(points));
    assert.ok(points >= 0 && points <= last);
    last = points;
  }
});
