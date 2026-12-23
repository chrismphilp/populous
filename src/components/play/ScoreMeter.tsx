import { formatNumber } from "@/quiz/format";
import { maximumScore } from "@/quiz/rules";
import { IconName, PixelIcon } from "../shared/PixelIcon";
import type { ScaleStyle } from "./types";
import styles from "./ScoreMeter.module.css";

type ScoreMeterProps = { score: number; count: number };

export function ScoreMeter({ score, count }: ScoreMeterProps) {
  const maximum = maximumScore(count);
  const trackStyle: ScaleStyle = { "--segments": count };

  return (
    <aside className={styles.meter}>
      <PixelIcon name={IconName.Trophy} size={30} />
      <span>{formatNumber(maximum)}</span>
      <div
        className={styles.track}
        style={trackStyle}
        role="meter"
        aria-label="Score"
        aria-valuemin={0}
        aria-valuemax={maximum}
        aria-valuenow={score}
      >
        <div className={styles.fill} style={{ height: `${100 * score / maximum}%` }} />
      </div>
      <strong>{formatNumber(score)}</strong>
      <span>Score</span>
    </aside>
  );
}
