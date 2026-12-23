import { TurnTime } from "@/quiz/rules";
import { useRoundTimer } from "@/quiz/useCountdown";
import { IconName, PixelIcon } from "../shared/PixelIcon";

type RoundTimerProps = { deadline: number; onExpire: () => void };

export function RoundTimer({ deadline, onExpire }: RoundTimerProps) {
  const seconds = useRoundTimer(deadline, onExpire);
  const fraction = seconds / TurnTime.SecondsPerGuess;

  return (
    <div
      className="group flex items-center gap-2 font-mono text-[18px] leading-none font-semibold
        data-[urgent=true]:text-[#903921] short:text-[16px]"
      role="timer"
      aria-label="Time remaining"
      data-urgent={seconds <= TurnTime.WarningSeconds}
    >
      <PixelIcon name={IconName.Clock} size={18} />
      0:{String(seconds).padStart(2, "0")}
      <div className="ml-1 h-3 w-[clamp(108px,14vw,180px)] border-2 border-ink bg-panel" aria-hidden="true">
        <div
          className="h-full origin-left bg-teal shadow-[inset_0_2px_#ffffff50]
            transition-transform duration-200 group-data-[urgent=true]:bg-[#b44c33]"
          style={{ transform: `scaleX(${fraction})` }}
        />
      </div>
    </div>
  );
}
