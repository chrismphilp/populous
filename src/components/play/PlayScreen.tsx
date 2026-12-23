import type { FormEvent } from "react";
import { ActionType, type RoundState } from "@/quiz/model";
import { globePopulation, validEntry } from "@/quiz/state";
import { GameButton } from "../shared/GameButton";
import { IconName, PixelIcon } from "../shared/PixelIcon";
import { Feedback } from "./Feedback";
import { GuessField } from "./GuessField";
import { PopulationSlider } from "./PopulationSlider";
import { QuestionBanner } from "./QuestionBanner";
import { roundControl, type RoundControl } from "./roundControl";
import { RoundTimer } from "./RoundTimer";
import type { EditGuess } from "./types";

type PlayScreenProps = {
  state: RoundState;
  onEdit: EditGuess;
  onContinue: (control: RoundControl) => void;
};

export function PlayScreen({ state, onEdit, onContinue }: PlayScreenProps) {
  const { questions, index, entry, results } = state;
  const control = roundControl(state);
  const result = results[index];

  function submit(event: FormEvent) {
    event.preventDefault();
    onContinue(control);
  }

  return (
    <section className="round contents">
      <div className="round-heading grid justify-items-center">
        <QuestionBanner number={index + 1} count={questions.length} prompt={questions[index].question} />
        {!result && (
          <RoundTimer
            deadline={state.deadline}
            onExpire={() => onContinue({ ...control, action: ActionType.Timeout })}
          />
        )}
      </div>
      <form className="round-controls flex flex-col items-center" onSubmit={submit}>
        <div
          className="panel flex min-h-[168px] w-full grow flex-col justify-center px-[30px] py-3
            max-[701px]:px-3.5 max-[320px]:px-3 compact:min-h-40 compact:py-[11px] short:min-h-[150px]
            phone-landscape:min-h-[142px] phone-landscape:px-3 phone-landscape:py-2"
        >
          {!result && (
            <>
              <PopulationSlider value={globePopulation(state)} onEdit={onEdit} />
              <GuessField entry={entry} onEdit={onEdit} />
            </>
          )}
          {result && <Feedback result={result} />}
        </div>
        <GameButton type="submit" tabIndex={0} disabled={!result && !validEntry(entry)}>
          {control.label}
          <PixelIcon name={IconName.Arrow} />
        </GameButton>
      </form>
    </section>
  );
}
