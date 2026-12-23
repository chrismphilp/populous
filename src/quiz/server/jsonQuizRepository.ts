import { dailyQuizSchema } from "../questions";
import type { QuizRepository } from "./quizRepository";

function isMissingModule(error: unknown) {
  if (!(error instanceof Error) || !("code" in error)) return false;
  // Node and Turbopack use different codes for an unscheduled date.
  return error.code === "ERR_MODULE_NOT_FOUND" || error.code === "MODULE_NOT_FOUND";
}

export const jsonQuizRepository: QuizRepository = {
  async findByDate(day) {
    try {
      // The literal directory lets Next.js bundle the daily files into the Worker.
      const file = await import(`../../../data/quizzes/${day}.json`, { with: { type: "json" } });
      const quiz = dailyQuizSchema.parse(file.default);
      if (quiz.date !== day) throw new Error(`Quiz date does not match ${day}.json`);
      return quiz;
    } catch (error) {
      if (isMissingModule(error)) return null;
      throw error;
    }
  },
};
