import { useLayoutEffect, useRef } from "react";
import { currentTheme, subscribeToTheme } from "@/quiz/useTheme";
import { drawFootprints } from "./drawFootprints";

export function Footprints() {
  const trail = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const canvas = trail.current;
    if (!canvas) return;

    // Repaint with the palette change, before the next resize notification.
    const draw = () => drawFootprints(canvas, currentTheme());
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    const unsubscribe = subscribeToTheme(draw);
    return () => {
      observer.disconnect();
      unsubscribe();
    };
  }, []);

  return <canvas ref={trail} className="footprints absolute bottom-0 left-0 opacity-30" />;
}
