import type { QuizDay } from "./daily";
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
  Timeout = "timeout",
  Next = "next",
  ViewResults = "viewResults",
  Home = "home",
}

export type GameAction =
  | { type: ActionType.Start; quiz: DailyQuiz; now: number }
  | { type: ActionType.Edit; value: string }
  | { type: ActionType.Next; now: number }
  | { type: ActionType.Submit | ActionType.Timeout | ActionType.ViewResults }
  | { type: ActionType.Home; day: QuizDay };

export type RoundResult = Readonly<{
  question: Question;
  guess: number | null;
  points: number;
  timedOut: boolean;
}>;

export type DailyQuiz = Readonly<{
  day: QuizDay;
  questions: readonly Question[];
}>;

export type LandingState = Readonly<{
  day: QuizDay;
  phase: GamePhase.Landing;
  summary?: SummaryState;
}>;

export type RoundState = DailyQuiz & Readonly<{
  phase: GamePhase.Guess | GamePhase.Reveal;
  index: number;
  entry: string;
  edited: boolean;
  deadline: number;
  results: readonly RoundResult[];
}>;

export type SummaryState = DailyQuiz & Readonly<{
  phase: GamePhase.Summary;
  results: readonly RoundResult[];
}>;

export type GameState = LandingState | RoundState | SummaryState;
