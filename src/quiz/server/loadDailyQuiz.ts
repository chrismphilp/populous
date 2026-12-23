import { utcDay, type UtcDay } from "../daily";
import type { DailyQuiz } from "../model";
import type { QuizRepository } from "./quizRepository";

const firstQuizDay: UtcDay = "2026-12-23";

export async function loadDailyQuiz(day: UtcDay, repository: QuizRepository): Promise<DailyQuiz> {
  if (day < firstQuizDay) throw new Error(`No quiz is available for ${day}`);

  const scheduled = await repository.findByDate(day);
  if (scheduled) return { day, questions: scheduled.questions };

  // Match the requested weekday to its date in the first seven days of play.
  const original = new Date(firstQuizDay);
  const daysSinceLaunch = (Date.parse(day) - original.getTime()) / 86_400_000;
  const offset = daysSinceLaunch % 7;
  original.setUTCDate(original.getUTCDate() + offset);
  const fallback = await repository.findByDate(utcDay(original));
  if (!fallback) throw new Error(`No quiz is available for ${day}`);

  const { questions } = fallback;
  const start = (daysSinceLaunch - offset) % questions.length;
  return { day, questions: [...questions.slice(start), ...questions.slice(0, start)] };
}
