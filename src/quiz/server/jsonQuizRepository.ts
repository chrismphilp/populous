import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { dailyQuizSchema } from "../questions";
import type { QuizRepository } from "./quizRepository";

export const jsonQuizRepository: QuizRepository = {
  async findByDate(day) {
    const file = join(process.cwd(), "data", "quizzes", `${day}.json`);
    let contents: string;

    try {
      contents = await readFile(file, "utf8");
    } catch (error) {
      if (error instanceof Error && "code" in error && error.code === "ENOENT") return null;
      throw error;
    }

    const quiz = dailyQuizSchema.parse(JSON.parse(contents));
    if (quiz.date !== day) throw new Error(`Quiz date does not match ${file}`);
    return quiz;
  },
};
