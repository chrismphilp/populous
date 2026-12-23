"use server";

import { quizDay } from "@/quiz/daily";
import { jsonQuizRepository } from "@/quiz/server/jsonQuizRepository";
import { loadDailyQuiz } from "@/quiz/server/loadDailyQuiz";

export async function getTodaysQuiz() {
  return loadDailyQuiz(quizDay(), jsonQuizRepository);
}
