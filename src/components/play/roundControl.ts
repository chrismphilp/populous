import { ActionType, GamePhase, type RoundState } from "@/quiz/model";
import { GameSound } from "@/quiz/sounds";

enum RoundButton {
  LockIn = "Lock In",
  NextQuestion = "Next Question",
  SeeResults = "See Results",
}

export type RoundControl = {
  label: RoundButton;
  sound: GameSound;
  action: ActionType.Submit | ActionType.Next;
};

export function roundControl(state: RoundState): RoundControl {
  if (state.phase === GamePhase.Guess) {
    return { label: RoundButton.LockIn, sound: GameSound.Reveal, action: ActionType.Submit };
  }

  if (state.results.length === state.questions.length) {
    return { label: RoundButton.SeeResults, sound: GameSound.Finish, action: ActionType.Next };
  }

  return { label: RoundButton.NextQuestion, sound: GameSound.Next, action: ActionType.Next };
}
