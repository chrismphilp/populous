import { useEffect, useEffectEvent, useRef } from "react";
import { Theme } from "@/quiz/theme";
import { drawActivity } from "./activity/render";
import { createProjection, Earth, type WorldTexture } from "./projection";

function readTexture(image: HTMLImageElement): WorldTexture | undefined {
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return;
  context.drawImage(image, 0, 0);
  return context.getImageData(0, 0, width, height);
}

function rotateGlobe(
  context: CanvasRenderingContext2D,
  texture: WorldTexture,
  paintActivity: (time: number) => void,
) {
  const project = createProjection(texture);
  const frame = context.createImageData(Earth.Diameter, Earth.Diameter);
  let animation = requestAnimationFrame(draw);

  function draw(time: number) {
    // The browser's clock keeps the orientation consistent across screens.
    const turn = (time % Earth.RotationMs) / Earth.RotationMs;
    project(frame.data, turn * texture.width);
    context.putImageData(frame, 0, 0);
    paintActivity(time);
    animation = requestAnimationFrame(draw);
  }

  return () => cancelAnimationFrame(animation);
}

export function useGlobeRotation(score: number, theme: Theme) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const activity = useRef<HTMLCanvasElement>(null);
  const lastFrame = useRef(0);

  const paintActivity = useEffectEvent((time: number) => {
    lastFrame.current = time;
    if (score === 0 && theme === Theme.Light) return;
    const context = activity.current?.getContext("2d");
    if (context) drawActivity(context, time, score, theme);
  });

  // Redraw on a paused globe as well. Keep the original rotation clock running.
  useEffect(() => {
    const context = activity.current?.getContext("2d");
    if (context) drawActivity(context, lastFrame.current, score, theme);
  }, [score, theme]);

  useEffect(() => {
    const element = canvas.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const image = new Image();
    image.decoding = "async";
    let texture: WorldTexture | undefined;
    let stop: (() => void) | undefined;

    // The CSS globe already shows the first frame. Load the map only for motion.
    function updateMotion() {
      stop?.();
      if (reducedMotion.matches) return;
      if (!texture) {
        image.src = "/art/world.webp";
        return;
      }
      const context = element?.getContext("2d");
      if (context) stop = rotateGlobe(context, texture, (time) => paintActivity(time));
    }

    image.onload = () => {
      texture = readTexture(image);
      if (texture) updateMotion();
    };
    reducedMotion.addEventListener("change", updateMotion);
    updateMotion();

    return () => {
      reducedMotion.removeEventListener("change", updateMotion);
      image.onload = null;
      stop?.();
    };
  }, []);

  return { canvas, activity };
}
