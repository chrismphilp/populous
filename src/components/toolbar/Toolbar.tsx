import { useRef } from "react";
import type { QuizDay } from "@/quiz/daily";
import { formatDay } from "@/quiz/format";
import type { DailyScore } from "@/quiz/history";
import { GamePhase } from "@/quiz/model";
import { IconName, PixelIcon } from "../shared/PixelIcon";
import { HelpDialog } from "./HelpDialog";
import { StatisticsDialog } from "./StatisticsDialog";
import { ThemeToggle } from "./ThemeToggle";

type ToolbarProps = {
  day: QuizDay;
  ready: boolean;
  muted: boolean;
  toggleSound: () => void;
  scores: readonly DailyScore[];
  available: boolean;
  phase: GamePhase;
};

export function Toolbar({
  day, ready, muted, toggleSound, scores, available, phase,
}: ToolbarProps) {
  const help = useRef<HTMLDialogElement>(null);
  const stats = useRef<HTMLDialogElement>(null);
  const showHelp = phase === GamePhase.Landing;
  const showStats = phase === GamePhase.Landing || phase === GamePhase.Summary;
  let speaker = IconName.Sound;
  if (muted) speaker = IconName.Mute;

  return (
    <header
      className="toolbar pointer-events-none absolute inset-x-[clamp(18px,3.2vw,64px)]
        top-[clamp(18px,3.7svh,42px)] z-2 flex items-center justify-between small-toolbar:top-4 max-[961px]:top-4
        shallow:inset-x-[13px] max-[396px]:inset-x-[13px]"
    >
      <time
        dateTime={day}
        className="pointer-events-auto flex items-center gap-3 font-mono text-[clamp(15px,1.8svh,20px)]
          leading-none font-medium tracking-[-.03em] text-[#173c4c] small-toolbar:gap-2
          small-toolbar:text-[clamp(12px,3.6vw,14px)] small-toolbar:leading-none shallow:text-[13px]
          whitespace-nowrap max-[396px]:[&_svg]:hidden"
      >
        <PixelIcon name={IconName.Calendar} size={23} />
        {formatDay(day)}
      </time>
      <fieldset
        aria-label="Game controls"
        disabled={!ready}
        className="pointer-events-auto flex items-center gap-3 disabled:opacity-60
          max-[1381px]:gap-2 max-[396px]:gap-1 phone-landscape:gap-[3px]"
      >
        {showStats && (
          <button
            className="toolbar-button"
            onClick={() => stats.current?.showModal()}
            aria-label="Statistics"
            title="Streaks and past scores"
            aria-haspopup="dialog"
          >
            <PixelIcon name={IconName.Statistics} />
          </button>
        )}
        <button
          className="toolbar-button"
          onClick={toggleSound}
          aria-label="Sound"
          aria-pressed={!muted}
        >
          <PixelIcon name={speaker} />
        </button>
        <ThemeToggle />
        {showHelp && (
          <button
            className="toolbar-button"
            aria-label="How to play"
            aria-haspopup="dialog"
            onClick={() => help.current?.showModal()}
          >
            <PixelIcon name={IconName.Help} />
          </button>
        )}
      </fieldset>
      {showHelp && <HelpDialog ref={help} />}
      {showStats && <StatisticsDialog ref={stats} day={day} scores={scores} available={available} />}
    </header>
  );
}
