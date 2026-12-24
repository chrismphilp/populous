import assert from "node:assert/strict";
import test from "node:test";
import { getPlatformProxy } from "wrangler";
import type { D1Database } from "@cloudflare/workers-types";
import { scoreBand } from "../src/quiz/distribution";
import { compareScores } from "../src/quiz/server/scoreRepository";

test("score bands include both endpoints and put 250 on the right of the boundary", () => {
  assert.deepEqual([0, 249, 250, 4_999, 5_000].map(scoreBand), [0, 0, 1, 19, 19]);
});

test("local D1 counts daily keys once and ranks tied scores independently of their bars", async (t) => {
  const local = await getPlatformProxy<{ DAILY_SCORES: D1Database }>({
    remoteBindings: false, persist: false,
  });
  t.after(() => local.dispose());
  const db = local.env.DAILY_SCORES;
  const day = "2026-12-24";
  const yesterday = "2026-12-23";
  const compare = (points: number, entry?: string) =>
    compareScores(db, { day, points }, yesterday, entry);

  assert.equal((await compare(0)).players, 0);
  await compareScores(db, { day: yesterday, points: 500 }, yesterday, "previous");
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

  await compareScores(db, { day: "2026-12-25", points: 2500 }, day, "six");
  const remaining = await db.prepare("SELECT DISTINCT day FROM daily_scores ORDER BY day").all();
  assert.deepEqual(remaining.results, [{ day }, { day: "2026-12-25" }]);
});
