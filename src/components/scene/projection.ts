export enum Earth {
  Diameter = 164,
  TiltDegrees = 16,
  RotationMs = 64_000,
}

export type WorldTexture = Pick<ImageData, "width" | "height" | "data">;

// Inverse orthographic projection. Each pixel stays on one map row as the
// globe turns. Only longitude needs fractional precision for motion.
export function createProjection({ width, height, data }: WorldTexture) {
  const radius = Earth.Diameter / 2;
  const tilt = Earth.TiltDegrees * Math.PI / 180;
  const cosine = Math.cos(tilt);
  const sine = Math.sin(tilt);
  const rows = new Int32Array(Earth.Diameter ** 2).fill(-1);
  const columns = new Float64Array(rows.length);

  for (let index = 0; index < rows.length; index++) {
    const x = (index % Earth.Diameter + 0.5 - radius) / radius;
    const y = (radius - Math.floor(index / Earth.Diameter) - 0.5) / radius;
    const depth = 1 - x * x - y * y;
    if (depth < 0) continue;

    const z = Math.sqrt(depth);
    const latitude = Math.asin(y * cosine + z * sine);
    const longitude = Math.atan2(x, z * cosine - y * sine);
    rows[index] = Math.floor((0.5 - latitude / Math.PI) * height) * width;
    columns[index] = (0.5 + longitude / (2 * Math.PI)) * width - 0.5;
  }

  return function project(frame: Uint8ClampedArray, offset: number) {
    const shift = 2 * width - (offset % width);
    for (let index = 0; index < rows.length; index++) {
      const row = rows[index];
      if (row < 0) continue;

      // Blend only along the direction of travel, wrapping at the date line.
      const column = (columns[index] + shift) % width;
      const left = Math.floor(column);
      const right = (left + 1) % width;
      const weight = column - left;
      const leftPixel = (row + left) * 4;
      const rightPixel = (row + right) * 4;
      for (let channel = 0; channel < 3; channel++) {
        const color = data[leftPixel + channel];
        frame[index * 4 + channel] = color + (data[rightPixel + channel] - color) * weight;
      }
      frame[index * 4 + 3] = 255;
    }
  };
}
