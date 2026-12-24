import type { RefObject } from "react";
import { formatNumber, formatPopulation } from "@/quiz/format";
import { PopulationScale, TurnTime, Scoring } from "@/quiz/rules";
import { worldPopulationUrl } from "@/quiz/sources";
import { IconName, PixelIcon } from "../shared/PixelIcon";

type HelpDialogProps = { ref: RefObject<HTMLDialogElement | null> };

export function HelpDialog({ ref }: HelpDialogProps) {
  const step = formatPopulation(PopulationScale.Step);
  const limit = formatPopulation(PopulationScale.Maximum);
  const points = formatNumber(Scoring.PointsPerQuestion);

  return (
    <dialog
      className="pointer-events-auto m-auto w-[min(450px,92vw)] bg-transparent font-sans text-ink
        backdrop:bg-[#163a48a3] shallow:w-[min(740px,94vw)]"
      ref={ref}
      aria-labelledby="instructions"
      onClick={(event) => {
        if (event.target === event.currentTarget) ref.current?.close();
      }}
    >
      <div className="panel p-8 leading-normal max-[361px]:p-5 max-[361px]:text-[15px]
        short:px-5 short:py-4 short:text-sm short:leading-snug shallow:text-[13px]">
        <form method="dialog">
          <button
            className="absolute top-[18px] right-[18px] grid size-[42px] place-items-center
              hover:text-ochre"
            aria-label="Close instructions"
          >
            <PixelIcon name={IconName.Close} />
          </button>
        </form>
        <h2 id="instructions" className="font-pixel text-[42px] leading-none max-[321px]:text-4xl short:text-4xl">
          How to play
        </h2>
        <ol
          className="mt-5 mb-6 list-decimal pl-[1.25em] [&_li]:my-3.5 [&_li]:pl-[.4em]
            short:my-2 short:[&_li]:my-1.5
            marker:font-pixel marker:text-[25px] marker:text-ochre short:marker:text-xl
            shallow:my-1 shallow:[&_li]:my-1 max-[320px]:leading-tight"
        >
          <li>Estimate the number asked for in each question.</li>
          <li>
            Drag in steps of {step}, or tap the number to enter an exact count.
            The closer you get, the more you earn, up to {points} points.
          </li>
          <li>
            You have {TurnTime.SecondsPerGuess} seconds. When time runs out, your current
            guess locks in. Skipped guesses earn zero.
          </li>
        </ol>
        <p className="text-sm leading-normal text-muted">
          The scale goes up to {limit}, based on the rounded{" "}
          <a className="underline" href={worldPopulationUrl} target="_blank" rel="noreferrer">
            UN world population projection for 2026
          </a>
          .
        </p>
        <p className="mt-3 text-sm leading-normal text-muted short:mt-1.5">
          New questions at midnight London time (GMT or BST). The daily chart uses anonymous
          totals. Your guesses stay on this device.
        </p>
      </div>
    </dialog>
  );
}
