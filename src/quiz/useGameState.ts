import { useEffect, useReducer } from "react";
import { nextQuizAt, quizDay, type QuizDay } from "./daily";
import { ActionType, GamePhase } from "./model";
import { gameReducer, newGame } from "./state";

export function useGameState(initialDay: QuizDay) {
  const [state, dispatch] = useReducer(gameReducer, initialDay, newGame);

  // Only the home screen follows the clock. Games and scores keep their quiz date.
  useEffect(() => {
    if (state.phase !== GamePhase.Landing) return;
    const timer = setTimeout(() => {
      dispatch({ type: ActionType.Home, day: quizDay() });
    }, nextQuizAt(state.day) - Date.now());
    return () => clearTimeout(timer);
  }, [state.day, state.phase]);

  return [state, dispatch] as const;
}
