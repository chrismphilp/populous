import { View } from "./geography";
import { satellite, type PixelContext } from "./sprites";

function position(angle: number, slope: number) {
  // Project a circular orbit viewed nearly edge-on and incline it on screen.
  const across = 96 * Math.cos(angle);
  const depth = Math.sin(angle);
  const along = 27 * depth;
  return {
    x: Math.round(across * Math.cos(slope) - along * Math.sin(slope)),
    y: Math.round(across * Math.sin(slope) + along * Math.cos(slope)),
    hidden: depth < 0 && across * across + along * along < View.Radius ** 2,
  };
}

export function drawOrbit(context: PixelContext, angle: number, slope: number) {
  context.fillStyle = "#d6f6ffb0";
  for (let step = 1; step <= 8; step++) {
    const trail = position(angle - .085 * step, slope);
    if (trail.hidden) continue;
    context.fillRect(View.Center + trail.x, View.Radius + trail.y, 1, 1);
  }

  const { x, y, hidden } = position(angle, slope);
  if (hidden) return;
  satellite(context, View.Center + x, View.Radius + y, 1, Math.sign(slope));
}
