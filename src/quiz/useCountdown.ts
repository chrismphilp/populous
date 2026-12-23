import { useEffect, useEffectEvent, useState } from "react";
import { nextQuizAt, type QuizDay } from "./daily";

function countDownTo(deadline: number, update: (seconds: number) => void) {
  let timer: ReturnType<typeof setTimeout>;

  // Recalculate from the deadline so a throttled tab can't add time.
  function tick() {
    const remaining = Math.max(0, deadline - Date.now());
    update(Math.ceil(remaining / 1000));
    if (remaining > 0) timer = setTimeout(tick, remaining % 1000 || 1000);
  }

  tick();
  return () => clearTimeout(timer);
}

export function useNextQuizCountdown(day: QuizDay) {
  const [seconds, setSeconds] = useState<number | null>(null);
  useEffect(() => countDownTo(nextQuizAt(day), setSeconds), [day]);
  return seconds;
}

export function useRoundTimer(deadline: number, onExpire: () => void) {
  const [seconds, setSeconds] = useState(() => Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
  const expire = useEffectEvent(onExpire);

  useEffect(() => {
    return countDownTo(deadline, (remaining) => {
      if (remaining === 0) return expire();
      setSeconds(remaining);
    });
  }, [deadline]);

  return seconds;
}
