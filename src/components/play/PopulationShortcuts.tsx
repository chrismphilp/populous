import { useState, type KeyboardEvent } from "react";
import { formatCompact, formatNumber } from "@/quiz/format";
import { populationMarks, populationPercent } from "@/quiz/rules";
import type { EditGuess } from "./types";

type PopulationShortcutsProps = { onEdit: EditGuess };

const marks = populationMarks();

// Arrow keys move focus. Only activating a shortcut changes the guess.
function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  const { currentTarget, target, key } = event;
  if (!(target instanceof HTMLButtonElement)) return;

  const first = currentTarget.firstElementChild;
  const last = currentTarget.lastElementChild;
  const destinations: Record<string, Element | null> = {
    ArrowLeft: target.previousElementSibling ?? last,
    ArrowRight: target.nextElementSibling ?? first,
    Home: first,
    End: last,
  };
  const next = destinations[key];
  if (!(next instanceof HTMLButtonElement)) return;

  event.preventDefault();
  next.focus();
}

export function PopulationShortcuts({ onEdit }: PopulationShortcutsProps) {
  const [active, setActive] = useState(0);

  function tabIndex(mark: number) {
    if (mark === active) return 0;
    return -1;
  }

  return (
    <div
      role="toolbar"
      aria-label="Population shortcuts"
      className="absolute inset-x-0 top-[21px] h-8"
      onKeyDown={moveFocus}
    >
      {marks.map((mark) => (
        <button
          type="button"
          key={mark}
          className="slider-tick pointer-events-auto absolute top-0 z-2 py-2 font-mono
            text-[clamp(13px,1.7svh,17px)] leading-none font-medium hover:text-ochre
            max-[521px]:text-[clamp(10px,3.1vw,13px)] max-[521px]:tracking-[-.055em]
            phone-landscape:max-[701px]:text-[11px]"
          style={{ left: `${populationPercent(mark)}%` }}
          tabIndex={tabIndex(mark)}
          onFocus={() => setActive(mark)}
          onClick={() => onEdit(String(mark))}
          aria-label={`${formatCompact(mark)} – Set guess to ${formatNumber(mark)}`}
        >
          {formatCompact(mark)}
        </button>
      ))}
    </div>
  );
}
