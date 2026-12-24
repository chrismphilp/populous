import { maximumScore, QuizRules } from "./rules";

export enum ScoreBands {
  Count = 20,
}

export type ScoreDistribution = Readonly<{
  counts: readonly number[];
  players: number;
  rank: number;
  average: number;
}>;

export const scoreLimit = maximumScore(QuizRules.QuestionsPerDay);
export const bandSize = scoreLimit / ScoreBands.Count;

export function scoreBand(points: number) {
  // A perfect score belongs in the last band, alongside 4,750–4,999.
  return Math.min(Math.floor(points / bandSize), ScoreBands.Count - 1);
}
