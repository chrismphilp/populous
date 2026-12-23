import { useEffect, useRef } from "react";
import type { UtcDay } from "@/quiz/daily";
import { formatNumber } from "@/quiz/format";
import type { RoundResult } from "@/quiz/model";
import { maximumScore } from "@/quiz/rules";
import { formatShareText } from "@/quiz/share";
import { totalPoints } from "@/quiz/state";
import { ResultsTable } from "./ResultsTable";
import { ShareResults } from "./ShareResults";
import { IconName, PixelIcon } from "./shared/PixelIcon";
import { GameButton } from "./shared/GameButton";
import { QuestionFact } from "./shared/QuestionFact";

type SummaryProps = {
  day: UtcDay;
  pending: boolean;
  results: readonly RoundResult[];
  onReplay: () => void;
  onHome: () => void;
};

export function Summary({ day, results, pending, onReplay, onHome }: SummaryProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  const last = results[results.length - 1];

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <section className="summary text-center">
      <div className="panel summary-panel">
        <PixelIcon name={IconName.Trophy} size={58} />
        <h1
          ref={heading}
          tabIndex={-1}
          className="font-pixel text-[clamp(38px,min(7svh,15vw),62px)] leading-none
            phone-landscape:text-[min(7.8svh,32px)]"
        >
          Daily Complete!
        </h1>
        <p
          className="mt-[7px] mb-7 font-mono text-[18px] font-medium text-muted small-results:mb-3.5
            small-results:text-[15px] tiny:mt-0.5 tiny:mb-1.5 phone-landscape:text-[min(3.6svh,15px)]"
        >
          <strong className="font-pixel text-[38px] leading-[.9] font-normal text-ochre phone-landscape:text-[min(8svh,38px)]">
            {formatNumber(totalPoints(results))}
          </strong>
          {" / "}
          {formatNumber(maximumScore(results.length))} points
        </p>
        <ResultsTable results={results} />
        <div className="border-t-2 border-line pt-4 low-results:pt-2">
          <QuestionFact question={last.question} />
        </div>
      </div>
      <div className="summary-actions">
        <ShareResults text={formatShareText(day, results)} />
        <GameButton data-secondary onClick={onReplay} disabled={pending} aria-busy={pending}>
          <PixelIcon name={IconName.Play} /> Play Again
        </GameButton>
      </div>
      <button
        className="mx-auto mt-[18px] block px-3 py-1.5 font-mono text-[15px] font-medium underline
          underline-offset-4 hover:text-ochre low-results:mt-2.5 phone-landscape:mt-[22px]
          phone-landscape:self-start"
        onClick={onHome}
        disabled={pending}
      >
        Back to home
      </button>
    </section>
  );
}
