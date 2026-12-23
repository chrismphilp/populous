import { useRef } from "react";
import type { QuizDay } from "@/quiz/daily";
import { formatDay } from "@/quiz/format";
import { IconName, PixelIcon } from "../shared/PixelIcon";
import { HelpDialog } from "./HelpDialog";

type ToolbarProps = {
  day: QuizDay;
  muted: boolean;
  toggleSound: () => void;
};

export function Toolbar({ day, muted, toggleSound }: ToolbarProps) {
  const help = useRef<HTMLDialogElement>(null);
  let speaker = IconName.Sound;
  if (muted) speaker = IconName.Mute;

  return (
    <header
      className="pointer-events-none absolute inset-x-[clamp(18px,3.2vw,64px)]
        top-[clamp(18px,3.7svh,42px)] z-2 flex items-center justify-between small-toolbar:top-4
        shallow:inset-x-[13px]"
    >
      <time
        dateTime={day}
        className="pointer-events-auto flex items-center gap-3 font-mono text-[clamp(15px,1.8svh,20px)]
          leading-none font-medium tracking-[-.03em] text-[#173c4c] small-toolbar:gap-2
          small-toolbar:text-sm small-toolbar:leading-none shallow:text-[13px]"
      >
        <PixelIcon name={IconName.Calendar} size={23} />
        {formatDay(day)}
      </time>
      <div className="pointer-events-auto flex items-center gap-3 small-toolbar:gap-2">
        <button
          className="toolbar-button"
          onClick={toggleSound}
          aria-label="Sound"
          aria-pressed={!muted}
        >
          <PixelIcon name={speaker} />
        </button>
        <button
          className="toolbar-button"
          aria-label="How to play"
          onClick={() => help.current?.showModal()}
        >
          <PixelIcon name={IconName.Help} />
        </button>
      </div>
      <HelpDialog ref={help} />
    </header>
  );
}
