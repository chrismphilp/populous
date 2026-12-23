import { Theme } from "@/quiz/theme";
import { location, Milestone, type Coordinates, type Project } from "./geography";
import { skyline, type PixelContext } from "./sprites";

// The first group grows into skylines. Smaller settlements fill in between them.
const hubs: Coordinates[] = [
  [51.5, 0], [30, 31], [-26, 28], [19, 73], [36, 140],
  [-34, 151], [38, -122], [41, -74], [-23, -47], [6, 3],
];
const towns: Coordinates[] = [
  [49, 2], [40, -4], [41, 29], [56, 38], [31, 121], [22, 114], [1, 104],
  [19, -99], [-12, -77], [4, -74], [43, -88], [34, -118], [14, 121],
  [25, 55], [14, -17], [-1, 37], [-34, -58], [35, 10], [25, 67],
  [53, 13], [24, 90], [37, 127], [-6, 107], [30, -95], [-37, 175],
  [-4, 15], [36, 52], [61, 25], [47, -122], [39, 116], [45, -74],
  [31, -8], [60, 11], [46, 9], [42, 12], [13, 80], [21, -158],
  [-32, 116], [14, 100], [29, 77], [49, -97], [25, -80], [36, -5],
];
const cities = [...hubs, ...towns].map(location);

export function drawCities(
  context: PixelContext,
  project: Project,
  time: number,
  score: number,
  theme: Theme,
) {
  const night = theme === Theme.Dark;
  const lit = score >= Milestone.Cities;
  const count = Math.min(cities.length, 18 + Math.floor(score / 100));
  for (let index = count - 1; index >= 0; index--) {
    const { x, y, depth } = project(cities[index]);
    if (depth < .14) continue;
    if (lit && index < hubs.length && depth > .38) {
      skyline(context, x, y - 2);
    }

    if (night) {
      context.fillStyle = "#ffb43930";
      context.fillRect(x - 1, y - 1, 3, 3);
    }
    if (lit) {
      context.fillStyle = "#75442c";
      context.fillRect(x, y + 1, 1, 1);
      context.fillStyle = "#ffae45";
      context.fillRect(x - 1, y, 1, 1);
      context.fillRect(x + 1, y + 1, 1, 1);
    }
    context.fillStyle = "#ffe282";
    if (Math.sin(time / 680 + index * 5) > .4) context.fillStyle = "#fffdd1";
    context.fillRect(x, y, 1, 1);
  }
}
