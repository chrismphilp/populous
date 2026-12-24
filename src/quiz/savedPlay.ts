import type { QuizDay } from "./daily";
import { GamePhase, type DailyQuiz, type RoundResult, type RoundState, type SummaryState } from "./model";
import { PopulationScale, QuizRules, Scoring } from "./rules";
import { finishRound } from "./state";

type SavedResult = Omit<RoundResult, "question">;

export type SavedPlay = Readonly<{
  day: QuizDay;
  scoreKey?: string;
  results: readonly SavedResult[];
}> & (
  | Pick<RoundState, "phase" | "entry" | "edited" | "deadline">
  | { phase: GamePhase.Summary }
);

export function savePlay(state: RoundState | SummaryState): SavedPlay {
  const { day, phase } = state;
  const results = state.results.map(({ guess, timedOut, points }) => ({ guess, timedOut, points }));
  if (phase === GamePhase.Summary) return { day, phase, results };
  const { entry, edited, deadline } = state;
  return { day, phase, results, entry, edited, deadline };
}

function validResult(result: SavedResult) {
  if (!result || typeof result.timedOut !== "boolean") return false;
  const { points, guess } = result;
  if (!Number.isInteger(points) || points < 0 || points > Scoring.PointsPerQuestion) return false;
  if (guess === null) return result.timedOut && points === 0;
  return Number.isSafeInteger(guess) && guess >= 0 && guess <= PopulationScale.Maximum;
}

// Never restore question text or source links from browser storage.
export function parsePlay(day: QuizDay, text: string | null): SavedPlay | undefined {
  if (!text) return;
  try {
    const play: SavedPlay = JSON.parse(text);
    if (play?.day !== day || !Array.isArray(play.results) || !play.results.every(validResult)) return;
    const count = play.results.length;
    if (count > QuizRules.QuestionsPerDay) return;
    if (play.phase === GamePhase.Summary) {
      if (count === QuizRules.QuestionsPerDay) return play;
      return;
    }

    if (typeof play.entry !== "string" || !/^\d{0,13}$/.test(play.entry)) return;
    if (typeof play.edited !== "boolean" || !Number.isSafeInteger(play.deadline)) return;
    if (play.phase === GamePhase.Guess && count < QuizRules.QuestionsPerDay) return play;
    if (play.phase === GamePhase.Reveal && count > 0) return play;
  } catch {
    // A damaged day's record should not prevent other days from loading.
    return;
  }
}

export function resumePlay({ day, questions }: DailyQuiz, play: SavedPlay, now: number) {
  const results = play.results.map((result, index) => ({
    ...result,
    question: questions[index],
  }));
  if (play.phase === GamePhase.Summary) {
    return { day, questions, phase: GamePhase.Summary, results } satisfies SummaryState;
  }

  let index = results.length;
  if (play.phase === GamePhase.Reveal) index--;
  const round: RoundState = { ...play, day, questions, results, index };
  if (round.phase === GamePhase.Guess && round.deadline <= now) {
    return finishRound(round, true);
  }
  return round;
}
