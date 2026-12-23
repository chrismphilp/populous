import { formatCompact, formatNumber } from "@/quiz/format";
import type { RoundResult } from "@/quiz/model";
import { maximumScore } from "@/quiz/rules";
import { totalPoints } from "@/quiz/state";
import { IconName, PixelIcon } from "./shared/PixelIcon";
import { GameButton } from "./shared/GameButton";
import styles from "./Summary.module.css";

type SummaryProps = {
  results: readonly RoundResult[];
  onReplay: () => void;
  onHome: () => void;
};

export function Summary({ results, onReplay, onHome }: SummaryProps) {
  return (
    <section className={styles.summary}>
      <div className={`panel ${styles.card}`}>
        <PixelIcon name={IconName.Trophy} size={58} />
        <h1>Daily Complete!</h1>
        <p className={styles.score}>
          <strong>{formatNumber(totalPoints(results))}</strong>
          {" / "}{formatNumber(maximumScore(results.length))} points
        </p>
        <table>
          <thead>
            <tr><th>Topic</th><th>Guess</th><th>Answer</th><th>Points</th></tr>
          </thead>
          <tbody>
            {results.map(({ question, guess, points }) => (
              <tr key={question.label}>
                <th>
                  <a href={question.source.url} target="_blank" rel="noreferrer" title={question.prompt}>
                    {question.label}&nbsp;↗
                  </a>
                </th>
                <td title={formatNumber(guess)}>{formatCompact(guess)}</td>
                <td>{formatCompact(question.answer)}</td>
                <td>{formatNumber(points)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <GameButton onClick={onReplay}>
        <PixelIcon name={IconName.Play} /> Play Again
      </GameButton>
      <button className={styles.home} onClick={onHome}>Back to home</button>
    </section>
  );
}
