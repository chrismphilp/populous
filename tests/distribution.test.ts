import assert from "node:assert/strict";
import test from "node:test";
import { getPlatformProxy } from "wrangler";
import type { D1Database } from "@cloudflare/workers-types";
import schedule from "../data/simulated-scores.json" with { type: "json" };
import { quizDay } from "../src/quiz/daily";
import { scoreBand, ScoreBands, scoreLimit } from "../src/quiz/distribution";
import { compareScores } from "../src/quiz/server/scoreRepository";

test("score bands include both endpoints and put 250 on the right of the boundary", () => {
  assert.deepEqual([0, 249, 250, 4_999, 5_000].map(scoreBand), [0, 0, 1, 19, 19]);
});

test("D1 retains each day's scores, counts keys once and ranks ties independently of the bars", async (t) => {
  const local = await getPlatformProxy<{ DAILY_SCORES: D1Database }>({
    remoteBindings: false, persist: false,
  });
  t.after(() => local.dispose());
  const db = local.env.DAILY_SCORES;
  const day = "2026-12-24";
  const previousScore = { day: "2026-12-23", points: 500 } as const;
  const compare = (points: number, entry?: string) => compareScores(db, { day, points }, entry);

  assert.equal((await compare(0)).players, 0);
  await compareScores(db, previousScore, "previous");
  const first = await compare(0, "one");
  assert.equal(first.players, 1);
  assert.equal(first.average, 0);
  await Promise.all([compare(3333, "two"), compare(3333, "two")]);
  await compare(3333, "three");
  await compare(3334, "four");
  await compare(5000, "five");
  await compare(5000, "one");

  const scores = await compare(3333);
  assert.equal(scores.players, 5);
  assert.equal(scores.rank, 3);
  assert.equal(scores.average, 3000);
  assert.equal(scores.counts.length, 20);
  assert.equal(scores.counts[0], 1);
  assert.equal(scores.counts[13], 3);
  assert.equal(scores.counts[19], 1);
  assert.equal((await compare(3334)).rank, 2);
  assert.equal((await compare(5000)).rank, 1);

  const later = await compareScores(db, { day: "2027-01-01", points: 2500 }, "six");
  assert.equal(later.players, 1);
  const historical = await compareScores(db, previousScore);
  assert.equal(historical.players, 1);
  assert.equal(historical.average, 500);
  assert.deepEqual(await compare(3333), scores);
});

test("only the ten London quizzes from Boxing Day have 5–10 simulated scores", () => {
  const days = Array.from({ length: 10 }, (_, offset) => quizDay(new Date(Date.UTC(2026, 11, 26 + offset))));
  assert.deepEqual(Object.keys(schedule).sort(), days);
  const sizes = Object.values(schedule).map((samples) => samples.length);
  assert.equal(Math.min(...sizes), 5);
  assert.equal(Math.max(...sizes), 10);
  for (const points of Object.values(schedule).flat()) {
    assert.ok(Number.isInteger(points) && points >= 1_000 && points <= scoreLimit);
  }
});

test("simulated scores affect daily bars, ties and averages without creating D1 submissions", async (t) => {
  const local = await getPlatformProxy<{ DAILY_SCORES: D1Database }>({
    remoteBindings: false, persist: false,
  });
  t.after(() => local.dispose());
  const db = local.env.DAILY_SCORES;
  for (const day of ["2026-12-25", "2027-01-05"] as const) {
    const outside = await compareScores(db, { day, points: 0 });
    assert.equal(outside.withSimulation, undefined);
    assert.equal(outside.players, 0);
  }

  for (const [date, samples] of Object.entries(schedule)) {
    const day = quizDay(new Date(date));
    const score = { day, points: samples[0] };
    await compareScores(db, { day, points: 0 }, "zero");
    const result = await compareScores(db, score, "tie");
    assert.equal(result.players, 2);
    assert.equal(result.rank, 1);
    assert.equal(result.average, Math.round(score.points / 2));
    assert.equal(result.counts.reduce((sum, n) => sum + n, 0), 2);

    const totals = [...samples, 0, score.points];
    const counts = Array<number>(ScoreBands.Count).fill(0);
    for (const points of totals) counts[scoreBand(points)]++;
    assert.deepEqual(result.withSimulation, {
      counts,
      simulatedCount: samples.length,
      rank: 1 + totals.filter((points) => points > score.points).length,
      average: Math.round(totals.reduce((sum, n) => sum + n, 0) / totals.length),
    }, day);
    assert.deepEqual(await compareScores(db, score, "tie"), result);
    assert.deepEqual(await compareScores(db, score), result);
  }

  const rows = await db.prepare("SELECT COUNT(*) AS count FROM daily_scores").first("count");
  assert.equal(rows, 2 * Object.keys(schedule).length);
});
