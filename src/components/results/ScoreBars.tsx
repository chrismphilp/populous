import { bandSize, ScoreBands, scoreLimit } from "@/quiz/distribution";
import { formatNumber } from "@/quiz/format";

type ScoreBarsProps = { counts: readonly number[]; selected: number };

function describeBar(band: number, count: number) {
  const low = band * bandSize;
  let high = low + bandSize - 1;
  if (band === ScoreBands.Count - 1) high = scoreLimit;
  let players = "players";
  if (count === 1) players = "player";
  return `${formatNumber(low)}–${formatNumber(high)} points · ${formatNumber(count)} ${players}`;
}

export function ScoreBars({ counts, selected }: ScoreBarsProps) {
  const peak = Math.max(1, ...counts);
  return (
    <ol className="score-bars" aria-label="Players by score range">
      {counts.map((count, band) => {
        const description = describeBar(band, count);
        return (
          <li
            key={band}
            title={description}
            aria-current={band === selected}
            data-empty={count === 0}
            style={{ height: `${count / peak * 100}%` }}
          >
            <span className="sr-only">{description}</span>
            {band === selected && <span className="score-pointer">You</span>}
          </li>
        );
      })}
    </ol>
  );
}
