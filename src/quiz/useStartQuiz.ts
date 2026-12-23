import { useState, useTransition } from "react";
import { getTodaysQuiz } from "@/app/actions";
import type { DailyQuiz } from "./model";

export function useStartQuiz(onReady: (quiz: DailyQuiz) => void) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function start() {
    setError("");
    startTransition(async () => {
      try {
        onReady(await getTodaysQuiz());
      } catch {
        setError("Couldn’t load today’s quiz. Please try again.");
      }
    });
  }

  return { start, pending, error };
}
