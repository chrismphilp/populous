import type { FormEvent } from "react";
import type { RoundState } from "@/quiz/model";
import { PopulationScale } from "@/quiz/rules";
import { totalPoints, validEntry } from "@/quiz/state";
import { Globe } from "../scene/Globe";
import { GameButton } from "../shared/GameButton";
import { IconName, PixelIcon } from "../shared/PixelIcon";
import { Feedback } from "./Feedback";
import { GuessField } from "./GuessField";
import { PopulationSlider } from "./PopulationSlider";
import { QuestionBanner } from "./QuestionBanner";
import { roundControl, type RoundControl } from "./roundControl";
import { ScoreMeter } from "./ScoreMeter";
import type { EditGuess } from "./types";
import styles from "./PlayScreen.module.css";

type PlayScreenProps = {
  state: RoundState;
  onEdit: EditGuess;
  onContinue: (control: RoundControl) => void;
};

export function PlayScreen({ state, onEdit, onContinue }: PlayScreenProps) {
  const { questions, index, entry, results } = state;
  const control = roundControl(state);
  const result = results[index];
  const guess = Math.min(Number(entry), PopulationScale.Maximum);

  function submit(event: FormEvent) {
    event.preventDefault();
    onContinue(control);
  }

  return (
    <section className={styles.play}>
      <QuestionBanner
        number={index + 1}
        count={questions.length}
        prompt={questions[index].prompt}
      />
      <div className={styles.scene}>
        <Globe phase={state.phase} people={result?.question.answer ?? guess} />
        <ScoreMeter score={totalPoints(results)} count={questions.length} />
      </div>
      <form className={styles.controls} onSubmit={submit}>
        <div className={`panel ${styles.dashboard}`}>
          {!result && (
            <>
              <GuessField entry={entry} onEdit={onEdit} />
              <PopulationSlider value={guess} onEdit={onEdit} />
            </>
          )}
          {result && <Feedback result={result} />}
        </div>
        <GameButton type="submit" disabled={!validEntry(entry)}>
          {control.label}
          <PixelIcon name={IconName.Arrow} />
        </GameButton>
      </form>
    </section>
  );
}
