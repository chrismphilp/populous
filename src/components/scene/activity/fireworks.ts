import { Earth } from "../projection";
import { createView, location, type Coordinates, type Project } from "./geography";
import type { PixelContext } from "./sprites";

const sites: Coordinates[] = [
  [47, 17], [-24, 22], [40, -91], [21, 81], [-12, -54], [37, 129],
  [19, -5], [-26, 137], [54, -125], [-5, 114], [55, 67], [9, -70],
];
const launches = sites.map(location);
const sparks = Array.from({ length: 12 }, (_, index) => {
  const angle = index * Math.PI / 6;
  return { x: Math.cos(angle), y: Math.sin(angle) };
});

function launchSite(startTime: number, index: number) {
  // Choose against the view at launch so a burst never jumps to another
  // continent when the rotating Earth carries it towards the horizon.
  const atLaunch = createView(startTime / Earth.RotationMs);
  for (let offset = 0; offset < launches.length; offset++) {
    const site = launches[(index + offset) % launches.length];
    if (atLaunch(site).depth > .36) return site;
  }
}

export function drawFireworks(
  context: PixelContext,
  project: Project,
  time: number,
  delay = 0,
) {
  const elapsed = time + 380 + delay;
  const cycle = Math.floor(elapsed / 1_650);
  const ageMs = elapsed % 1_650;
  if (ageMs >= 1_250) return;

  const site = launchSite(time - ageMs, cycle * 5 + delay);
  if (!site) return;
  const age = ageMs / 1_250;
  const { x, y } = project(site);
  const radius = 9 * (1 - (1 - age) ** 3);
  const centerY = y - 5 + Math.floor(4 * age ** 2);

  context.globalAlpha = Math.min(1, (1 - age) * 2);
  let outer = "#ff7751";
  if ((cycle + delay) % 2) outer = "#52e2db";
  for (const spark of sparks) {
    const inner = Math.max(0, radius - 2);
    context.fillStyle = outer;
    context.fillRect(x + Math.round(spark.x * radius), centerY + Math.round(spark.y * radius), 1, 1);
    context.fillStyle = "#ffeb8c";
    context.fillRect(x + Math.round(spark.x * inner), centerY + Math.round(spark.y * inner), 1, 1);
  }
  if (age < .38) {
    context.fillStyle = "#fff7d3";
    context.fillRect(x - 1, centerY, 3, 1);
    context.fillRect(x, centerY - 1, 1, 3);
  }
  context.globalAlpha = 1;
}
