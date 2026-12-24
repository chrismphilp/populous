"use client";

import { quizDay, type QuizDay } from "@/quiz/daily";
import { ActionType, GamePhase } from "@/quiz/model";
import { GameSound } from "@/quiz/sounds";
import { useGameState } from "@/quiz/useGameState";
import { useScoreComparison } from "@/quiz/useScoreComparison";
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
  const { state, dispatch, ready, saved, scores, available } = useGameState(day);
  const comparison = useScoreComparison(state, saved?.scoreKey);
  const { muted, toggleSound, play } = useSound();
  const { start, pending, error } = useStartQuiz((quiz) => {
    dispatch({ type: ActionType.Start, quiz, now: Date.now() });
  });

  function goHome() {
    dispatch({ type: ActionType.Home, day: quizDay() });
  }

  function requestQuiz() {
    if (state.phase === GamePhase.Landing && state.play) {
      dispatch({ type: ActionType.Resume, now: Date.now() });
      return;
    }
    play(GameSound.Start);
    start();
  }

  function advance(control: RoundControl) {
    play(control.sound);
    dispatch({ type: control.action, now: Date.now() });
  }

  return (
    <main
      className="game relative isolate grid grid-rows-1 place-items-center data-[phase=landing]:font-mono"
      data-phase={state.phase}
    >
      <Sky />
      <Toolbar
        day={state.day}
        ready={ready}
        muted={muted}
        phase={state.phase}
        onHome={goHome}
        toggleSound={toggleSound}
        scores={scores}
        available={available}
      />
      {state.phase !== GamePhase.Summary && (
        <div className="stage grid w-full place-items-center">
          <Scene state={state} />
          {state.phase === GamePhase.Landing && (
            <Landing
              completed={state.play?.phase === GamePhase.Summary || saved?.phase === GamePhase.Summary}
              started={Boolean(state.play || saved)}
              pending={pending || !ready}
              onStart={requestQuiz}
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
          comparison={comparison}
          onHome={goHome}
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
