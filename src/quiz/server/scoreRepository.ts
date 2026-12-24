import type { D1Database } from "@cloudflare/workers-types";
import { bandSize, ScoreBands, scoreLimit, type ScoreDistribution } from "../distribution";
import type { DailyScore } from "../history";

type ScoreGroup = { band: number; players: number; total: number; higher: number };

// Bootstrap the table on the first request, including a newly provisioned Worker.
const schema = `CREATE TABLE IF NOT EXISTS daily_scores (
  day TEXT NOT NULL,
  entry TEXT NOT NULL,
  points INTEGER NOT NULL CHECK (points BETWEEN 0 AND ${scoreLimit}),
  PRIMARY KEY (day, entry)
) WITHOUT ROWID`;

function distribution(groups: ScoreGroup[]): ScoreDistribution {
  const counts = Array<number>(ScoreBands.Count).fill(0);
  let players = 0;
  let rank = 1;
  let total = 0;
  for (const group of groups) {
    counts[group.band] = group.players;
    players += group.players;
    total += group.total;
    rank += group.higher;
  }
  return { counts, players, rank, average: Math.round(total / Math.max(players, 1)) };
}

export async function compareScores(
  db: D1Database, score: DailyScore, oldestDay: string, entry?: string,
) {
  const statements = [db.prepare(schema)];
  if (entry) {
    statements.push(
      db.prepare("DELETE FROM daily_scores WHERE day < ?").bind(oldestDay),
      db.prepare(`INSERT INTO daily_scores (day, entry, points) VALUES (?, ?, ?)
                  ON CONFLICT (day, entry) DO NOTHING`).bind(score.day, entry, score.points),
    );
  }
  // Count higher scores exactly so ties share a rank, even within the same bar.
  statements.push(db.prepare(`
    SELECT MIN(CAST(points / ? AS INTEGER), ?) AS band,
           COUNT(*) AS players, SUM(points) AS total, SUM(points > ?) AS higher
    FROM daily_scores WHERE day = ? GROUP BY band
  `).bind(bandSize, ScoreBands.Count - 1, score.points, score.day));

  const batch = await db.batch<ScoreGroup>(statements);
  return distribution(batch[batch.length - 1].results);
}
