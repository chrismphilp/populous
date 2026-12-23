import type { UtcDay } from "../daily";
import type { QuizRecord } from "../questions";

export interface QuizRepository {
  findByDate(day: UtcDay): Promise<QuizRecord | null>;
}
