import type { RefObject } from "react";
import { formatNumber, formatPopulation } from "@/quiz/format";
import { PopulationScale, Scoring } from "@/quiz/rules";
import { sources } from "@/quiz/sources";
import { IconName, PixelIcon } from "../shared/PixelIcon";
import styles from "./HelpDialog.module.css";

type HelpDialogProps = { ref: RefObject<HTMLDialogElement | null> };

export function HelpDialog({ ref }: HelpDialogProps) {
  const step = formatPopulation(PopulationScale.Step);
  const limit = formatPopulation(PopulationScale.Maximum);
  const points = formatNumber(Scoring.PointsPerQuestion);

  return (
    <dialog
      className={styles.dialog}
      ref={ref}
      aria-labelledby="instructions"
      onClick={(event) => {
        if (event.target === event.currentTarget) ref.current?.close();
      }}
    >
      <div className={`panel ${styles.content}`}>
        <form method="dialog">
          <button aria-label="Close instructions"><PixelIcon name={IconName.Close} /></button>
        </form>
        <h2 id="instructions">How to play</h2>
        <ol>
          <li>Guess the worldwide count for the year in each question.</li>
          <li>{`Drag in steps of ${step}, or tap the number to enter an exact count.`}</li>
          <li>{`Lock in your guess to see the published estimate. The closer you get, the more you earn, up to ${points} points per question.`}</li>
        </ol>
        <p>
          A full globe represents {limit} people, the rounded{" "}
          <a href={sources.worldPopulation.url} target="_blank" rel="noreferrer">
            UN world population projection for 2026
          </a>.
        </p>
        <p>New questions at midnight UTC. Plays are not saved.</p>
      </div>
    </dialog>
  );
}
