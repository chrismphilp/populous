import type { QuizDay } from "../daily";
import type { QuizRecord } from "../questions";

export interface QuizRepository {
  findByDate(day: QuizDay): Promise<QuizRecord | null>;
}
