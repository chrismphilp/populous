import { GamePhase, type LandingState, type RoundState } from "@/quiz/model";
import { globePopulation } from "@/quiz/state";
import type { Theme } from "@/quiz/theme";
import { ScoreMeter } from "../play/ScoreMeter";
import { Globe } from "./Globe";

type SceneProps = {
  state: LandingState | RoundState;
  score: number;
  theme: Theme;
};

export function Scene({ state, score, theme }: SceneProps) {
  return (
    <div className="scene relative grid w-full items-center">
      <Globe people={globePopulation(state)} score={score} theme={theme} />
      {state.phase !== GamePhase.Landing && (
        <ScoreMeter score={score} count={state.questions.length} />
      )}
    </div>
  );
}
