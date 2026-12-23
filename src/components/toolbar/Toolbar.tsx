import { useRef } from "react";
import type { UtcDay } from "@/quiz/daily";
import { formatDay } from "@/quiz/format";
import { IconName, PixelIcon } from "../shared/PixelIcon";
import { HelpDialog } from "./HelpDialog";
import styles from "./Toolbar.module.css";

type ToolbarProps = {
  day: UtcDay;
  muted: boolean;
  toggleSound: () => void;
};

export function Toolbar({ day, muted, toggleSound }: ToolbarProps) {
  const help = useRef<HTMLDialogElement>(null);
  let speaker = IconName.Sound;
  if (muted) speaker = IconName.Mute;

  return (
    <header className={styles.toolbar}>
      <time dateTime={day}>
        <PixelIcon name={IconName.Calendar} size={23} />
        {formatDay(day)}
      </time>
      <div className={styles.actions}>
        <button
          className={styles.control}
          onClick={toggleSound}
          aria-label="Sound"
          aria-pressed={!muted}
        >
          <PixelIcon name={speaker} />
        </button>
        <button
          className={styles.control}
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
