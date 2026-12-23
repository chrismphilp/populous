import assert from "node:assert/strict";
import test from "node:test";
import { createView, location, Milestone, View } from "../src/components/scene/activity/geography";
import { drawActivity } from "../src/components/scene/activity/render";
import { flights, seaLanes } from "../src/components/scene/activity/routes";
import { Earth } from "../src/components/scene/projection";
import { Theme } from "../src/quiz/theme";

test("the activity map follows the tilted globe and hides the far side", () => {
  const front = createView(0);
  const center = front(location([Earth.TiltDegrees, 0]));
  assert.equal(center.x, View.Center);
  assert.ok(Math.abs(center.y - View.Radius) <= 1);
  assert.ok(center.depth > .99);
  assert.ok(front(location([0, 180])).depth < 0);
  assert.equal(createView(.25)(location([0, -90])).x, View.Center);
  assert.ok(createView(.25)(location([0, 40])).depth < 0);
});

test("ships hug the sphere and flights climb before landing, even across the date line", () => {
  for (const route of [...seaLanes, ...flights]) {
    const heights = route.points.map(({ x, y, z }) => Math.hypot(x, y, z));
    assert.ok(Math.abs(heights[0] - 1) < 1e-6);
    assert.ok(Math.abs(heights.at(-1)! - 1) < 1e-6);
    assert.ok(heights.every((height) => height > .999));
    for (let i = 1; i < route.points.length; i++) {
      const a = route.points[i - 1];
      const b = route.points[i];
      assert.ok(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < .02);
    }
    if (seaLanes.includes(route)) assert.ok(Math.max(...heights) < 1.001);
    else assert.ok(Math.max(...heights) > 1.07);
  }
});

function paintedPixels(score: number, theme: Theme, time = 0) {
  const pixels = new Set<number>();
  const context = {
    fillStyle: "",
    globalAlpha: 1,
    clearRect() { pixels.clear(); },
    fillRect(x: number, y: number, width: number, height: number) {
      assert.ok(Number.isInteger(x) && Number.isInteger(y));
      for (let i = x; i < x + width; i++) {
        for (let j = y; j < y + height; j++) pixels.add(j * View.Width + i);
      }
    },
  };
  drawActivity(context, time, score, theme);
  return pixels;
}

test("each score milestone adds detail even with animation paused", () => {
  assert.equal(paintedPixels(0, Theme.Light).size, 0);
  assert.ok(paintedPixels(0, Theme.Dark).size > 0);
  const milestones = [
    Milestone.Cities, Milestone.Shipping, Milestone.Flights, Milestone.Satellites,
    Milestone.Fireworks, Milestone.Constellation, Milestone.Finale,
  ];
  for (const score of milestones) {
    for (const theme of [Theme.Light, Theme.Dark]) {
      assert.ok(paintedPixels(score, theme).size > paintedPixels(score - 1, theme).size);
    }
  }
});

test("a satellite moves beyond the rim and the scene remains animated throughout a turn", () => {
  const score = Milestone.Satellites;
  const start = paintedPixels(score, Theme.Light);
  assert.ok([...start].some((p) => Math.abs(p % View.Width - View.Center) > View.Radius));
  for (let step = 1; step <= 8; step++) {
    const next = paintedPixels(score, Theme.Light, Earth.RotationMs * step / 8);
    assert.notDeepEqual(next, start);
    assert.ok(next.size > 0);
  }
});
