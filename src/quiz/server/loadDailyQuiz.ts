import { utcDay, type UtcDay } from "../daily";
import type { DailyQuiz } from "../model";
import type { QuizRepository } from "./quizRepository";

// The original seven quizzes start on a Sunday. Later dates can override this rotation.
function weeklyDate(day: UtcDay) {
  const sunday = new Date("2026-12-20");
  sunday.setUTCDate(sunday.getUTCDate() + new Date(day).getUTCDay());
  return utcDay(sunday);
}

export async function loadDailyQuiz(day: UtcDay, repository: QuizRepository): Promise<DailyQuiz> {
  const scheduled = await repository.findByDate(day);
  if (scheduled) return { day, questions: scheduled.questions };

  const fallback = await repository.findByDate(weeklyDate(day));
  if (!fallback) throw new Error(`No quiz is available for ${day}`);

  // Continue rotating the starting topic by one position per elapsed UTC day.
  const { questions, date } = fallback;
  const elapsedDays = (Date.parse(day) - Date.parse(date)) / 86_400_000;
  const start = elapsedDays % questions.length;
  return { day, questions: [...questions.slice(start), ...questions.slice(0, start)] };
}
