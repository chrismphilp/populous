import { quizDay, QuizSchedule, type QuizDay } from "../daily";
import type { DailyQuiz } from "../model";
import type { QuizRepository } from "./quizRepository";

export async function loadDailyQuiz(day: QuizDay, repository: QuizRepository): Promise<DailyQuiz> {
  if (day < QuizSchedule.FirstDay) throw new Error(`No quiz is available for ${day}`);

  const scheduled = await repository.findByDate(day);
  if (scheduled) return { day, questions: scheduled.questions };

  // Match the requested weekday to its date in the first seven days of play.
  const original = new Date(QuizSchedule.FirstDay);
  const daysSinceLaunch = (Date.parse(day) - original.getTime()) / 86_400_000;
  const offset = daysSinceLaunch % 7;
  original.setUTCDate(original.getUTCDate() + offset);
  const fallback = await repository.findByDate(quizDay(original));
  if (!fallback) throw new Error(`No quiz is available for ${day}`);

  const { questions } = fallback;
  const start = (daysSinceLaunch - offset) % questions.length;
  return { day, questions: [...questions.slice(start), ...questions.slice(0, start)] };
}
