import { useEffect, useRef } from "react";
import { createProjection, Earth, type WorldTexture } from "./projection";

function readTexture(image: HTMLImageElement): WorldTexture | undefined {
  const { width, height } = image;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) return;
  context.drawImage(image, 0, 0);
  const { data } = context.getImageData(0, 0, width, height);
  return { width, height, pixels: new Uint32Array(data.buffer) };
}

function rotateGlobe(context: CanvasRenderingContext2D, texture: WorldTexture) {
  const project = createProjection(texture);
  const frame = context.createImageData(Earth.Diameter, Earth.Diameter);
  const pixels = new Uint32Array(frame.data.buffer);
  let lastOffset = -1;
  let animation: number;

  function draw(time: number) {
    // The browser's clock keeps the orientation consistent across screens.
    const turn = (time % Earth.RotationMs) / Earth.RotationMs;
    const offset = Math.floor(turn * texture.width);
    if (offset !== lastOffset) {
      project(pixels, offset);
      context.putImageData(frame, 0, 0);
      lastOffset = offset;
    }
    animation = requestAnimationFrame(draw);
  }

  animation = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(animation);
}

export function useGlobeRotation() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const image = new Image();
    let stop: (() => void) | undefined;

    const updateMotion = () => {
      stop?.();
      if (reducedMotion.matches) return;
      if (!image.naturalWidth) {
        image.src = "/art/world.png";
        return;
      }

      const texture = readTexture(image);
      if (texture) stop = rotateGlobe(context, texture);
    };

    image.onload = updateMotion;
    reducedMotion.addEventListener("change", updateMotion);
    updateMotion();

    return () => {
      image.onload = null;
      reducedMotion.removeEventListener("change", updateMotion);
      stop?.();
    };
  }, []);

  return canvas;
}
