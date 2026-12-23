import { populationPercent } from "@/quiz/rules";
import { CityLights } from "./CityLights";
import { Earth } from "./projection";
import { useGlobeRotation } from "./useGlobeRotation";

type GlobeProps = { people: number };

export function Globe({ people }: GlobeProps) {
  const { canvas, lights } = useGlobeRotation();

  return (
    <div
      aria-hidden="true"
      className="globe pixel-art pointer-events-none relative aspect-square w-(--globe)"
    >
      <div className="globe-surface absolute inset-0">
        <canvas className="size-full" ref={canvas} width={Earth.Diameter} height={Earth.Diameter} />
      </div>
      <CityLights ref={lights} />
      <div
        className="population-line absolute inset-0 overflow-hidden bg-[#163e50a8]"
        style={{ bottom: `${populationPercent(people)}%` }}
      />
    </div>
  );
}
