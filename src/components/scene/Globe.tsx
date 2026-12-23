import { populationPercent } from "@/quiz/rules";
import type { Theme } from "@/quiz/theme";
import { View } from "./activity/geography";
import { Earth } from "./projection";
import { useGlobeRotation } from "./useGlobeRotation";

type GlobeProps = { people: number; score: number; theme: Theme };

export function Globe({ people, score, theme }: GlobeProps) {
  const { canvas, activity } = useGlobeRotation(score, theme);

  return (
    <div
      aria-hidden="true"
      className="planet pixel-art pointer-events-none relative aspect-square w-(--globe)"
    >
      <div className="globe absolute inset-0">
        <div className="globe-surface absolute inset-0">
          <canvas className="size-full" ref={canvas} width={Earth.Diameter} height={Earth.Diameter} />
        </div>
        <div
          className="population-line absolute inset-0 overflow-hidden bg-[#163e50a8]"
          style={{ bottom: `${populationPercent(people)}%` }}
        />
      </div>
      <canvas
        className="world-activity absolute top-0 left-1/2 h-full max-w-none -translate-x-1/2"
        ref={activity}
        width={View.Width}
        height={Earth.Diameter}
        style={{ width: `${100 * View.Width / Earth.Diameter}%` }}
      />
    </div>
  );
}
