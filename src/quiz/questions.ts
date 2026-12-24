import { z } from "zod";
import { PopulationScale, QuizRules } from "./rules";

export enum Topic {
  EverydayLife = "Everyday life",
  Food = "Food",
  Games = "Games",
  Geography = "Geography",
  Culture = "Culture",
  Resources = "Resources",
  Demographics = "Demographics",
  Travel = "Travel",
  Nature = "Nature",
}

const text = z.string().trim().min(1);

const questionSchema = z.object({
  key: text,
  question: text,
  answer: z.int().min(PopulationScale.Minimum).max(PopulationScale.Maximum),
  fact: text,
  label: text,
  topic: z.enum(Topic),
  source: z.object({
    publisher: text,
    url: z.url({ protocol: /^https$/ }),
  }),
});

export const dailyQuizSchema = z.object({
  date: z.iso.date(),
  questions: z
    .array(questionSchema)
    .length(QuizRules.QuestionsPerDay)
    .refine(
      (items) => new Set(items.map((item) => item.key)).size === items.length,
      "Question keys must be unique within a day",
    )
    .refine(
      (items) => new Set(items.map((item) => item.topic)).size === items.length,
      "Question topics must be unique within a day",
    ),
});

export type Question = Readonly<z.infer<typeof questionSchema>>;
export type QuizRecord = z.infer<typeof dailyQuizSchema>;
