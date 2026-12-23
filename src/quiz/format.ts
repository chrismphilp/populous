import { QuizSchedule, type QuizDay } from "./daily";

const calendar = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: QuizSchedule.TimeZone,
});

export function formatDay(day: QuizDay) {
  return calendar.format(new Date(day));
}

export function formatCountdown(seconds: number | null) {
  if (seconds === null) return "--:--:--";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  return [hours, minutes, seconds % 60].map((value) => String(value).padStart(2, "0")).join(":");
}

export const formatNumber = new Intl.NumberFormat("en-US").format;

export const formatCompact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 3,
}).format;

export function formatGuess(guess: number | null, format = formatCompact) {
  if (guess === null) return "—";
  return format(guess);
}

export const formatPopulation = new Intl.NumberFormat("en-US", {
  notation: "compact",
  compactDisplay: "long",
}).format;
