import type { QuizDay } from "./daily";
import {
  ActionType,
  GamePhase,
  type DailyQuiz,
  type GameAction,
  type GameState,
  type LandingState,
  type RoundResult,
  type RoundState,
} from "./model";
import { PopulationScale, scoreGuess } from "./rules";

export function newGame(day: QuizDay): LandingState {
  return { day, phase: GamePhase.Landing };
}

function beginRound(quiz: DailyQuiz, results: readonly RoundResult[]): RoundState {
  return {
    day: quiz.day,
    questions: quiz.questions,
    phase: GamePhase.Guess,
    index: results.length,
    entry: String(PopulationScale.Minimum),
    edited: false,
    results,
  };
}

export function validEntry(entry: string) {
  return /^\d+$/.test(entry) && Number(entry) <= PopulationScale.Maximum;
}

export function globePopulation(state: LandingState | RoundState) {
  if (state.phase === GamePhase.Landing) return PopulationScale.Maximum;
  const answer = state.results[state.index]?.question.answer;
  return answer ?? Math.min(Number(state.entry), PopulationScale.Maximum);
}

export function totalPoints(results: readonly RoundResult[]) {
  return results.reduce((total, result) => total + result.points, 0);
}

function finishRound(state: RoundState, timedOut: boolean): GameState {
  const { day, questions, index, entry } = state;
  const question = questions[index];
  let guess: number | null = null;
  let points = 0;

  // Explicitly locking in zero counts. Leaving the slider untouched until timeout doesn't.
  if (validEntry(entry) && (state.edited || !timedOut)) {
    guess = Number(entry);
    points = scoreGuess(guess, question.answer);
  }

  const results = [...state.results, { question, guess, points, timedOut }];
  if (results.length === questions.length) {
    return { day, questions, results, phase: GamePhase.Summary };
  }
  return { ...state, phase: GamePhase.Reveal, results };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case ActionType.Home:
      return newGame(action.day);

    case ActionType.Start:
      return beginRound(action.quiz, []);

    case ActionType.Edit: {
      if (state.phase !== GamePhase.Guess) return state;
      const digits = action.value.replace(/[,\s]/g, "");
      if (!/^\d*$/.test(digits)) return state;
      return { ...state, entry: digits.replace(/^0+(?=\d)/, ""), edited: true };
    }

    case ActionType.Submit:
    case ActionType.Timeout:
      if (state.phase !== GamePhase.Guess) return state;
      if (action.type === ActionType.Submit && !validEntry(state.entry)) return state;
      return finishRound(state, action.type === ActionType.Timeout);

    case ActionType.Next:
      if (state.phase !== GamePhase.Reveal) return state;
      return beginRound(state, state.results);
  }
}
