import { useEffect, useState, useSyncExternalStore } from "react";
import { nextQuizAt, quizDay, type QuizDay } from "./daily";
import { createGameSession } from "./gameSession";
import { ActionType, GamePhase } from "./model";

export function useGameState(initialDay: QuizDay) {
  const [session] = useState(() => createGameSession(initialDay));
  const snapshot = useSyncExternalStore(session.subscribe, session.snapshot, session.serverSnapshot);
  const { state } = snapshot;

  // Only the home screen follows the clock. Games and scores keep their quiz date.
  useEffect(() => {
    if (state.phase !== GamePhase.Landing) return;
    const timer = setTimeout(() => {
      session.dispatch({ type: ActionType.Home, day: quizDay() });
    }, nextQuizAt(state.day) - Date.now());
    return () => clearTimeout(timer);
  }, [session, state.day, state.phase]);

  return { ...snapshot, dispatch: session.dispatch };
}
