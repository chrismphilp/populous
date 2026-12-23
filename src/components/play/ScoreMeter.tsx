import { formatNumber } from "@/quiz/format";
import { maximumScore } from "@/quiz/rules";
import { IconName, PixelIcon } from "../shared/PixelIcon";
import type { ScaleStyle } from "./types";

type ScoreMeterProps = { score: number; count: number };

export function ScoreMeter({ score, count }: ScoreMeterProps) {
  const maximum = maximumScore(count);
  const trackStyle: ScaleStyle = { "--segments": count };

  return (
    <aside
      className="pointer-events-none absolute right-[clamp(42px,8vw,155px)] flex h-(--globe) w-[76px]
        flex-col items-center font-mono text-[15px] leading-[1.25] font-medium uppercase
        [paint-order:stroke_fill] [-webkit-text-stroke:3px_#edf2e5] small-meter:right-[1vw]
        small-meter:w-[54px] small-meter:text-[12px] small-meter:[&_svg]:size-[23px]"
    >
      <PixelIcon name={IconName.Trophy} size={30} />
      <span>{formatNumber(maximum)}</span>
      <div
        className="score-track relative my-2.5 w-[25px] flex-1 border-[3px] border-[#264f59]
          bg-[#d8e7db] small-meter:my-1.5 small-meter:w-[18px]"
        style={trackStyle}
        role="meter"
        aria-label="Score"
        aria-valuemin={0}
        aria-valuemax={maximum}
        aria-valuenow={score}
      >
        <div
          className="score-fill absolute bottom-0 w-full"
          style={{ height: `${(100 * score) / maximum}%` }}
        />
      </div>
      <strong className="mb-[5px] font-pixel text-[35px] leading-[.86] font-normal small-meter:text-[26px]">
        {formatNumber(score)}
      </strong>
      <span>Score</span>
    </aside>
  );
}
