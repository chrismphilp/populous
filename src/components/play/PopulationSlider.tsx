import { formatCompact, formatNumber } from "@/quiz/format";
import { populationMarks, populationPercent, PopulationScale } from "@/quiz/rules";
import type { EditGuess, ScaleStyle } from "./types";
import styles from "./PopulationSlider.module.css";

type PopulationSliderProps = {
  value: number;
  onEdit: EditGuess;
};

const marks = populationMarks();
const trackStyle: ScaleStyle = {
  "--segments": PopulationScale.Maximum / PopulationScale.TickInterval,
};

export function PopulationSlider({ value, onEdit }: PopulationSliderProps) {
  const position = `${populationPercent(value)}%`;

  return (
    <div className={styles.slider}>
      <div className={styles.track} style={trackStyle}>
        <div className={styles.fill} style={{ width: position }} />
        {marks.map((mark) => (
          <button
            type="button"
            key={mark}
            className={styles.tick}
            style={{ left: `${populationPercent(mark)}%` }}
            onClick={() => onEdit(String(mark))}
            aria-label={`Set guess to ${formatNumber(mark)}`}
          >
            {formatCompact(mark)}
          </button>
        ))}
        <div className={styles.thumb} style={{ left: position }} />
      </div>
      <input
        type="range"
        min={PopulationScale.Minimum}
        max={PopulationScale.Maximum}
        step={PopulationScale.Step}
        value={value}
        aria-label="Population"
        aria-valuetext={`${formatNumber(value)} people`}
        onChange={(event) => onEdit(event.target.value)}
      />
    </div>
  );
}
