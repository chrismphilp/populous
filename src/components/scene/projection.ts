export enum Earth {
  Diameter = 164,
  TiltDegrees = 16,
  RotationMs = 64_000,
}

export type WorldTexture = {
  width: number;
  height: number;
  pixels: Uint32Array;
};

// Inverse orthographic projection. Each screen pixel looks up a latitude and
// longitude on the visible hemisphere. Only the longitude changes as Earth turns.
export function createProjection({ width, height, pixels }: WorldTexture) {
  const radius = Earth.Diameter / 2;
  const tilt = Earth.TiltDegrees * Math.PI / 180;
  const cosine = Math.cos(tilt);
  const sine = Math.sin(tilt);
  const rows = new Int32Array(Earth.Diameter ** 2).fill(-1);
  const columns = new Int32Array(rows.length);

  for (let index = 0; index < rows.length; index++) {
    const x = (index % Earth.Diameter + 0.5 - radius) / radius;
    const y = (radius - Math.floor(index / Earth.Diameter) - 0.5) / radius;
    const depth = 1 - x * x - y * y;
    if (depth < 0) continue;

    const z = Math.sqrt(depth);
    const latitude = Math.asin(y * cosine + z * sine);
    const longitude = Math.atan2(x, z * cosine - y * sine);
    rows[index] = Math.floor((0.5 - latitude / Math.PI) * height) * width;
    columns[index] = Math.floor((0.5 + longitude / (2 * Math.PI)) * width);
  }

  return function project(frame: Uint32Array, offset: number) {
    for (let index = 0; index < rows.length; index++) {
      if (rows[index] < 0) continue;
      const column = (columns[index] + width - offset) % width;
      frame[index] = pixels[rows[index] + column];
    }
  };
}
