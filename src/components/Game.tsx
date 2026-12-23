"use client";

import { useReducer } from "react";
import { utcDay, type UtcDay } from "@/quiz/daily";
import { ActionType, GamePhase } from "@/quiz/model";
import { GameSound } from "@/quiz/sounds";
import { gameReducer, newGame } from "@/quiz/state";
import { useSound } from "@/quiz/useSound";
import { Landing } from "./Landing";
import { PlayScreen } from "./play/PlayScreen";
import type { RoundControl } from "./play/roundControl";
import { Sky } from "./scene/Sky";
import { Summary } from "./Summary";
import { Toolbar } from "./toolbar/Toolbar";
import styles from "./Game.module.css";

type GameProps = { day: UtcDay };

export function Game({ day }: GameProps) {
  const [state, dispatch] = useReducer(gameReducer, day, newGame);
  const { muted, toggleSound, play } = useSound();

  function start() {
    play(GameSound.Start);
    dispatch({ type: ActionType.Start, day: utcDay() });
  }

  function advance(control: RoundControl) {
    play(control.sound);
    dispatch({ type: control.action });
  }

  return (
    <main className={styles.game} data-phase={state.phase}>
      <Sky />
      <Toolbar day={state.day} muted={muted} toggleSound={toggleSound} />
      {state.phase === GamePhase.Landing && (
        <Landing count={state.questions.length} onStart={start} />
      )}
      {(state.phase === GamePhase.Guess || state.phase === GamePhase.Reveal) && (
        <PlayScreen
          state={state}
          onEdit={(value) => dispatch({ type: ActionType.Edit, value })}
          onContinue={advance}
        />
      )}
      {state.phase === GamePhase.Summary && (
        <Summary
          results={state.results}
          onReplay={start}
          onHome={() => dispatch({ type: ActionType.Home, day: utcDay() })}
        />
      )}
    </main>
  );
}
