import type { D1Database } from "@cloudflare/workers-types";
import schedule from "../../../data/score-benchmarks.json" with { type: "json" };
import type { QuizDay } from "../daily";
import { bandSize, scoreBand, ScoreBands, type ScoreDistribution } from "../distribution";
import type { DailyScore } from "../history";
import { ensureScoreSchema } from "./scoreSchema";

type ScoreGroup = { band: number; players: number; total: number; higher: number };

const benchmarks: Partial<Record<QuizDay, readonly number[]>> = schedule;

function distribution(groups: ScoreGroup[], score: DailyScore): ScoreDistribution {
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

  // Keep player statistics independent of the daily benchmark.
  const submissions = { counts, players, rank, average: Math.round(total / Math.max(players, 1)) };
  const samples = benchmarks[score.day];
  if (!samples) return submissions;

  const size = players + samples.length;
  const combined = [...counts];
  for (const points of samples) {
    combined[scoreBand(points)]++;
    total += points;
    if (points > score.points) rank++;
  }

  return {
    ...submissions,
    benchmark: {
      counts: combined,
      size,
      rank,
      average: Math.round(total / size),
    },
  };
}

export async function compareScores(db: D1Database, score: DailyScore, entry?: string) {
  await ensureScoreSchema(db);
  const statements = [];
  if (entry) {
    statements.push(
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
  return distribution(batch[batch.length - 1].results, score);
}
