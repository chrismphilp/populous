export type UtcDay = `${number}-${number}-${number}`;

export function utcDay(date = new Date()): UtcDay {
  return date.toISOString().slice(0, 10) as UtcDay;
}
