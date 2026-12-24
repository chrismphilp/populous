import { ScoreBands, scoreBand, scoreLimit } from "@/quiz/distribution";
import { formatNumber } from "@/quiz/format";
import type { Comparison } from "@/quiz/useScoreComparison";
import { ScoreBars } from "./ScoreBars";

type ScoreChartProps = { points: number; comparison: Comparison };

export function ScoreChart({ points, comparison }: ScoreChartProps) {
  const { scores, retry } = comparison;
  const selected = scoreBand(points);
  const counts = scores?.counts ?? Array<number>(ScoreBands.Count).fill(0);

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
        {scores?.players === 0 && <span>No scores yet</span>}
        {scores?.players === 1 && <span>First score for this quiz!</span>}
        {scores && scores.players > 1 && (
          <>
            <span>
              Rank <strong>{formatNumber(scores.rank)}</strong> of {formatNumber(scores.players)}
              <span className="max-[440px]:sr-only phone-landscape:sr-only"> players</span>
            </span>
            <span>Average <strong>{formatNumber(scores.average)}</strong></span>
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
