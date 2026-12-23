import type { UtcDay } from "./daily";
import type { Question } from "./questions";

export enum GamePhase {
  Landing = "landing",
  Guess = "guess",
  Reveal = "reveal",
  Summary = "summary",
}

export enum ActionType {
  Start = "start",
  Edit = "edit",
  Submit = "submit",
  Next = "next",
  Home = "home",
}

export type GameAction =
  | { type: ActionType.Start; day: UtcDay }
  | { type: ActionType.Edit; value: string }
  | { type: ActionType.Submit }
  | { type: ActionType.Next }
  | { type: ActionType.Home; day: UtcDay };

export type RoundResult = Readonly<{
  question: Question;
  guess: number;
  points: number;
}>;

type DailyQuiz = Readonly<{
  day: UtcDay;
  questions: readonly Question[];
}>;

export type LandingState = DailyQuiz & { readonly phase: GamePhase.Landing };

export type RoundState = DailyQuiz & Readonly<{
  phase: GamePhase.Guess | GamePhase.Reveal;
  index: number;
  entry: string;
  results: readonly RoundResult[];
}>;

export type SummaryState = DailyQuiz & Readonly<{
  phase: GamePhase.Summary;
  results: readonly RoundResult[];
}>;

export type GameState = LandingState | RoundState | SummaryState;
