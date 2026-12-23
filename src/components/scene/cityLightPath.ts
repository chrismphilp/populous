import { Earth } from "./projection";

type City = readonly [latitude: number, longitude: number];

// A few fixed lights per region. Their positions follow the map through each turn.
const cities: readonly City[] = [
  [51.5, 0], [48.9, 2.4], [40.4, -3.7], [41.9, 12.5], [55.8, 37.6],
  [30, 31.2], [6.5, 3.4], [-1.3, 36.8], [-26.2, 28],
  [41, 29], [24.7, 46.7], [28.6, 77.2], [19.1, 72.9], [23.8, 90.4],
  [39.9, 116.4], [31.2, 121.5], [35.7, 139.7], [37.6, 127], [13.8, 100.5],
  [-6.2, 106.8], [-33.9, 151.2], [-37.8, 145], [-36.9, 174.8],
  [21.3, -157.9], [47.6, -122.3], [34.1, -118.2], [41.9, -87.6], [40.7, -74],
  [19.4, -99.1], [4.7, -74.1], [-12, -77], [-23.5, -46.6], [-34.6, -58.4],
];

const radians = Math.PI / 180;
const tilt = Earth.TiltDegrees * radians;
const radius = Earth.Diameter / 2;

// Forward projection of the tilted sphere sampled in projection.ts.
export function cityLightPath(turn: number) {
  const rotation = (turn % 1) * 2 * Math.PI;
  let path = "";
  for (const [latitude, longitude] of cities) {
    const angle = longitude * radians + rotation;
    const parallel = Math.cos(latitude * radians);
    const north = Math.sin(latitude * radians);
    const forward = parallel * Math.cos(angle);
    const depth = north * Math.sin(tilt) + forward * Math.cos(tilt);
    if (depth <= 0) continue;

    const x = Math.floor(radius * (1 + parallel * Math.sin(angle)));
    const y = Math.floor(radius * (1 - north * Math.cos(tilt) + forward * Math.sin(tilt)));
    path += `M${x} ${y}h1v1h-1z`;
  }
  return path;
}
