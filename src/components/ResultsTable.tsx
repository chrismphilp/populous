import { formatCompact, formatGuess, formatNumber } from "@/quiz/format";
import type { RoundResult } from "@/quiz/model";

type ResultsTableProps = { results: readonly RoundResult[] };

export function ResultsTable({ results }: ResultsTableProps) {
  return (
    <table className="results w-full border-collapse text-right">
      <thead className="text-muted">
        <tr>
          <th>Topic</th>
          <th>Guess</th>
          <th>Answer</th>
          <th>Points</th>
        </tr>
      </thead>
      <tbody>
        {results.map(({ question, guess, points }) => (
          <tr className="border-t-2 border-line" key={question.key}>
            <th scope="row">
              <a
                className="flex min-h-6 items-center hover:underline"
                href={question.source.url}
                target="_blank"
                rel="noreferrer"
                title={question.question}
              >
                {question.label}&nbsp;↗
              </a>
            </th>
            <td title={formatGuess(guess, formatNumber)}>{formatGuess(guess)}</td>
            <td className="text-teal" title={formatNumber(question.answer)}>
              {formatCompact(question.answer)}
            </td>
            <td className="text-ochre">{formatNumber(points)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
