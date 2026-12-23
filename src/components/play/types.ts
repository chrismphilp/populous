import type { CSSProperties } from "react";

export type EditGuess = (entry: string) => void;

export type ScaleStyle = CSSProperties & {
  "--segments": number;
};
