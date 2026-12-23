import { type Question, questionBank, Topic } from "./questions";

export type UtcDay = `${number}-${number}-${number}`;

export function utcDay(date = new Date()): UtcDay {
  return date.toISOString().slice(0, 10) as UtcDay;
}

// One question per topic, rotating the starting topic each UTC day.
export function dailyQuestions(day: UtcDay): readonly Question[] {
  const millisecondsPerDay = 86_400_000;
  const dayNumber = Math.floor(Date.parse(day) / millisecondsPerDay);
  const selected = Object.values(Topic).map((topic, index) => {
    const pool = questionBank[topic];
    return pool[(dayNumber + index) % pool.length];
  });
  const start = dayNumber % selected.length;
  return [...selected.slice(start), ...selected.slice(0, start)];
}
