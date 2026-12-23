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

export function drawFootprints(canvas: HTMLCanvasElement) {
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return;

  // Match the outpost's pixel grid and keep short landscape trails legible.
  const pixel = Math.max(1, Math.min(width / 152, height / 36, 2.5));
  canvas.width = Math.round(width / pixel);
  canvas.height = Math.round(height / pixel);

  const context = canvas.getContext("2d");
  if (!context) return;
  context.imageSmoothingEnabled = false;
  const boot = makeBoot();
  const bend = Number(getComputedStyle(canvas).getPropertyValue("--bend"));
  const margin = boot.width / 2;
  const run = canvas.width - margin;
  const rise = canvas.height - 2 * margin;
  const steps = Math.ceil(Math.hypot(canvas.width, canvas.height) / 14);

  for (let step = 1; step <= steps; step++) {
    // Trace a curve from the boots, increasing the stride towards the viewer.
    const distance = ((step - 0.25) / steps) ** 1.25;
    const curve = 4 * bend * distance * (1 - distance);
    const slope = 4 * bend * (1 - 2 * distance);
    const x = margin + run * (1 - distance + curve);
    const y = margin + rise * (distance + curve);
    const angle = Math.atan2(-rise * (1 + slope), run * (1 - slope));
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
