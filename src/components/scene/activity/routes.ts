import { location, View, type Coordinates, type Vector } from "./geography";

export enum Transport {
  Ship = "ship",
  Plane = "plane",
}

export type Route = {
  transport: Transport;
  points: readonly Vector[];
  offset: number;
  duration: number;
};

// Sample each great-circle segment once, including crossings of the date line.
// Interpolating unit vectors keeps ships on the water and planes above it.
function segment(start: Vector, end: Vector, altitude: number) {
  const angle = Math.acos(start.x * end.x + start.y * end.y + start.z * end.z);
  const steps = Math.ceil(angle * View.Radius);
  const points: Vector[] = [];
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    const radius = 1 + altitude * Math.sin(Math.PI * t);
    const from = radius * Math.sin(angle * (1 - t)) / Math.sin(angle);
    const to = radius * Math.sin(angle * t) / Math.sin(angle);
    points.push({
      x: start.x * from + end.x * to,
      y: start.y * from + end.y * to,
      z: start.z * from + end.z * to,
    });
  }
  return points;
}

function route(transport: Transport, offset: number, ...stops: Coordinates[]): Route {
  let altitude = 0;
  let pace = 270;
  if (transport === Transport.Plane) {
    altitude = .08;
    pace = 110;
  }

  const path = stops.map(location);
  const points = path.slice(1).flatMap((stop, i) => segment(path[i], stop, altitude));
  points.push(path[path.length - 1]);
  return { transport, points, offset, duration: points.length * pace };
}

export const seaLanes = [
  route(Transport.Ship, .52, [40, -73], [43, -40], [49, -6]),
  route(Transport.Ship, .37, [-23, -43], [-9, -23], [10, -19], [35, -7]),
  route(Transport.Ship, .58, [-34, 18], [-37, 33], [-26, 52], [18, 72]),
  route(Transport.Ship, .65, [31, 123], [23, 119], [3, 105], [1, 104]),
  route(Transport.Ship, .15, [34, 141], [43, -173], [37, -123]),
  route(Transport.Ship, .81, [-33, 152], [-15, -165], [-12, -78]),
];

export const flights = [
  route(Transport.Plane, .39, [52, 0], [41, -74]),
  route(Transport.Plane, .48, [6, 3], [25, 55]),
  route(Transport.Plane, .27, [19, 73], [36, 140]),
  route(Transport.Plane, .73, [1, 104], [-34, 151]),
  route(Transport.Plane, .57, [34, -118], [36, 140]),
  route(Transport.Plane, .33, [-23, -47], [25, -80]),
];
