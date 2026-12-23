import { ActionType, GamePhase, type RoundState } from "@/quiz/model";
import { GameSound } from "@/quiz/sounds";
import { allQuestionsAnswered } from "@/quiz/state";

enum RoundButton {
  LockIn = "Lock In",
  NextQuestion = "Next Question",
  ShowResults = "Show Results",
}

export type RoundControl = {
  label: RoundButton;
  sound: GameSound;
  action: ActionType.Submit | ActionType.Next | ActionType.Timeout;
};

export function roundControl(state: RoundState): RoundControl {
  if (state.phase === GamePhase.Guess) {
    return { label: RoundButton.LockIn, sound: GameSound.Reveal, action: ActionType.Submit };
  }

  if (allQuestionsAnswered(state)) {
    return { label: RoundButton.ShowResults, sound: GameSound.Finish, action: ActionType.Next };
  }

  return { label: RoundButton.NextQuestion, sound: GameSound.Next, action: ActionType.Next };
}
