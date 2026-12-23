import { Theme } from "@/quiz/theme";
import { Earth } from "../projection";
import { drawCities } from "./cities";
import { drawFireworks } from "./fireworks";
import { createView, Milestone, View } from "./geography";
import { drawOrbit } from "./orbit";
import { flights, seaLanes } from "./routes";
import type { PixelContext } from "./sprites";
import { drawTraffic } from "./traffic";

export function drawActivity(
  context: PixelContext,
  time: number,
  score: number,
  theme: Theme,
) {
  context.clearRect(0, 0, View.Width, Earth.Diameter);
  if (!score && theme === Theme.Light) return;

  const project = createView(time / Earth.RotationMs);
  drawCities(context, project, time, score, theme);
  if (score >= Milestone.Shipping) drawTraffic(context, project, time, seaLanes);
  if (score >= Milestone.Flights) drawTraffic(context, project, time, flights);
  if (score >= Milestone.Fireworks) drawFireworks(context, project, time);
  if (score >= Milestone.Finale) drawFireworks(context, project, time, 825);
  if (score >= Milestone.Satellites) {
    const angle = .25 + time / 2_800;
    drawOrbit(context, angle, -.4);
    drawOrbit(context, angle + Math.PI, -.4);
  }
  if (score >= Milestone.Constellation) drawOrbit(context, 2.1 + time / 3_300, .62);
}
