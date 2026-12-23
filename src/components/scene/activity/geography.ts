import { Earth } from "../projection";

export enum Milestone {
  Cities = 1,
  Shipping = 500,
  Flights = 1_000,
  Satellites = 1_750,
  Fireworks = 2_500,
  Constellation = 3_500,
  Finale = 4_500,
}

export enum View {
  Radius = Earth.Diameter / 2,
  // Extra space on either side for orbits beyond the atmosphere.
  Width = Earth.Diameter + 40,
  Center = Width / 2,
}

export type Coordinates = [latitude: number, longitude: number];
export type Vector = Readonly<{ x: number; y: number; z: number }>;
export type ScreenPoint = Readonly<{ x: number; y: number; depth: number }>;
export type Project = (location: Vector) => ScreenPoint;

const radians = Math.PI / 180;
const cosine = Math.cos(Earth.TiltDegrees * radians);
const sine = Math.sin(Earth.TiltDegrees * radians);

export function location([latitude, longitude]: Coordinates): Vector {
  const parallel = Math.cos(latitude * radians);
  return {
    x: parallel * Math.sin(longitude * radians),
    y: Math.sin(latitude * radians),
    z: parallel * Math.cos(longitude * radians),
  };
}

// The forward counterpart of the texture sampler in projection.ts.
// Rotate around the north pole first, then tilt the whole globe towards us.
export function createView(turn: number): Project {
  const angle = turn * 2 * Math.PI;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  return ({ x, y, z }) => {
    const forward = z * cos - x * sin;
    return {
      x: Math.floor(View.Center + View.Radius * (x * cos + z * sin)),
      y: Math.floor(View.Radius * (1 - y * cosine + forward * sine)),
      depth: y * sine + forward * cosine,
    };
  };
}
