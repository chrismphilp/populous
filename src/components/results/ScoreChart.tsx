import { ScoreBands, scoreBand, scoreLimit } from "@/quiz/distribution";
import { formatNumber } from "@/quiz/format";
import type { Comparison } from "@/quiz/useScoreComparison";
import { ScoreBars } from "./ScoreBars";

type ScoreChartProps = { points: number; comparison: Comparison };

export function ScoreChart({ points, comparison }: ScoreChartProps) {
  const { scores, retry } = comparison;
  const selected = scoreBand(points);
  const summary = scores?.benchmark ?? scores;
  const scoreCount = scores?.benchmark?.size ?? scores?.players ?? 0;
  const counts = summary?.counts ?? Array<number>(ScoreBands.Count).fill(0);
  let rankLabel = "Rank";
  if (scores?.benchmark) rankLabel = "Benchmark rank";

  return (
    <figure className="score-chart" aria-label="Daily score distribution">
      <figcaption aria-live="polite">
        {scores === undefined && <span>Comparing scores…</span>}
        {scores === null && (
          <span>
            Scores unavailable.{" "}
            <button className="underline underline-offset-2" onClick={retry}>Retry</button>
          </span>
        )}
        {summary && scoreCount === 0 && <span>No scores yet</span>}
        {summary && scoreCount === 1 && <span>First score for this quiz!</span>}
        {summary && scoreCount > 1 && (
          <>
            <span>
              {rankLabel} <strong>{formatNumber(summary.rank)}</strong> of {formatNumber(scoreCount)}
              <span className="max-[440px]:sr-only phone-landscape:sr-only"> scores</span>
            </span>
            <span>Average <strong>{formatNumber(summary.average)}</strong></span>
          </>
        )}
      </figcaption>
      <ScoreBars counts={counts} selected={selected} />
      <div className="score-axis" aria-hidden="true">
        <span>0</span>
        <span>{formatNumber(scoreLimit / 2)}</span>
        <span>{formatNumber(scoreLimit)}</span>
      </div>
    </figure>
  );
}
