import type { RefObject } from "react";
import { cityLightPath } from "./cityLightPath";
import { Earth } from "./projection";

type CityLightsProps = { ref: RefObject<SVGPathElement | null> };

const firstFrame = cityLightPath(0);

export function CityLights({ ref }: CityLightsProps) {
  return (
    <svg
      className="night-light city-lights absolute inset-0 hidden size-full"
      viewBox={`0 0 ${Earth.Diameter} ${Earth.Diameter}`}
      shapeRendering="crispEdges"
    >
      <path
        ref={ref}
        d={firstFrame}
        fill="#ffe49b"
        fillOpacity=".9"
        stroke="#ffb753"
        strokeOpacity=".15"
        strokeWidth="2"
        paintOrder="stroke"
      />
    </svg>
  );
}
