import { useEffect, useState } from "react";
import type { ScoreDistribution } from "./distribution";
import { GamePhase, type GameState } from "./model";
import { QuizRules } from "./rules";
import { totalPoints } from "./state";

type ResponseState = { day: string; scores: ScoreDistribution | null };

export type Comparison = {
  scores?: ScoreDistribution | null;
  retry: () => void;
};

export function useScoreComparison(state: GameState, entry?: string): Comparison {
  const [result, setResult] = useState<ResponseState>();
  const [attempt, setAttempt] = useState(0);
  const { day } = state;
  let points: number | undefined;
  if (state.phase !== GamePhase.Landing && state.results.length === QuizRules.QuestionsPerDay) {
    points = totalPoints(state.results);
  }

  useEffect(() => {
    if (points === undefined) return;
    let active = true;
    let submitted = false;
    let pending = false;

    async function load() {
      if (pending) return;
      pending = true;
      try {
        let url = "/api/scores";
        let options: RequestInit = {};
        if (submitted || !entry) {
          url += `?day=${day}&points=${points}`;
        } else {
          options = {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ day, entry, points }),
            keepalive: true,
          };
        }
        const response = await fetch(url, { ...options, signal: AbortSignal.timeout(8_000) });
        if (!response.ok) throw new Error("Scores unavailable");
        const scores: ScoreDistribution = await response.json();
        submitted = true;
        if (active) setResult({ day, scores });
      } catch {
        if (active && !submitted) setResult({ day, scores: null });
      } finally {
        pending = false;
      }
    }

    function refresh() {
      if (document.visibilityState === "visible") void load();
    }

    void load();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [day, points, entry, attempt]);

  function retry() {
    setResult(undefined);
    setAttempt((value) => value + 1);
  }

  if (result?.day === day) return { scores: result.scores, retry };
  return { retry };
}
