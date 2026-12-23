import { GamePhase, type LandingState, type RoundState } from "@/quiz/model";
import { globePopulation, totalPoints } from "@/quiz/state";
import { ScoreMeter } from "../play/ScoreMeter";
import { Globe } from "./Globe";

type SceneProps = { state: LandingState | RoundState };

export function Scene({ state }: SceneProps) {
  return (
    <div className="scene relative grid w-full items-center">
      <Globe people={globePopulation(state)} />
      {state.phase !== GamePhase.Landing && (
        <ScoreMeter score={totalPoints(state.results)} count={state.questions.length} />
      )}
    </div>
  );
}
