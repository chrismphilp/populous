import { dailyQuestions, type UtcDay } from "./daily";
import {
  ActionType,
  GamePhase,
  type GameAction,
  type GameState,
  type LandingState,
  type RoundResult,
  type RoundState,
} from "./model";
import { PopulationScale, scoreGuess } from "./rules";

export function newGame(day: UtcDay): LandingState {
  return { day, phase: GamePhase.Landing, questions: dailyQuestions(day) };
}

function beginRound(quiz: LandingState | RoundState, results: readonly RoundResult[]): RoundState {
  return {
    day: quiz.day,
    questions: quiz.questions,
    phase: GamePhase.Guess,
    index: results.length,
    entry: String(PopulationScale.Minimum),
    results,
  };
}

export function validEntry(entry: string) {
  return /^\d+$/.test(entry) && Number(entry) <= PopulationScale.Maximum;
}

export function totalPoints(results: readonly RoundResult[]) {
  return results.reduce((total, result) => total + result.points, 0);
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case ActionType.Home:
      return newGame(action.day);

    case ActionType.Start:
      return beginRound(newGame(action.day), []);

    case ActionType.Edit: {
      if (state.phase !== GamePhase.Guess) return state;
      const digits = action.value.replace(/[,\s]/g, "");
      if (!/^\d*$/.test(digits)) return state;
      return { ...state, entry: digits };
    }

    case ActionType.Submit: {
      if (state.phase !== GamePhase.Guess || !validEntry(state.entry)) return state;
      const question = state.questions[state.index];
      const guess = Number(state.entry);
      const points = scoreGuess(guess, question.answer);
      const result = { question, guess, points };
      return { ...state, phase: GamePhase.Reveal, results: [...state.results, result] };
    }

    case ActionType.Next: {
      if (state.phase !== GamePhase.Reveal) return state;
      const { day, questions, results } = state;
      if (results.length === questions.length) {
        return { day, questions, results, phase: GamePhase.Summary };
      }
      return beginRound(state, results);
    }
  }
}
