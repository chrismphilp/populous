import { formatCompact, formatNumber } from "@/quiz/format";
import { populationMarks, populationPercent, PopulationScale } from "@/quiz/rules";
import type { EditGuess, ScaleStyle } from "./types";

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
    <div className="slider relative mb-2 h-[66px] select-none">
      <div
        className="slider-track pointer-events-none absolute top-[17px] h-3.5 bg-[#214957]"
        style={trackStyle}
      >
        <div
          className="h-full bg-gold shadow-[inset_0_3px_#fae49e,inset_0_-3px_#bd8743]"
          style={{ width: position }}
        />
        {marks.map((mark) => (
          <button
            type="button"
            key={mark}
            className="slider-tick pointer-events-auto absolute top-[21px] z-2 py-2 font-mono
              text-[clamp(13px,1.7svh,17px)] leading-none font-medium hover:text-ochre
              max-[521px]:text-[clamp(10px,3.1vw,13px)] max-[521px]:tracking-[-.055em]
              shallow:max-[701px]:text-[11px]"
            style={{ left: `${populationPercent(mark)}%` }}
            onClick={() => onEdit(String(mark))}
            aria-label={`Set guess to ${formatNumber(mark)}`}
          >
            {formatCompact(mark)}
          </button>
        ))}
        <div
          className="slider-thumb absolute top-1/2 z-3 size-(--thumb) -translate-1/2 border-[3px]
            border-[#264f59] bg-[#edc35b]"
          style={{ left: position }}
        />
      </div>
      <input
        type="range"
        className="absolute inset-0 size-full cursor-grab touch-pan-y appearance-none opacity-0
          active:cursor-grabbing"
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
