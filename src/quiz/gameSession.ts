import type { QuizDay } from "./daily";
import { completedScore, type DailyScore } from "./history";
import { GamePhase, type GameAction, type GameState } from "./model";
import { readPlay, readPlays, writePlay } from "./playStorage";
import { resumePlay, savePlay, type SavedPlay } from "./savedPlay";
import { finishRound, gameReducer, newGame } from "./state";
import { StorageKey } from "./storageKey";

type Snapshot = Readonly<{
  state: GameState;
  saved?: SavedPlay;
  ready: boolean;
  available: boolean;
  scores: readonly DailyScore[];
}>;

// A tab that still shows a previous question must not overwrite a newer answer.
function shouldRestore(state: GameState, saved: SavedPlay) {
  if (state.phase === GamePhase.Landing) return true;
  if (state.phase === GamePhase.Summary) return false;
  if (saved.results.length !== state.results.length) return saved.results.length > state.results.length;
  return state.phase === GamePhase.Reveal && saved.phase !== GamePhase.Reveal;
}

// Each mounted game owns its state. Only the subscription and player actions touch the browser.
export function createGameSession(initialDay: QuizDay) {
  const initial: Snapshot = {
    state: newGame(initialDay),
    ready: false,
    available: true,
    scores: [],
  };
  let current = initial;
  let plays = new Map<QuizDay, SavedPlay>();
  const listeners = new Set<() => void>();

  function publish(state: GameState, scores = current.scores, available = current.available) {
    current = { state, saved: plays.get(state.day), scores, ready: true, available };
    listeners.forEach((listener) => listener());
  }

  function remember(play: SavedPlay) {
    plays.set(play.day, play);
    const score = completedScore(play);
    if (!score) return current.scores;
    return [...current.scores.filter(({ day }) => day !== play.day), score];
  }

  function sync() {
    if (!current.available) return;
    let { state } = current;
    try {
      plays = readPlays(window.localStorage);
    } catch {
      return publish(state, current.scores, false);
    }
    const scores = Array.from(plays.values(), completedScore).filter((score) => score !== undefined);
    const saved = plays.get(state.day);
    if (saved && (state.phase === GamePhase.Guess || state.phase === GamePhase.Reveal)) {
      state = resumePlay(state, saved, Date.now());
    }
    publish(state, scores);
  }

  function dispatch(action: GameAction) {
    const { state } = current;
    const now = Date.now();
    let next = gameReducer(state, action);
    if (next.phase === GamePhase.Landing) return publish(next);
    if (state.phase === GamePhase.Guess && state.deadline <= now) {
      next = finishRound(state, true);
    }
    if (next === state) return;

    let available = current.available;
    let scoreKey = plays.get(next.day)?.scoreKey;
    if (available) {
      try {
        // Another tab may have started or finished while this tab was loading the quiz.
        const latest = readPlay(window.localStorage, next.day);
        scoreKey = latest?.scoreKey ?? scoreKey;
        if (latest && shouldRestore(state, latest)) {
          next = resumePlay(next, latest, now);
        }
      } catch {
        available = false;
      }
    }
    // Keep retries and other tabs on the same entry. Never reuse it across days.
    const play = { ...savePlay(next), scoreKey: scoreKey ?? crypto.randomUUID?.() };
    const scores = remember(play);
    if (available) {
      try {
        writePlay(window.localStorage, play);
      } catch {
        available = false;
      }
    }
    publish(next, scores, available);
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    function changed(event: StorageEvent) {
      if (!event.key || event.key.startsWith(StorageKey.Play)) sync();
    }
    window.addEventListener("storage", changed);
    window.addEventListener("pageshow", sync);
    sync();
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", changed);
      window.removeEventListener("pageshow", sync);
    };
  }

  return { dispatch, subscribe, snapshot: () => current, serverSnapshot: () => initial };
}
