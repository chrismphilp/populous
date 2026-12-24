import { useEffect, useRef } from "react";
import type { QuizDay } from "@/quiz/daily";
import { formatNumber } from "@/quiz/format";
import type { RoundResult } from "@/quiz/model";
import { maximumScore } from "@/quiz/rules";
import { formatShareText } from "@/quiz/share";
import { totalPoints } from "@/quiz/state";
import type { Comparison } from "@/quiz/useScoreComparison";
import { NextQuizCountdown } from "./NextQuizCountdown";
import { ScoreChart } from "./results/ScoreChart";
import { ResultsTable } from "./ResultsTable";
import { ShareResults } from "./ShareResults";
import { IconName, PixelIcon } from "./shared/PixelIcon";

type SummaryProps = {
  day: QuizDay;
  results: readonly RoundResult[];
  comparison: Comparison;
  onHome: () => void;
};

export function Summary({ day, results, comparison, onHome }: SummaryProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  const points = totalPoints(results);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <section className="summary text-center">
      <div className="panel summary-panel">
        <h1
          ref={heading}
          tabIndex={-1}
          className="flex items-center justify-center gap-3 font-pixel text-[clamp(32px,min(7svh,13vw),62px)]
            leading-none phone-landscape:text-[min(7.8svh,32px)]"
        >
          <PixelIcon name={IconName.Trophy} size={42} />
          Daily Complete!
        </h1>
        <p
          className="mt-[7px] font-mono text-[18px] font-medium text-muted
            small-results:text-[15px] tiny:mt-0.5 phone-landscape:text-[min(3.6svh,15px)]"
        >
          <strong className="font-pixel text-[38px] leading-[.9] font-normal text-ochre phone-landscape:text-[min(8svh,38px)]">
            {formatNumber(points)}
          </strong>
          {" / "}
          {formatNumber(maximumScore(results.length))} points
        </p>
        <ScoreChart points={points} comparison={comparison} />
        <ResultsTable results={results} />
      </div>
      <div className="summary-actions">
        <ShareResults text={formatShareText(day, results)} />
      </div>
      <footer
        className="mt-[18px] flex items-center justify-center gap-x-5 font-mono text-[15px] font-medium
          low-results:mt-2.5 max-[401px]:gap-x-3 max-[401px]:text-[13px] max-[320px]:flex-col
          phone-landscape:mt-0 phone-landscape:text-[13px]"
      >
        <NextQuizCountdown day={day} />
        <button
          className="py-1.5 underline underline-offset-4 hover:text-ochre"
          onClick={onHome}
        >
          Back to home
        </button>
      </footer>
    </section>
  );
}
