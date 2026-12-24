import assert from "node:assert/strict";
import test from "node:test";
import { getPlatformProxy } from "wrangler";
import type { D1Database } from "@cloudflare/workers-types";
import { scoreBand } from "../src/quiz/distribution";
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
