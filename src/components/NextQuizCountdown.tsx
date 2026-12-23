import type { QuizDay } from "@/quiz/daily";
import { formatCountdown } from "@/quiz/format";
import { useNextQuizCountdown } from "@/quiz/useCountdown";
import { IconName, PixelIcon } from "./shared/PixelIcon";

export function NextQuizCountdown({ day }: { day: QuizDay }) {
  const seconds = useNextQuizCountdown(day);

  if (seconds === 0) return <p role="status">A new quiz is ready!</p>;

  return (
    <p className="flex items-center gap-2 whitespace-nowrap phone-landscape:[&_svg]:hidden">
      <PixelIcon name={IconName.Clock} size={16} />
      Next quiz in
      <span role="timer" aria-label="Time until next quiz" className="font-semibold">
        {formatCountdown(seconds)}
      </span>
    </p>
  );
}
