import { useLayoutEffect, useRef } from "react";
import { useTheme } from "@/quiz/useTheme";
import { drawFootprints } from "./drawFootprints";

export function Footprints() {
  const trail = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();

  useLayoutEffect(() => {
    const canvas = trail.current;
    if (!canvas) return;

    const observer = new ResizeObserver(() => drawFootprints(canvas, theme));
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [theme]);

  return <canvas ref={trail} className="footprints absolute bottom-0 left-0 opacity-30" />;
}
