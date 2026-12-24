export type QuizDay = `${number}-${number}-${number}`;

export enum QuizSchedule {
  FirstDay = "2026-12-23",
  TimeZone = "Europe/London",
}

const londonDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: QuizSchedule.TimeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const londonHour = new Intl.DateTimeFormat("en-GB", {
  timeZone: QuizSchedule.TimeZone,
  hour: "2-digit",
  hourCycle: "h23",
});

export function quizDay(date = new Date()): QuizDay {
  const parts = londonDate.formatToParts(date);
  const { year, month, day } = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${year}-${month}-${day}` as QuizDay;
}

export function previousDay(day: QuizDay): QuizDay {
  // These are calendar dates, even on 23- or 25-hour London days.
  const date = new Date(day);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10) as QuizDay;
}

export function nextQuizAt(day: QuizDay): number {
  const tomorrow = new Date(day);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);

  // At UTC midnight London's clock reads 00 (GMT) or 01 (BST). Use tomorrow's
  // offset because the clocks may have changed during this quiz.
  const hoursAhead = Number(londonHour.format(tomorrow));
  return tomorrow.setUTCHours(-hoursAhead);
}
