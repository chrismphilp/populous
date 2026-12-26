import { maximumScore, QuizRules } from "./rules";

export enum ScoreBands {
  Count = 20,
}

type ScoreSummary = Readonly<{
  counts: readonly number[];
  rank: number;
  average: number;
}>;

export type ScoreDistribution = ScoreSummary & Readonly<{
  players: number;
  withSimulation?: ScoreSummary & { simulatedCount: number };
}>;

export const scoreLimit = maximumScore(QuizRules.QuestionsPerDay);
export const bandSize = scoreLimit / ScoreBands.Count;

export function scoreBand(points: number) {
  // A perfect score belongs in the last band, alongside 4,750–4,999.
  return Math.min(Math.floor(points / bandSize), ScoreBands.Count - 1);
}
