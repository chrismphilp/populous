import { Theme } from "@/quiz/theme";

function makeBoot() {
  const boot = document.createElement("canvas");
  boot.width = 12;
  boot.height = 6;
  const context = boot.getContext("2d");
  if (!context) return boot;

  // A recessed heel and sole with a pale rim of displaced snow.
  context.fillStyle = "#faf9ed";
  context.fillRect(0, 2, 4, 4);
  context.fillRect(6, 1, 5, 5);
  context.fillStyle = "#9fbfb7";
  context.fillRect(0, 1, 4, 4);
  context.fillRect(6, 0, 5, 5);
  context.fillRect(11, 1, 1, 3);
  context.fillStyle = "#c4d8cc";
  context.fillRect(1, 2, 3, 3);
  context.fillRect(6, 1, 5, 4);
  return boot;
}

type TrailPosition = { x: number; y: number; angle: number };

function trailPath(canvas: HTMLCanvasElement, margin: number) {
  const bend = Number(getComputedStyle(canvas).getPropertyValue("--bend"));
  const run = canvas.width - margin;
  const rise = canvas.height - 2 * margin;

  return (distance: number): TrailPosition => {
    const curve = 4 * bend * distance * (1 - distance);
    const slope = 4 * bend * (1 - 2 * distance);
    return {
      x: margin + run * (1 - distance + curve),
      y: margin + rise * (distance + curve),
      angle: Math.atan2(-rise * (1 + slope), run * (1 - slope)),
    };
  };
}

function drawNightTrail(context: CanvasRenderingContext2D) {
  // The surveyor leaves three-pixel marks spaced seven pixels apart.
  const { canvas } = context;
  const position = trailPath(canvas, 2);
  const steps = Math.round(Math.hypot(canvas.width, canvas.height) / 7);
  context.fillStyle = "#cbdbcf";

  for (let step = 0; step < steps; step++) {
    const distance = (step + 0.5) / steps;
    const { x, y, angle } = position(distance);
    const offset = (-1) ** step * 1.5;
    const center = Math.round(x - Math.sin(angle) * offset);
    const left = Math.min(canvas.width - 3, center - 1);
    const top = Math.round(y + Math.cos(angle) * offset);
    // Keep the contrast soft as the snow gets darker towards the foreground.
    context.globalAlpha = 1 - 0.45 * distance;
    context.fillRect(left, top, 3, 1);
  }
}

function drawDayTrail(context: CanvasRenderingContext2D) {
  const { canvas } = context;
  const boot = makeBoot();
  const position = trailPath(canvas, boot.width / 2);
  const steps = Math.ceil(Math.hypot(canvas.width, canvas.height) / 14);

  for (let step = 1; step <= steps; step++) {
    // Increase the stride towards the viewer.
    const distance = ((step - 0.25) / steps) ** 1.25;
    const { x, y, angle } = position(distance);
    const foot = (-1) ** step;
    const size = 0.5 + 0.5 * distance;

    context.save();
    context.translate(x, y);
    context.rotate(angle);
    context.scale(size, size);
    context.translate(0, foot * 4);
    context.rotate(foot * 0.1);
    context.drawImage(boot, -boot.width / 2, -boot.height / 2);
    context.restore();
  }
}

export function drawFootprints(canvas: HTMLCanvasElement, theme: Theme) {
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return;

  // Match the outpost's pixel grid and keep short landscape trails legible.
  let pixel = Math.max(1, Math.min(width / 152, height / 36, 2.5));
  if (theme === Theme.Dark) {
    const surveyorWidth = getComputedStyle(canvas).getPropertyValue("--surveyor-width");
    pixel = Math.max(1, (parseFloat(surveyorWidth) || width) / 114);
  }
  canvas.width = Math.round(width / pixel);
  canvas.height = Math.round(height / pixel);

  const context = canvas.getContext("2d");
  if (!context) return;
  context.imageSmoothingEnabled = false;
  if (theme === Theme.Dark) return drawNightTrail(context);
  drawDayTrail(context);
}
