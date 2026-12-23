import type { QuizDay } from "./daily";
import { QuizRules } from "./rules";
import type { SavedPlay } from "./savedPlay";
import { totalPoints } from "./state";

export type DailyScore = Readonly<{ day: QuizDay; points: number }>;

export function completedScore(play: SavedPlay): DailyScore | undefined {
  if (play.results.length !== QuizRules.QuestionsPerDay) return;
  return { day: play.day, points: totalPoints(play.results) };
}

function previousDay(day: QuizDay): QuizDay {
  // These are calendar dates, even on 23- or 25-hour London days.
  const date = new Date(day);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10) as QuizDay;
}

export function scoreHistory(scores: readonly DailyScore[], today: QuizDay) {
  const days = scores.filter(({ day }) => day <= today).sort((a, b) => a.day.localeCompare(b.day));
  let current = 0;
  let longest = 0;
  let last: QuizDay | undefined;

  for (const { day } of days) {
    if (last !== previousDay(day)) current = 0;
    current++;
    longest = Math.max(longest, current);
    last = day;
  }

  // A player can still extend yesterday's streak until London midnight.
  if (last !== today && last !== previousDay(today)) current = 0;
  return { days: days.reverse(), current, longest };
}
