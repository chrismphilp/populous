import { useEffect, useEffectEvent, useState } from "react";
import { TurnTime } from "./rules";

export function useRoundTimer(onExpire: () => void) {
  const [seconds, setSeconds] = useState<number>(TurnTime.SecondsPerGuess);
  const expire = useEffectEvent(onExpire);

  useEffect(() => {
    const deadline = Date.now() + TurnTime.SecondsPerGuess * 1000;
    let timer: ReturnType<typeof setTimeout>;

    // Recalculate from the deadline so a throttled tab can't add time.
    function tick() {
      const remaining = deadline - Date.now();
      if (remaining <= 0) {
        expire();
        return;
      }

      setSeconds(Math.ceil(remaining / 1000));
      timer = setTimeout(tick, remaining % 1000 || 1000);
    }

    tick();
    return () => clearTimeout(timer);
  }, []);

  return seconds;
}
