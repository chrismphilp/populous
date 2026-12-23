import { formatNumber, formatCompact } from "@/quiz/format";
import { populationPercent } from "@/quiz/rules";
import type { RoundResult } from "@/quiz/model";
import styles from "./Feedback.module.css";

type FeedbackProps = { result: RoundResult };

function describeDifference(guess: number, answer: number) {
  const difference = formatCompact(Math.abs(guess - answer));
  if (guess === answer) return "Exactly right!";
  if (guess > answer) return `${difference} too high`;
  return `${difference} too low`;
}

export function Feedback({ result }: FeedbackProps) {
  const { question, guess, points } = result;
  return (
    <div className={styles.feedback} role="status">
      <div className={styles.comparison}>
        <p>Your guess<strong title={formatNumber(guess)}>{formatCompact(guess)}</strong></p>
        <p>Answer<strong>{formatCompact(question.answer)}</strong></p>
        <p>Points<strong>+{formatNumber(points)}</strong></p>
      </div>
      <div className={styles.scale} aria-hidden="true">
        <span style={{ left: `${populationPercent(guess)}%` }} />
        <span style={{ left: `${populationPercent(question.answer)}%` }} />
      </div>
      <div className={styles.notes}>
        <span>{describeDifference(guess, question.answer)}</span>
        <a href={question.source.url} target="_blank" rel="noreferrer">
          {question.source.publisher} ↗
        </a>
      </div>
    </div>
  );
}
