export enum QuizRules {
  QuestionsPerDay = 5,
}

export enum TurnTime {
  SecondsPerGuess = 30,
  WarningSeconds = 5,
}

export enum PopulationScale {
  Minimum = 0,
  // UN 2026 world population projection (8,300,678,396), rounded to one step.
  Maximum = 8_300_000_000,
  Step = 10_000_000,
  TickInterval = 100_000_000,
  LabelInterval = 1_000_000_000,
}

export enum Scoring {
  PointsPerQuestion = 1_000,
  ClosenessExponent = 4,
}

export function maximumScore(questionCount: number) {
  return questionCount * Scoring.PointsPerQuestion;
}

export function scoreGuess(guess: number, answer: number) {
  // Reward close guesses more steeply while keeping partial credit for big misses.
  const closeness = 1 - Math.abs(guess - answer) / PopulationScale.Maximum;
  return Math.round(Scoring.PointsPerQuestion * closeness ** Scoring.ClosenessExponent);
}

export function populationPercent(people: number) {
  return (people / PopulationScale.Maximum) * 100;
}

export function populationMarks(): readonly number[] {
  const { Minimum, Maximum, LabelInterval } = PopulationScale;
  const marks: number[] = [];
  for (let value = Minimum; value < Maximum; value += LabelInterval) {
    marks.push(value);
  }
  return [...marks, Maximum];
}
