import { useEffect, useRef } from "react";
import { Theme } from "@/quiz/theme";
import { currentTheme, subscribeToTheme } from "@/quiz/useTheme";
import { cityLightPath } from "./cityLightPath";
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
  positionLights: (turn: number) => void,
) {
  const project = createProjection(texture);
  const frame = context.createImageData(Earth.Diameter, Earth.Diameter);
  let animation = requestAnimationFrame(draw);

  function draw(time: number) {
    // The browser's clock keeps the orientation consistent across screens.
    const turn = (time % Earth.RotationMs) / Earth.RotationMs;
    project(frame.data, turn * texture.width);
    context.putImageData(frame, 0, 0);
    positionLights(turn);
    animation = requestAnimationFrame(draw);
  }

  return () => cancelAnimationFrame(animation);
}

export function useGlobeRotation() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const lights = useRef<SVGPathElement>(null);

  useEffect(() => {
    const element = canvas.current;
    const cities = lights.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const image = new Image();
    image.decoding = "async";
    let texture: WorldTexture | undefined;
    let stop: (() => void) | undefined;
    let turn = 0;
    let night = currentTheme() === Theme.Dark;

    function positionLights(orientation: number) {
      turn = orientation;
      if (!night || !cities) return;
      const path = cityLightPath(turn);
      if (cities.getAttribute("d") !== path) cities.setAttribute("d", path);
    }

    // Theme switches also need the last orientation when motion is paused.
    const unsubscribe = subscribeToTheme(() => {
      night = currentTheme() === Theme.Dark;
      positionLights(turn);
    });

    // The CSS globe already shows the first frame. Load the map only for motion.
    function updateMotion() {
      stop?.();
      if (reducedMotion.matches) return;
      if (!texture) {
        image.src = "/art/world.webp";
        return;
      }
      const context = element?.getContext("2d");
      if (context) stop = rotateGlobe(context, texture, positionLights);
    }

    image.onload = () => {
      texture = readTexture(image);
      if (texture) updateMotion();
    };
    reducedMotion.addEventListener("change", updateMotion);
    updateMotion();

    return () => {
      unsubscribe();
      reducedMotion.removeEventListener("change", updateMotion);
      image.onload = null;
      stop?.();
    };
  }, []);

  return { canvas, lights };
}
