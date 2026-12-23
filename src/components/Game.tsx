"use client";

import { quizDay, type QuizDay } from "@/quiz/daily";
import { ActionType, GamePhase } from "@/quiz/model";
import { GameSound } from "@/quiz/sounds";
import { useGameState } from "@/quiz/useGameState";
import { useSound } from "@/quiz/useSound";
import { useStartQuiz } from "@/quiz/useStartQuiz";
import { Landing } from "./Landing";
import { PlayScreen } from "./play/PlayScreen";
import type { RoundControl } from "./play/roundControl";
import { Scene } from "./scene/Scene";
import { Sky } from "./scene/Sky";
import { Summary } from "./Summary";
import { Toolbar } from "./toolbar/Toolbar";

type GameProps = { day: QuizDay };

export function Game({ day }: GameProps) {
  const [state, dispatch] = useGameState(day);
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
      className="game relative isolate grid grid-rows-1 place-items-center data-[phase=landing]:font-mono"
      data-phase={state.phase}
    >
      <Sky />
      <Toolbar day={state.day} muted={muted} toggleSound={toggleSound} />
      {state.phase !== GamePhase.Summary && (
        <div className="stage grid w-full place-items-center">
          <Scene state={state} />
          {state.phase === GamePhase.Landing && (
            <Landing
              completed={Boolean(state.summary)}
              pending={pending}
              onStart={requestQuiz}
              onViewResults={() => dispatch({ type: ActionType.ViewResults })}
            />
          )}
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
          day={state.day}
          results={state.results}
          onHome={() => dispatch({ type: ActionType.Home, day: quizDay() })}
        />
      )}
      {error && (
        <p className="absolute bottom-2 bg-cream px-3 font-sans text-ink" role="alert">
          {error}
        </p>
      )}
    </main>
  );
}
