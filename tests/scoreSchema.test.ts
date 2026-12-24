import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import type { D1Database } from "@cloudflare/workers-types";
import { getPlatformProxy } from "wrangler";
import { compareScores } from "../src/quiz/server/scoreRepository";

async function localDatabase(t: TestContext) {
  const local = await getPlatformProxy<{ DAILY_SCORES: D1Database }>({
    remoteBindings: false, persist: false,
  });
  t.after(() => local.dispose());
  return local.env.DAILY_SCORES;
}

const score = { day: "2026-12-24", points: 3125 } as const;
const originalTable = `CREATE TABLE daily_scores (
  day TEXT NOT NULL,
  entry TEXT NOT NULL,
  points INTEGER NOT NULL CHECK (points BETWEEN 0 AND 5000),
  PRIMARY KEY (day, entry)
) WITHOUT ROWID`;

test("D1 timestamps the first submission in UTC and retries leave it untouched", async (t) => {
  const db = await localDatabase(t);
  const before = await db.prepare("SELECT CURRENT_TIMESTAMP AS stamp").first<string>("stamp");
  await compareScores(db, score, "first");
  const row = await db.prepare("SELECT created_at, CURRENT_TIMESTAMP AS stamp FROM daily_scores")
    .first<{ created_at: string; stamp: string }>();
  assert.ok(row && before);
  assert.ok(before <= row.created_at && row.created_at <= row.stamp);

  // Make a rewritten timestamp detectable even when the retry happens in the same second.
  const earlier = "2026-12-24 00:00:00";
  await db.prepare("UPDATE daily_scores SET created_at = ?").bind(earlier).run();
  await compareScores(db, { ...score, points: 4000 }, "first");
  const saved = await db.prepare("SELECT points, created_at FROM daily_scores").all();
  assert.deepEqual(saved.results, [{ points: score.points, created_at: earlier }]);
});

test("concurrent requests upgrade the original table without losing past scores", async (t) => {
  const db = await localDatabase(t);
  await db.batch([
    db.prepare(originalTable),
    db.prepare("INSERT INTO daily_scores VALUES ('2026-12-23', 'old', 0), ('2026-12-24', 'one', 5000)"),
  ]);
  await Promise.all([compareScores(db, score, "two"), compareScores(db, score, "one")]);
  const columns = await db.prepare("PRAGMA table_info(daily_scores)").all();
  const createdAt = columns.results.find((column) => column.name === "created_at");
  assert.equal(createdAt?.type, "TEXT");
  assert.equal(createdAt?.notnull, 1);
  assert.equal(createdAt?.dflt_value, "CURRENT_TIMESTAMP");

  const saved = await db.prepare(`
    SELECT day, entry, points FROM daily_scores
    WHERE datetime(created_at) IS NOT NULL ORDER BY day, entry
  `).all();
  assert.deepEqual(saved.results, [
    { day: "2026-12-23", entry: "old", points: 0 },
    { day: score.day, entry: "one", points: 5000 },
    { day: score.day, entry: "two", points: score.points },
  ]);
  assert.equal((await compareScores(db, score)).players, 2);
});

test("a failed timestamp upgrade rolls back the whole table change", async (t) => {
  const db = await localDatabase(t);
  // An out-of-range legacy value forces the copy into the new table to fail.
  await db.batch([
    db.prepare("CREATE TABLE daily_scores (day TEXT, entry TEXT, points INTEGER)"),
    db.prepare("INSERT INTO daily_scores VALUES ('2026-12-23', 'old', 5001)"),
  ]);
  await assert.rejects(compareScores(db, score), /CHECK constraint failed/i);
  const saved = await db.prepare("SELECT * FROM daily_scores").all();
  assert.deepEqual(saved.results, [{ day: "2026-12-23", entry: "old", points: 5001 }]);
  await db.prepare("UPDATE daily_scores SET points = 5000").run();
  await compareScores(db, score);
  const migrated = await db.prepare("SELECT created_at FROM daily_scores").first("created_at");
  assert.ok(migrated);
});
