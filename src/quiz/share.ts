import site from "../../package.json" with { type: "json" };
import type { QuizDay } from "./daily";
import { formatDay, formatNumber } from "./format";
import type { RoundResult } from "./model";
import { maximumScore, Scoring } from "./rules";
import { totalPoints } from "./state";

function roundSquare({ guess, points }: RoundResult) {
  if (guess === null) return "⬜";
  const fraction = points / Scoring.PointsPerQuestion;
  if (fraction >= 0.9) return "🟩";
  if (fraction >= 0.7) return "🟨";
  if (fraction >= 0.4) return "🟧";
  return "🟥";
}

export function formatShareText(day: QuizDay, results: readonly RoundResult[]) {
  const score = formatNumber(totalPoints(results));
  const maximum = formatNumber(maximumScore(results.length));
  return [
    `🌍 Populous · ${formatDay(day)}`,
    results.map(roundSquare).join(""),
    `${score} / ${maximum} points`,
    site.homepage,
  ].join("\n");
}
