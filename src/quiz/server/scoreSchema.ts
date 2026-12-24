import type { D1Database } from "@cloudflare/workers-types";
import { scoreLimit } from "../distribution";

const createScores = `CREATE TABLE IF NOT EXISTS daily_scores (
  day TEXT NOT NULL,
  entry TEXT NOT NULL,
  points INTEGER NOT NULL CHECK (points BETWEEN 0 AND ${scoreLimit}),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (day, entry)
) WITHOUT ROWID`;

const initialized = new WeakSet<D1Database>();

async function scoreColumns(db: D1Database) {
  const columns = await db.prepare("PRAGMA table_info(daily_scores)").all<{ name: string }>();
  return columns.results.map((column) => column.name);
}

async function addCreatedAt(db: D1Database) {
  // SQLite cannot add a CURRENT_TIMESTAMP default in place. D1 commits the
  // entire batch together, so a failed copy leaves the original table intact.
  try {
    await db.batch([
      db.prepare("ALTER TABLE daily_scores RENAME TO daily_scores_before_timestamps"),
      db.prepare(createScores),
      // Selecting all three original columns also prevents a second Worker
      // from replacing timestamps if it races the first one to upgrade.
      db.prepare(`INSERT INTO daily_scores (day, entry, points)
                  SELECT * FROM daily_scores_before_timestamps`),
      db.prepare("DROP TABLE daily_scores_before_timestamps"),
    ]);
  } catch (error) {
    const columns = await scoreColumns(db);
    if (!columns.includes("created_at")) throw error;
  }
}

export async function ensureScoreSchema(db: D1Database) {
  if (initialized.has(db)) return;
  const columns = await scoreColumns(db);
  if (columns.length === 0) {
    await db.prepare(createScores).run();
  } else if (!columns.includes("created_at")) {
    if (columns.join(",") !== "day,entry,points") throw new Error("Unexpected daily_scores columns");
    await addCreatedAt(db);
  }
  initialized.add(db);
}
