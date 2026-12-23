import { formatNumber, formatCompact, formatGuess } from "@/quiz/format";
import { populationPercent } from "@/quiz/rules";
import type { RoundResult } from "@/quiz/model";
import { QuestionFact } from "../shared/QuestionFact";

type FeedbackProps = { result: RoundResult };

function describeDifference(guess: number | null, answer: number) {
  if (guess === null) return "No guess";
  const difference = formatCompact(Math.abs(guess - answer));
  if (guess === answer) return "Exactly right!";
  if (guess > answer) return `${difference} too high`;
  return `${difference} too low`;
}

export function Feedback({ result }: FeedbackProps) {
  const { question, guess, points } = result;
  return (
    <div
      className="font-mono text-[14px] leading-none font-medium text-muted
        small-field:text-[clamp(12px,3.25vw,14px)] short:text-xs short:leading-none"
      role="status"
    >
      <div className="answer-comparison grid grid-cols-3 text-center">
        <p>
          {result.timedOut && "Time’s up"}
          {!result.timedOut && "Your guess"}
          <strong className="text-ochre" title={formatGuess(guess, formatNumber)}>
            {formatGuess(guess)}
          </strong>
        </p>
        <p>
          Answer
          <strong className="text-teal" title={formatNumber(question.answer)}>
            {formatCompact(question.answer)}
          </strong>
        </p>
        <p>
          Points<strong className="text-ink">+{formatNumber(points)}</strong>
        </p>
      </div>
      <div
        className="answer-scale relative mx-3 my-[11px] h-2 bg-[#9fbfb7] shadow-[0_2px_#dae6da]
          phone-landscape:my-[9px]"
        aria-hidden="true"
      >
        {guess !== null && (
          <span className="h-[19px] bg-gold" style={{ left: `${populationPercent(guess)}%` }} />
        )}
        <span className="h-[26px] bg-teal" style={{ left: `${populationPercent(question.answer)}%` }} />
      </div>
      <div className="flex justify-between gap-2 px-[7px]">
        <span className="shrink-0">{describeDifference(guess, question.answer)}</span>
        <a
          className="flex min-w-0 gap-1 hover:text-teal"
          href={question.source.url}
          title={question.source.publisher}
          target="_blank"
          rel="noreferrer"
        >
          <span className="truncate underline underline-offset-[.2em]">{question.source.publisher}</span>
          ↗
        </a>
      </div>
      <div className="mt-1.5 border-t-2 border-line pt-1">
        <QuestionFact question={question} />
      </div>
    </div>
  );
}
