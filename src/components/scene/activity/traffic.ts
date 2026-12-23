import type { Project } from "./geography";
import { Transport, type Route } from "./routes";
import { climbingJet, jet, ship, type PixelContext } from "./sprites";

function drawPlane(context: PixelContext, x: number, y: number, dx: number, dy: number) {
  const east = Math.sign(dx) || 1;
  const north = -Math.sign(dy) || 1;
  if (Math.abs(dy) > Math.abs(dx) * .45) {
    climbingJet(context, x, y, east, north);
    return;
  }
  jet(context, x, y, east);
}

export function drawTraffic(
  context: PixelContext,
  project: Project,
  time: number,
  routes: readonly Route[],
) {
  for (const { points, transport, offset, duration } of routes) {
    const progress = (time / duration + offset) % 1;
    const index = Math.floor(progress * points.length);
    const flying = transport === Transport.Plane;

    context.fillStyle = "#62ffdd";
    if (flying) context.fillStyle = "#fff1b7";
    for (let i = 1; i < points.length; i += 4) {
      const { x, y, depth } = project(points[i]);
      if (depth < .12) continue;
      context.globalAlpha = .6;
      if (i < index && i > index - 20) context.globalAlpha = 1;
      context.fillRect(x, y, 1, 1);
    }
    context.globalAlpha = 1;

    const { x, y, depth } = project(points[index]);
    if (depth < .25) continue;
    const before = project(points[Math.max(0, index - 5)]);
    const after = project(points[Math.min(points.length - 1, index + 5)]);
    const dx = after.x - before.x;
    const dy = after.y - before.y;
    if (flying) drawPlane(context, x, y, dx, dy);
    else ship(context, x, y, Math.sign(dx) || 1);
  }
}
