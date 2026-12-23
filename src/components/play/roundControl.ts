import { ActionType, GamePhase, type RoundState } from "@/quiz/model";
import { GameSound } from "@/quiz/sounds";

enum RoundButton {
  LockIn = "Lock In",
  NextQuestion = "Next Question",
}

export type RoundControl = {
  label: RoundButton;
  sound: GameSound;
  action: ActionType.Submit | ActionType.Next | ActionType.Timeout;
};

export function roundControl(state: RoundState): RoundControl {
  if (state.phase === GamePhase.Reveal) {
    return { label: RoundButton.NextQuestion, sound: GameSound.Next, action: ActionType.Next };
  }

  let sound = GameSound.Reveal;
  if (state.index === state.questions.length - 1) sound = GameSound.Finish;
  return { label: RoundButton.LockIn, sound, action: ActionType.Submit };
}
