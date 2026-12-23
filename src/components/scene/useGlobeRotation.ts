import { useEffect, useRef } from "react";
import { createProjection, Earth, type WorldTexture } from "./projection";

function readTexture(image: HTMLImageElement): WorldTexture | undefined {
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) return;
  context.drawImage(image, 0, 0);
  return context.getImageData(0, 0, width, height);
}

function rotateGlobe(
  context: CanvasRenderingContext2D,
  texture: WorldTexture,
  reducedMotion: MediaQueryList,
) {
  const project = createProjection(texture);
  const frame = context.createImageData(Earth.Diameter, Earth.Diameter);
  let animation = 0;

  function draw(time: number) {
    // The browser's clock keeps the orientation consistent across screens.
    const turn = (time % Earth.RotationMs) / Earth.RotationMs;
    project(frame.data, turn * texture.width);
    context.putImageData(frame, 0, 0);
    if (!reducedMotion.matches) animation = requestAnimationFrame(draw);
  }

  function updateMotion() {
    cancelAnimationFrame(animation);
    if (!reducedMotion.matches) animation = requestAnimationFrame(draw);
  }

  if (reducedMotion.matches) draw(0);
  else updateMotion();
  reducedMotion.addEventListener("change", updateMotion);
  return () => {
    cancelAnimationFrame(animation);
    reducedMotion.removeEventListener("change", updateMotion);
  };
}

export function useGlobeRotation() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const image = new Image();
    let stop: (() => void) | undefined;

    image.onload = () => {
      const texture = readTexture(image);
      if (texture) stop = rotateGlobe(context, texture, reducedMotion);
    };
    image.src = "/art/world.png";

    return () => {
      image.onload = null;
      stop?.();
    };
  }, []);

  return canvas;
}
