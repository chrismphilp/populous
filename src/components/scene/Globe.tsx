import { populationPercent } from "@/quiz/rules";
import { Earth } from "./projection";
import { useGlobeRotation } from "./useGlobeRotation";

type GlobeProps = { people: number };

export function Globe({ people }: GlobeProps) {
  const canvas = useGlobeRotation();

  return (
    <div
      aria-hidden="true"
      className="globe pixel-art pointer-events-none relative aspect-square w-(--globe)"
    >
      <canvas
        className="absolute inset-0 size-full"
        ref={canvas}
        width={Earth.Diameter}
        height={Earth.Diameter}
      />
      <div
        className="population-line absolute inset-0 overflow-hidden bg-[#163e50a8]"
        style={{ bottom: `${populationPercent(people)}%` }}
      />
    </div>
  );
}
