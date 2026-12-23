import type { UtcDay } from "./daily";

const calendar = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDay(day: UtcDay) {
  return calendar.format(new Date(day));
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
