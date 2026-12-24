import type { RefObject } from "react";
import type { QuizDay } from "@/quiz/daily";
import { formatDay, formatNumber } from "@/quiz/format";
import { scoreHistory, type DailyScore } from "@/quiz/history";
import { maximumScore, QuizRules } from "@/quiz/rules";
import { IconName, PixelIcon } from "../shared/PixelIcon";

type StatisticsDialogProps = {
  ref: RefObject<HTMLDialogElement | null>;
  day: QuizDay;
  scores: readonly DailyScore[];
  available: boolean;
};

export function StatisticsDialog({ ref, day, scores, available }: StatisticsDialogProps) {
  const { days, average, current, longest } = scoreHistory(scores, day);
  let averageScore = "—";
  if (average !== null) averageScore = formatNumber(average);
  const maximum = formatNumber(maximumScore(QuizRules.QuestionsPerDay));

  return (
    <dialog
      ref={ref}
      aria-labelledby="statistics"
      className="pointer-events-auto m-auto w-[min(450px,92vw)] bg-transparent font-sans
        text-ink backdrop:bg-[#163a48a3]"
      onClick={(event) => {
        if (event.target === event.currentTarget) ref.current?.close();
      }}
    >
      <div className="panel flex max-h-[inherit] flex-col p-7 small-toolbar:p-5 shallow:py-3">
        <form method="dialog">
          <button
            className="absolute top-4 right-4 grid size-[42px] place-items-center hover:text-ochre"
            aria-label="Close statistics"
          >
            <PixelIcon name={IconName.Close} />
          </button>
        </form>
        <h2 id="statistics" className="font-pixel text-[42px] leading-none">Statistics</h2>
        <dl className="my-5 grid grid-cols-3 divide-x-2 divide-line border-y-2 border-line py-3
          text-center shallow:my-2 shallow:py-1">
          {[
            { label: "Average score", value: averageScore },
            { label: "Current streak", value: current },
            { label: "Best streak", value: longest },
          ].map(({ label, value }) => (
            <div key={label} className="flex flex-col-reverse justify-end px-1">
              <dt className="text-sm leading-tight font-medium text-balance">{label}</dt>
              <dd className="font-pixel text-[38px] leading-none text-ochre">{value}</dd>
            </div>
          ))}
        </dl>
        <h3 className="mb-2 font-pixel text-[30px] leading-none">Past scores</h3>
        {days.length === 0 && <p className="text-sm">Finish your first quiz to start a streak.</p>}
        <ol className="max-h-[34svh] divide-y divide-line overflow-y-auto font-mono text-sm small-field:text-xs">
          {days.map((score) => (
            <li key={score.day} className="flex justify-between gap-2 py-2">
              <span>{formatDay(score.day)}</span>
              <span><strong className="text-teal">{formatNumber(score.points)}</strong> / {maximum}</span>
            </li>
          ))}
        </ol>
        {!available && (
          <p className="mt-4 text-sm leading-normal text-muted shallow:mt-1.5">
            Browser storage is unavailable. New scores will only last until you close or refresh this page.
          </p>
        )}
      </div>
    </dialog>
  );
}
