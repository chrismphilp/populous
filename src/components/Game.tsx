"use client";

import { useReducer } from "react";
import { utcDay, type UtcDay } from "@/quiz/daily";
import { ActionType, GamePhase } from "@/quiz/model";
import { GameSound } from "@/quiz/sounds";
import { gameReducer, newGame } from "@/quiz/state";
import { useSound } from "@/quiz/useSound";
import { useStartQuiz } from "@/quiz/useStartQuiz";
import { Landing } from "./Landing";
import { PlayScreen } from "./play/PlayScreen";
import type { RoundControl } from "./play/roundControl";
import { Scene } from "./scene/Scene";
import { Sky } from "./scene/Sky";
import { Summary } from "./Summary";
import { Toolbar } from "./toolbar/Toolbar";

type GameProps = { day: UtcDay };

export function Game({ day }: GameProps) {
  const [state, dispatch] = useReducer(gameReducer, day, newGame);
  const { muted, toggleSound, play } = useSound();
  const { start, pending, error } = useStartQuiz((quiz) => {
    dispatch({ type: ActionType.Start, quiz });
  });

  function requestQuiz() {
    play(GameSound.Start);
    start();
  }

  function advance(control: RoundControl) {
    play(control.sound);
    dispatch({ type: control.action });
  }

  return (
    <main
      className="game relative isolate grid min-h-svh place-items-center
        [--panel-max:740px] data-[phase=summary]:[--panel-max:640px]"
      data-phase={state.phase}
    >
      <Sky />
      <Toolbar day={state.day} muted={muted} toggleSound={toggleSound} />
      {state.phase !== GamePhase.Summary && (
        <div className="stage grid w-full place-items-center">
          <Scene state={state} />
          {state.phase === GamePhase.Landing && <Landing pending={pending} onStart={requestQuiz} />}
          {state.phase !== GamePhase.Landing && (
            <PlayScreen
              state={state}
              onEdit={(value) => dispatch({ type: ActionType.Edit, value })}
              onContinue={advance}
            />
          )}
        </div>
      )}
      {state.phase === GamePhase.Summary && (
        <Summary
          results={state.results}
          pending={pending}
          onReplay={requestQuiz}
          onHome={() => dispatch({ type: ActionType.Home, day: utcDay() })}
        />
      )}
      {error && (
        <p className="absolute bottom-2 bg-cream px-3 text-ink" role="alert">
          {error}
        </p>
      )}
    </main>
  );
}
