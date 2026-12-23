import { QuizRules, TurnTime } from "@/quiz/rules";
import { GameButton } from "./shared/GameButton";
import { IconName, PixelIcon } from "./shared/PixelIcon";

type LandingProps = {
  completed: boolean;
  started: boolean;
  pending: boolean;
  onStart: () => void;
};

export function Landing({ completed, started, pending, onStart }: LandingProps) {
  let label = "Start Game";
  if (started) label = "Resume Game";
  return (
    <section className="landing contents">
      <header className="grid justify-items-center">
        <h1
          className="pixel-art aspect-[162/32] w-[min(59svh,66vw,720px)] bg-[url('/art/populous.png')]
            max-w-[calc(100vw-440px)] max-[961px]:max-w-[450px]
            bg-contain bg-center bg-no-repeat text-[0px] tall:w-[min(88vw,57svh)]
            phone-landscape:w-[min(60svh,47vw)]"
        >
          Populous
        </h1>
        <p
          className="mt-[.65em] flex max-w-[94vw] items-center gap-[.7em] font-mono font-medium
            text-[clamp(14px,1.85svh,20px)] leading-[1.35] tracking-[-.035em]
            [&_svg]:shrink-0 [&_svg]:text-accent short:mt-1
            max-[601px]:text-[clamp(13px,min(3.8vw,2.2svh),16px)]
            phone-landscape:max-w-[49vw] phone-landscape:text-[12px]"
        >
          <PixelIcon name={IconName.Star} size={14} />
          <span>
            {QuizRules.QuestionsPerDay} questions, {TurnTime.SecondsPerGuess}s each,{" "}
            <span className="max-[961px]:block phone-landscape:block">closer answers score more</span>
          </span>
          <PixelIcon name={IconName.Star} size={14} />
        </p>
      </header>
      {completed && (
        <GameButton autoFocus onClick={onStart} disabled={pending} aria-busy={pending}>
          <PixelIcon name={IconName.Trophy} />
          View Results
        </GameButton>
      )}
      {!completed && (
        <GameButton autoFocus={started} onClick={onStart} disabled={pending} aria-busy={pending}>
          <PixelIcon name={IconName.Play} />
          {label}
        </GameButton>
      )}
    </section>
  );
}
