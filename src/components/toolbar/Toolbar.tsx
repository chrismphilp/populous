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
  onHome: () => void;
  toggleSound: () => void;
  scores: readonly DailyScore[];
  available: boolean;
  phase: GamePhase;
};

export function Toolbar({
  day, ready, muted, onHome, toggleSound, scores, available, phase,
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
      <button
        type="button"
        className="pointer-events-auto min-h-10 underline-offset-4 enabled:hover:underline"
        disabled={!ready || phase === GamePhase.Landing}
        onClick={onHome}
        title="Go home"
      >
        <span className="sr-only">Home, </span>
        <time
          dateTime={day}
          className="flex items-center gap-3 font-mono text-[clamp(15px,1.8svh,20px)]
            font-medium tracking-[-.03em] text-[#173c4c] small-toolbar:gap-2
            small-toolbar:text-[clamp(12px,3.6vw,14px)] shallow:text-[13px]
            whitespace-nowrap max-[396px]:[&_svg]:size-[18px] max-[320px]:gap-1"
        >
          <PixelIcon name={IconName.Calendar} size={23} />
          {formatDay(day)}
        </time>
      </button>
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
