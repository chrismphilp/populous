import { useEffect, useRef } from "react";
import { drawFootprints } from "./drawFootprints";

export function Footprints() {
  const trail = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = trail.current;
    if (!canvas) return;

    const observer = new ResizeObserver(() => drawFootprints(canvas));
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  return <canvas ref={trail} className="footprints absolute bottom-0 left-0 opacity-30" />;
}
