export enum GameSound {
  Start = "play",
  Reveal = "reveal",
  Next = "next",
  Finish = "finish",
}

enum Pitch {
  G4 = 392,
  C5 = 523,
  E5 = 659,
  G5 = 784,
  C6 = 1047,
}

type Melodies = Readonly<Record<GameSound, readonly Pitch[]>>;

export const melodies: Melodies = {
  [GameSound.Start]: [Pitch.G4, Pitch.C5, Pitch.E5],
  [GameSound.Reveal]: [Pitch.C5, Pitch.E5, Pitch.G5],
  [GameSound.Next]: [Pitch.E5, Pitch.G5],
  [GameSound.Finish]: [Pitch.C5, Pitch.E5, Pitch.G5, Pitch.C6, Pitch.G5, Pitch.C6],
};
