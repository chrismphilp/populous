import assert from "node:assert/strict";
import test from "node:test";
import { createProjection, Earth } from "../src/components/scene/projection";

test("the globe turns through the map seam and returns to its starting frame", () => {
  // One pixel per degree, with a unique colour at each coordinate.
  const width = 360;
  const height = 180;
  const pixels = Uint32Array.from({ length: width * height }, (_, index) => index + 1);
  const project = createProjection({ width, height, pixels });
  const frame = new Uint32Array(Earth.Diameter ** 2);
  const center = (Earth.Diameter / 2) * (Earth.Diameter + 1);

  project(frame, 0);
  const initial = frame.slice();
  assert.equal(initial[0], 0);
  assert.ok(initial[center] > 0);

  project(frame, 181);
  assert.equal(frame[center], initial[center] + 179);
  project(frame, width);
  assert.deepEqual(frame, initial);
});
