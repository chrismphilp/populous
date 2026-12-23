import { GamePhase, type RoundState } from "@/quiz/model";
import { PopulationScale, populationPercent } from "@/quiz/rules";
import { Earth } from "./projection";
import { useGlobeRotation } from "./useGlobeRotation";
import styles from "./Globe.module.css";

type GlobeProps =
  | { phase: GamePhase.Landing; people?: never }
  | { phase: RoundState["phase"]; people: number };

export function Globe({ people = PopulationScale.Maximum, phase }: GlobeProps) {
  const canvas = useGlobeRotation();
  const level = populationPercent(people);

  return (
    <div aria-hidden="true" className={styles.globe}>
      <canvas ref={canvas} width={Earth.Diameter} height={Earth.Diameter} />
      {phase !== GamePhase.Landing && (
        <div className={styles.unfilled} style={{ bottom: `${level}%` }} />
      )}
    </div>
  );
}
