import assert from "node:assert/strict";
import test from "node:test";
import { cityLightPath } from "../src/components/scene/cityLightPath";
import { createProjection, Earth } from "../src/components/scene/projection";

// A red ramp across longitudes and alternating green stripes across latitudes.
const width = 64;
const height = 32;
const data = new Uint8ClampedArray(width * height * 4);
for (let index = 0; index < width * height; index++) {
  data[index * 4] = (index % width) * 4;
  data[index * 4 + 1] = (Math.floor(index / width) % 2) * 255;
  data[index * 4 + 3] = 255;
}
const project = createProjection({ width, height, data });
const center = 4 * (Earth.Diameter / 2) * (Earth.Diameter + 1);

function render(offset: number) {
  const frame = new Uint8ClampedArray(4 * Earth.Diameter ** 2);
  project(frame, offset);
  return frame;
}

test("the globe moves by fractions of a column while keeping its pixel silhouette", () => {
  const initial = render(0);
  assert.equal(initial[3], 0);
  assert.equal(initial[center + 3], 255);
  for (const step of [0.25, 0.5, 0.75, 1]) {
    assert.equal(render(step)[center], initial[center] - 4 * step);
  }
});

test("single-pixel rows stay crisp during rotation", () => {
  const frame = render(0.375);
  const greens = new Set<number>();
  for (let i = 0; i < frame.length; i += 4) {
    if (frame[i + 3]) greens.add(frame[i + 1]);
  }
  assert.deepEqual(greens, new Set([0, 255]));
});

test("the globe samples both sides of the seam and loops without a jump", () => {
  const seam = render(width / 2);
  assert.ok(seam[center] > 0 && seam[center] < 252);
  assert.deepEqual(render(width), render(0));
  assert.deepEqual(render(width - 0.125), render(-0.125));
});

test("the city lights follow the globe through a full turn and hide the far side", () => {
  const london = "M82 34h1v1h-1z";
  const honolulu = "M110 72h1v1h-1z";
  const atlantic = cityLightPath(0);
  const pacific = cityLightPath(0.5);
  assert.ok(atlantic.includes(london));
  assert.ok(!atlantic.includes(honolulu));
  assert.ok(!pacific.includes(london));
  assert.ok(pacific.includes(honolulu));
  assert.equal(cityLightPath(1), atlantic);
});
